"use client";

// Best-effort one-way sync from the local zustand store to the optional
// server-side learner profile. All calls are fire-and-forget: if Neon isn't
// provisioned (or the network drops), the app keeps working off localStorage.
// Server is treated as the long-term memory layer, localStorage as the live
// working set.

import { getDeviceId } from "@/lib/device-id";
import type {
  BankedWord,
  Cefr,
  Personalization,
  SkillScores,
  TestResult,
  WritingBaseline,
} from "@/types";
import type { Lang } from "@/lib/i18n";

interface SnapshotInput {
  level?: Cefr | null;
  lang?: Lang;
  testResult?: TestResult | null;
  personalization?: Personalization | null;
  writingBaseline?: WritingBaseline | null;
}

async function safePost(path: string, body: unknown): Promise<void> {
  try {
    const res = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      keepalive: true,
    });
    // 503 = DB not configured, expected in dev/preview without DATABASE_URL.
    if (res.status === 503) return;
  } catch {
    // Network errors are not surfaced — localStorage stays the source of truth.
  }
}

function skillsToPayload(skills: SkillScores | undefined | null) {
  if (!skills) return null;
  return {
    grammar: skills.grammar,
    vocab: skills.vocab,
    reading: skills.reading,
    listening: skills.listening,
    speak: skills.speak,
  };
}

function writingToPayload(w: WritingBaseline | undefined | null) {
  if (!w) return null;
  return {
    grammar: w.assessment.grammarScore,
    vocab: w.assessment.vocabScore,
    coherence: w.assessment.coherenceScore,
    focus: w.assessment.mistakes,
    strengths: w.assessment.strengths,
  };
}

export async function syncSnapshot(input: SnapshotInput): Promise<void> {
  const deviceId = getDeviceId();
  if (!deviceId) return;
  const payload: Record<string, unknown> = { deviceId };
  if ("level" in input) payload.level = input.level ?? null;
  if ("lang" in input) payload.lang = input.lang ?? null;
  if ("testResult" in input) {
    payload.skills = skillsToPayload(input.testResult?.skills ?? null);
  }
  if ("personalization" in input && input.personalization) {
    payload.style = input.personalization.style;
    payload.goal = input.personalization.goal;
    payload.tutor = input.personalization.tutor ?? null;
    payload.interests = input.personalization.interests;
    payload.minutesPerDay = input.personalization.minutesPerDay;
  }
  if ("writingBaseline" in input) {
    payload.writing = writingToPayload(input.writingBaseline);
  }
  await safePost("/api/profile", payload);
}

export async function pushMistakes(items: string[]): Promise<void> {
  const deviceId = getDeviceId();
  if (!deviceId || items.length === 0) return;
  await safePost("/api/profile/mistakes", { deviceId, items });
}

export async function pushTopics(items: string[]): Promise<void> {
  const deviceId = getDeviceId();
  if (!deviceId || items.length === 0) return;
  await safePost("/api/profile/topics", { deviceId, items });
}

export async function pushVocab(words: BankedWord[]): Promise<void> {
  const deviceId = getDeviceId();
  if (!deviceId || words.length === 0) return;
  await safePost("/api/profile/vocab", {
    deviceId,
    items: words.map((w) => ({ word: w.word, hint: w.hint ?? null })),
  });
}

export interface ServerHydration {
  level: Cefr | null;
  lang: Lang | null;
  style: string | null;
  goal: string | null;
  tutor: string | null;
  interests: string[];
  minutesPerDay: number | null;
  skills: SkillScores | null;
  writing: {
    grammar: number;
    vocab: number;
    coherence: number;
    focus: string[];
    strengths: string[];
  } | null;
  mistakes: string[];
  topics: string[];
  vocab: string[];
}

export async function fetchServerProfile(): Promise<ServerHydration | null> {
  const deviceId = getDeviceId();
  if (!deviceId) return null;
  try {
    const res = await fetch(
      `/api/profile?deviceId=${encodeURIComponent(deviceId)}`,
      { method: "GET" },
    );
    if (res.status === 503) return null;
    if (!res.ok) return null;
    const json = (await res.json()) as {
      configured?: boolean;
      profile?: ServerHydration | null;
    };
    if (!json.configured) return null;
    return json.profile ?? null;
  } catch {
    return null;
  }
}
