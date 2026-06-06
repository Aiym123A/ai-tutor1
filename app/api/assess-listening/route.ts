import { NextResponse } from "next/server";
import { hasGeminiKey, generateStructuredJson } from "@/lib/gemini";
import { mockAssessListening } from "@/lib/mock-listening";
import type { Cefr } from "@/types";
import type { ListeningEvaluation } from "@/lib/level-test-flow";

export const runtime = "nodejs";

const VALID_LEVELS: Cefr[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

interface AssessListeningRequest {
  script: string;
  keyPoints: string[];
  clipCefr: Cefr;
  explanation: string;
  uiLang: "en" | "ru" | "kz";
  /** True when the learner is answering follow-up questions (no new follow-ups). */
  isFollowUpRound?: boolean;
  /** The original explanation + follow-up answers, for the final grade. */
  followUpAnswers?: string;
}

const LISTENING_SCHEMA = {
  type: "OBJECT",
  properties: {
    understanding: { type: "INTEGER" },
    detailCoverage: { type: "INTEGER" },
    coherence: { type: "INTEGER" },
    vocab: { type: "INTEGER" },
    grammar: { type: "INTEGER" },
    cefr: { type: "STRING", enum: ["A1", "A2", "B1", "B2", "C1", "C2"] },
    inEnglish: { type: "BOOLEAN" },
    mentioned: { type: "ARRAY", items: { type: "STRING" } },
    missed: { type: "ARRAY", items: { type: "STRING" } },
    followUps: { type: "ARRAY", items: { type: "STRING" } },
    feedback: { type: "STRING" },
  },
  required: [
    "understanding",
    "detailCoverage",
    "coherence",
    "vocab",
    "grammar",
    "cefr",
    "inEnglish",
    "mentioned",
    "missed",
    "followUps",
    "feedback",
  ],
};

function clamp(n: unknown): number {
  const v = typeof n === "number" ? n : Number(n);
  if (!Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(100, Math.round(v)));
}

function strArr(x: unknown, max: number): string[] {
  return Array.isArray(x)
    ? x
        .filter((s): s is string => typeof s === "string" && s.trim().length > 0)
        .map((s) => s.trim())
        .slice(0, max)
    : [];
}

function normalize(
  raw: Partial<ListeningEvaluation>,
  clipCefr: Cefr,
  isFollowUpRound: boolean,
): ListeningEvaluation {
  const cefr = VALID_LEVELS.includes(raw.cefr as Cefr)
    ? (raw.cefr as Cefr)
    : clipCefr;
  return {
    understanding: clamp(raw.understanding),
    detailCoverage: clamp(raw.detailCoverage),
    coherence: clamp(raw.coherence),
    vocab: clamp(raw.vocab),
    grammar: clamp(raw.grammar),
    cefr,
    inEnglish: Boolean(raw.inEnglish),
    mentioned: strArr(raw.mentioned, 8),
    missed: strArr(raw.missed, 8),
    // No further follow-ups once the learner is in the follow-up round.
    followUps: isFollowUpRound ? [] : strArr(raw.followUps, 3),
    feedback:
      typeof raw.feedback === "string" && raw.feedback.trim().length > 0
        ? raw.feedback.trim().slice(0, 500)
        : "Explanation assessed.",
  };
}

function buildSystemPrompt(
  script: string,
  keyPoints: string[],
  clipCefr: Cefr,
  uiLang: "en" | "ru" | "kz",
  isFollowUpRound: boolean,
): string {
  const fbLang =
    uiLang === "ru" ? "Russian" : uiLang === "kz" ? "Kazakh" : "English";
  return `You are a CEFR LISTENING-comprehension examiner for "just to study".

The learner LISTENED to an audio clip (they could not see the text) and then EXPLAINED, in their own words, what it was about — main ideas and any conclusions. You must grade how well they UNDERSTOOD the audio, NOT whether they picked a right option (there are no options).

THE AUDIO SCRIPT (the learner did NOT see this):
"${script}"

REFERENCE KEY IDEAS the explanation should cover (the learner did NOT see these):
${keyPoints.map((k, i) => `${i + 1}. ${k}`).join("\n")}

GRADE these dimensions, each 0–100, anchored to evidence in the explanation:
- understanding: did they grasp the MAIN IDEA / gist? This is the most important score.
- detailCoverage: how many of the key ideas above did they correctly mention? List them in "mentioned"; list important ones they omitted or got wrong in "missed".
- coherence: is the explanation logically organised and connected?
- vocab: range and appropriateness of the words used.
- grammar: grammatical accuracy of THEIR explanation.
- cefr: overall English level shown by the explanation (within ±1 of the clip level ${clipCefr}).
- inEnglish: true only if the explanation is written in English. If it's in Russian/Kazakh, set false and keep understanding/detailCoverage based on meaning, but vocab/grammar/coherence should reflect that no English was produced (score them low).

FOLLOW-UP QUESTIONS:
${
  isFollowUpRound
    ? `This is the FOLLOW-UP round — the learner has now answered your questions. Return followUps as an EMPTY array and give your FINAL grade using everything they wrote.`
    : `If the explanation is thorough and clearly shows understanding, return followUps as an EMPTY array. If it is shallow, vague, or misses key ideas, ask 1–3 SHORT clarifying questions (in English) that probe the specific things they left out, so you can check the depth of their understanding. Do not give away the answers.`
}

FEEDBACK: 1–2 honest sentences in ${fbLang}. No empty praise. Name the main idea they got and one thing to improve.

Be strict and evidence-based. A long explanation that misses the point scores low on understanding. A short but accurate one scores high. Return ONLY the JSON object matching the schema.`;
}

export async function POST(request: Request) {
  let body: AssessListeningRequest;
  try {
    body = (await request.json()) as AssessListeningRequest;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON in request body." },
      { status: 400 },
    );
  }

  const explanation = (body.followUpAnswers ?? body.explanation ?? "").trim();
  const script = (body.script ?? "").trim();
  const keyPoints = Array.isArray(body.keyPoints)
    ? body.keyPoints.filter((k): k is string => typeof k === "string")
    : [];
  const clipCefr: Cefr = VALID_LEVELS.includes(body.clipCefr)
    ? body.clipCefr
    : "B1";
  const uiLang: "en" | "ru" | "kz" =
    body.uiLang === "ru" || body.uiLang === "kz" ? body.uiLang : "en";
  const isFollowUpRound = Boolean(body.isFollowUpRound);

  if (!explanation) {
    return NextResponse.json(
      { error: "Please explain what you heard before submitting." },
      { status: 400 },
    );
  }
  if (explanation.length > 2500) {
    return NextResponse.json(
      { error: "Explanation is too long. Keep it under 2500 characters." },
      { status: 400 },
    );
  }

  if (!hasGeminiKey()) {
    const evaluation = mockAssessListening({
      explanation,
      keyPoints,
      clipCefr,
      uiLang,
      isFollowUpRound,
    });
    return NextResponse.json({ evaluation, mode: "mock", provider: "mock" });
  }

  try {
    const systemPrompt = buildSystemPrompt(
      script,
      keyPoints,
      clipCefr,
      uiLang,
      isFollowUpRound,
    );
    const raw = await generateStructuredJson<Partial<ListeningEvaluation>>({
      systemPrompt,
      userMessage: explanation,
      schema: LISTENING_SCHEMA,
    });
    const evaluation = normalize(raw, clipCefr, isFollowUpRound);
    return NextResponse.json({ evaluation, mode: "live", provider: "gemini" });
  } catch (error) {
    console.error("assess-listening falling back to mock:", error);
    const evaluation = mockAssessListening({
      explanation,
      keyPoints,
      clipCefr,
      uiLang,
      isFollowUpRound,
    });
    return NextResponse.json(
      { evaluation, mode: "mock", provider: "mock" },
      { status: 200 },
    );
  }
}
