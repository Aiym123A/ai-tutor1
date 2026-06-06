import { NextResponse } from "next/server";
import { isDbConfigured } from "@/lib/db/sql";
import {
  isValidDeviceId,
  loadProfile,
  upsertProfile,
  type ProfileUpsert,
  type ServerSkills,
  type ServerWriting,
} from "@/lib/db/profile";

export const runtime = "nodejs";

function configCheck() {
  if (!isDbConfigured()) {
    return NextResponse.json(
      { configured: false, error: "DATABASE_URL is not set." },
      { status: 503 },
    );
  }
  return null;
}

export async function GET(request: Request) {
  const blocked = configCheck();
  if (blocked) return blocked;

  const deviceId = new URL(request.url).searchParams.get("deviceId") ?? "";
  if (!isValidDeviceId(deviceId)) {
    return NextResponse.json(
      { configured: true, error: "Invalid deviceId." },
      { status: 400 },
    );
  }

  try {
    const profile = await loadProfile(deviceId);
    return NextResponse.json({ configured: true, profile });
  } catch (err) {
    console.error("[profile.GET] failed", err);
    return NextResponse.json(
      { configured: true, error: "Profile lookup failed." },
      { status: 500 },
    );
  }
}

function sanitizeSkills(raw: unknown): ServerSkills | null | undefined {
  if (raw === undefined) return undefined;
  if (raw === null) return null;
  if (typeof raw !== "object") return undefined;
  const r = raw as Record<string, unknown>;
  const pick = (k: string): number | null => {
    const v = r[k];
    return typeof v === "number" && Number.isFinite(v)
      ? Math.max(0, Math.min(100, Math.round(v)))
      : null;
  };
  return {
    grammar: pick("grammar"),
    vocab: pick("vocab"),
    reading: pick("reading"),
    listening: pick("listening"),
    speak: pick("speak"),
  };
}

function sanitizeWriting(raw: unknown): ServerWriting | null | undefined {
  if (raw === undefined) return undefined;
  if (raw === null) return null;
  if (typeof raw !== "object") return undefined;
  const r = raw as Record<string, unknown>;
  const clamp = (v: unknown): number =>
    typeof v === "number" && Number.isFinite(v)
      ? Math.max(0, Math.min(100, Math.round(v)))
      : 0;
  const strList = (v: unknown, cap: number): string[] =>
    Array.isArray(v)
      ? v
          .map((x) => (typeof x === "string" ? x.trim() : ""))
          .filter(Boolean)
          .slice(0, cap)
      : [];
  return {
    grammar: clamp(r.grammar),
    vocab: clamp(r.vocab),
    coherence: clamp(r.coherence),
    focus: strList(r.focus, 6),
    strengths: strList(r.strengths, 4),
  };
}

export async function POST(request: Request) {
  const blocked = configCheck();
  if (blocked) return blocked;

  let body: Record<string, unknown> = {};
  try {
    const parsed = (await request.json()) as unknown;
    if (parsed && typeof parsed === "object") {
      body = parsed as Record<string, unknown>;
    }
  } catch {
    /* empty body fine */
  }

  const deviceId = body.deviceId;
  if (!isValidDeviceId(deviceId)) {
    return NextResponse.json(
      { configured: true, error: "Invalid deviceId." },
      { status: 400 },
    );
  }

  const patch: ProfileUpsert = {};
  if ("level" in body) patch.level = (body.level as string | null) ?? null;
  if ("lang" in body) patch.lang = (body.lang as string | null) ?? null;
  if ("style" in body) patch.style = (body.style as string | null) ?? null;
  if ("goal" in body) patch.goal = (body.goal as string | null) ?? null;
  if ("tutor" in body) patch.tutor = (body.tutor as string | null) ?? null;
  if ("interests" in body) {
    patch.interests = Array.isArray(body.interests)
      ? (body.interests as unknown[])
          .map((x) => (typeof x === "string" ? x.trim() : ""))
          .filter(Boolean)
          .slice(0, 12)
      : [];
  }
  if ("minutesPerDay" in body) {
    patch.minutesPerDay =
      typeof body.minutesPerDay === "number" ? body.minutesPerDay : null;
  }
  const skills = sanitizeSkills(body.skills);
  if (skills !== undefined) patch.skills = skills;
  const writing = sanitizeWriting(body.writing);
  if (writing !== undefined) patch.writing = writing;

  try {
    await upsertProfile(deviceId, patch);
    return NextResponse.json({ configured: true, ok: true });
  } catch (err) {
    console.error("[profile.POST] failed", err);
    return NextResponse.json(
      { configured: true, error: "Profile upsert failed." },
      { status: 500 },
    );
  }
}
