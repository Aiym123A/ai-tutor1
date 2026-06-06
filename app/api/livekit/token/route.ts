import { NextResponse } from "next/server";
import { AccessToken } from "livekit-server-sdk";
import { isDbConfigured } from "@/lib/db/sql";
import { isValidDeviceId, loadProfile } from "@/lib/db/profile";

export const runtime = "nodejs";

interface SkillsPayload {
  grammar: number | null;
  vocab: number | null;
  reading: number | null;
  listening: number | null;
  speak: number | null;
}

interface WritingBaselinePayload {
  grammar: number;
  vocab: number;
  coherence: number;
  focus: string[];
  strengths: string[];
}

interface ContextPayload {
  identity?: string;
  room?: string;
  deviceId?: string;
  level?: string;
  lang?: string;
  style?: string;
  goal?: string;
  tutor?: string;
  elevenLabsVoiceId?: string;
  interests?: string[];
  minutesPerDay?: number;
  skills?: SkillsPayload | null;
  mistakes?: string[];
  topics?: string[];
  vocab?: string[];
  writing?: WritingBaselinePayload | null;
}

const MAX_MISTAKES = 8;
const MAX_TOPICS = 10;
const MAX_VOCAB = 20;
const MAX_INTERESTS = 6;
const MAX_FOCUS = 4;
const MAX_STRENGTHS = 2;
const MAX_STRING_LEN = 120;

function trimString(s: unknown, max = MAX_STRING_LEN): string {
  if (typeof s !== "string") return "";
  const t = s.trim().replace(/\s+/g, " ");
  return t.length > max ? t.slice(0, max - 1) + "…" : t;
}

function trimList(
  raw: unknown,
  cap: number,
  maxLen = MAX_STRING_LEN,
): string[] {
  if (!Array.isArray(raw)) return [];
  const out: string[] = [];
  for (const item of raw) {
    const t = trimString(item, maxLen);
    if (t) out.push(t);
    if (out.length >= cap) break;
  }
  return out;
}

function sanitizeSkills(raw: unknown): SkillsPayload | null {
  if (!raw || typeof raw !== "object") return null;
  const s = raw as Record<string, unknown>;
  const pick = (k: string): number | null => {
    const v = s[k];
    return typeof v === "number" && Number.isFinite(v)
      ? Math.max(0, Math.min(100, Math.round(v)))
      : null;
  };
  const out: SkillsPayload = {
    grammar: pick("grammar"),
    vocab: pick("vocab"),
    reading: pick("reading"),
    listening: pick("listening"),
    speak: pick("speak"),
  };
  if (
    out.grammar === null &&
    out.vocab === null &&
    out.reading === null &&
    out.listening === null &&
    out.speak === null
  ) {
    return null;
  }
  return out;
}

function sanitizeWriting(raw: unknown): WritingBaselinePayload | null {
  if (!raw || typeof raw !== "object") return null;
  const w = raw as Record<string, unknown>;
  const clamp = (v: unknown): number =>
    typeof v === "number" && Number.isFinite(v)
      ? Math.max(0, Math.min(100, Math.round(v)))
      : 0;
  return {
    grammar: clamp(w.grammar),
    vocab: clamp(w.vocab),
    coherence: clamp(w.coherence),
    focus: trimList(w.focus, MAX_FOCUS),
    strengths: trimList(w.strengths, MAX_STRENGTHS),
  };
}

function buildMetadata(p: ContextPayload): string {
  const meta: Record<string, unknown> = {
    level: p.level || "B1",
    lang: p.lang || "en",
    style: p.style || "friendly",
    goal: p.goal || "general",
  };
  // Forward deviceId so the voice agent can write back observed mistakes /
  // topic switches via /api/profile/* — closing the loop on voice-channel memory.
  if (p.deviceId) meta.deviceId = p.deviceId;
  if (p.tutor) meta.tutor = p.tutor;
  if (p.elevenLabsVoiceId) meta.elevenLabsVoiceId = p.elevenLabsVoiceId;
  const interests = trimList(p.interests, MAX_INTERESTS, 40);
  if (interests.length) meta.interests = interests;
  if (typeof p.minutesPerDay === "number") meta.minutesPerDay = p.minutesPerDay;
  const skills = sanitizeSkills(p.skills);
  if (skills) meta.skills = skills;
  const mistakes = trimList(p.mistakes, MAX_MISTAKES);
  if (mistakes.length) meta.mistakes = mistakes;
  const topics = trimList(p.topics, MAX_TOPICS, 60);
  if (topics.length) meta.topics = topics;
  const vocab = trimList(p.vocab, MAX_VOCAB, 40);
  if (vocab.length) meta.vocab = vocab;
  const writing = sanitizeWriting(p.writing);
  if (writing) meta.writing = writing;
  return JSON.stringify(meta);
}

function mergeServerMemory(p: ContextPayload): ContextPayload {
  // Anything the client already passed wins (it has the freshest in-flight
  // state). Server fills in gaps: long-term mistake / topic / vocab history
  // the local store wouldn't have because it was capped at -10 / -16 / -80
  // and may have been wiped on cache clear.
  return p;
}

async function issueToken(p: ContextPayload) {
  const apiKey = process.env.LIVEKIT_API_KEY;
  const apiSecret = process.env.LIVEKIT_API_SECRET;
  const wsUrl = process.env.LIVEKIT_URL;

  if (!apiKey || !apiSecret || !wsUrl) {
    return NextResponse.json(
      {
        configured: false,
        error:
          "LiveKit is not configured. Set LIVEKIT_API_KEY, LIVEKIT_API_SECRET, LIVEKIT_URL.",
      },
      { status: 503 },
    );
  }

  const identity =
    p.identity || `learner-${Math.random().toString(36).slice(2, 10)}`;
  // Unique room per session — prevents stuck dispatch when an agent has died
  // in an older room of the same name.
  const room =
    p.room ||
    `jts-tutor-${Math.random().toString(36).slice(2, 10)}-${Date.now()}`;

  let enriched = mergeServerMemory(p);

  if (isDbConfigured() && isValidDeviceId(p.deviceId)) {
    try {
      const server = await loadProfile(p.deviceId);
      if (server) {
        enriched = {
          ...enriched,
          // Lists: union (server may carry older mistakes the local store
          // already evicted) — local items first so they take priority on cap.
          mistakes: dedupe([...(enriched.mistakes ?? []), ...server.mistakes]),
          topics: dedupe([...(enriched.topics ?? []), ...server.topics]),
          vocab: dedupe([...(enriched.vocab ?? []), ...server.vocab]),
          // Settings: only fill in if client didn't provide.
          level: enriched.level ?? server.level ?? undefined,
          lang: enriched.lang ?? server.lang ?? undefined,
          style: enriched.style ?? server.style ?? undefined,
          goal: enriched.goal ?? server.goal ?? undefined,
          tutor: enriched.tutor ?? server.tutor ?? undefined,
          skills: enriched.skills ?? server.skills ?? null,
          writing: enriched.writing ?? server.writing ?? null,
          interests:
            (enriched.interests && enriched.interests.length
              ? enriched.interests
              : server.interests) ?? [],
          minutesPerDay:
            enriched.minutesPerDay ?? server.minutesPerDay ?? undefined,
        };
      }
    } catch (err) {
      console.error("[livekit.token] server profile fetch failed", err);
    }
  }

  const metadata = buildMetadata(enriched);

  return { apiKey, apiSecret, wsUrl, identity, room, metadata } as const;
}

function dedupe(list: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of list) {
    const key = item.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

async function finishToken(
  initPromise: ReturnType<typeof issueToken>,
): Promise<Response> {
  const init = await initPromise;
  if (init instanceof NextResponse) return init;
  const { apiKey, apiSecret, wsUrl, identity, room, metadata } = init;

  const at = new AccessToken(apiKey, apiSecret, {
    identity,
    ttl: 60 * 30, // 30 min
    metadata,
  });

  at.addGrant({
    room,
    roomJoin: true,
    canPublish: true,
    canSubscribe: true,
    canPublishData: true,
  });

  const token = await at.toJwt();

  return NextResponse.json({
    configured: true,
    token,
    url: wsUrl,
    room,
    identity,
  });
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const params = url.searchParams;
  const payload: ContextPayload = {
    identity: params.get("identity") || undefined,
    room: params.get("room") || undefined,
    deviceId: params.get("deviceId") || undefined,
    level: params.get("level") || undefined,
    lang: params.get("lang") || undefined,
    style: params.get("style") || undefined,
    goal: params.get("goal") || undefined,
    tutor: params.get("tutor") || undefined,
  };
  return finishToken(issueToken(payload));
}

export async function POST(request: Request) {
  let body: ContextPayload = {};
  try {
    const parsed = (await request.json()) as unknown;
    if (parsed && typeof parsed === "object") {
      body = parsed as ContextPayload;
    }
  } catch {
    // Empty / malformed body — fall back to defaults.
  }
  return finishToken(issueToken(body));
}
