import { NextResponse } from "next/server";
import { hasGeminiKey, generateStructuredJson } from "@/lib/gemini";
import { mockAssessWriting } from "@/lib/mock-writing";
import { clampLevelStep } from "@/lib/tier";
import type {
  AssessWritingRequest,
  AssessWritingResponse,
  Cefr,
  WritingAssessment,
} from "@/types";

export const runtime = "nodejs";

const VALID_LEVELS: Cefr[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

const WRITING_SCHEMA = {
  type: "OBJECT",
  properties: {
    grammarScore: { type: "INTEGER" },
    vocabScore: { type: "INTEGER" },
    coherenceScore: { type: "INTEGER" },
    recalibratedLevel: {
      type: "STRING",
      enum: ["A1", "A2", "B1", "B2", "C1", "C2"],
    },
    mistakes: {
      type: "ARRAY",
      items: { type: "STRING" },
    },
    strengths: {
      type: "ARRAY",
      items: { type: "STRING" },
    },
    feedback: { type: "STRING" },
  },
  required: [
    "grammarScore",
    "vocabScore",
    "coherenceScore",
    "recalibratedLevel",
    "mistakes",
    "strengths",
    "feedback",
  ],
};

function normalize(
  raw: Partial<WritingAssessment>,
  fallback: Cefr,
  uiLang: "en" | "ru" | "kz",
): WritingAssessment {
  const clamp = (n: unknown) => {
    const v = typeof n === "number" ? n : Number(n);
    if (!Number.isFinite(v)) return 50;
    return Math.max(0, Math.min(100, Math.round(v)));
  };
  const recalibrated = VALID_LEVELS.includes(raw.recalibratedLevel as Cefr)
    ? clampLevelStep(fallback, raw.recalibratedLevel as Cefr)
    : fallback;
  const mistakes = Array.isArray(raw.mistakes)
    ? raw.mistakes
        .filter((x): x is string => typeof x === "string" && x.trim().length > 0)
        .map((x) => x.trim())
        .slice(0, 4)
    : [];
  const strengths = Array.isArray(raw.strengths)
    ? raw.strengths
        .filter((x): x is string => typeof x === "string" && x.trim().length > 0)
        .map((x) => x.trim())
        .slice(0, 2)
    : [];
  const feedback =
    typeof raw.feedback === "string" && raw.feedback.trim().length > 0
      ? raw.feedback.trim().slice(0, 600)
      : uiLang === "ru"
        ? `Уровень подтверждён как ${recalibrated}.`
        : uiLang === "kz"
          ? `Деңгей ${recalibrated} деп расталды.`
          : `Level confirmed as ${recalibrated}.`;

  return {
    grammarScore: clamp(raw.grammarScore),
    vocabScore: clamp(raw.vocabScore),
    coherenceScore: clamp(raw.coherenceScore),
    recalibratedLevel: recalibrated,
    mistakes,
    strengths,
    feedback,
  };
}

function buildSystemPrompt(
  tentativeLevel: Cefr,
  promptShown: string,
  uiLang: "en" | "ru" | "kz",
): string {
  const fbLang =
    uiLang === "ru" ? "Russian" : uiLang === "kz" ? "Kazakh" : "English";
  return `You are a CEFR English assessment specialist for "just to study". Grade this learner's writing sample HONESTLY and SPECIFICALLY. The learner needs an accurate diagnosis, not encouragement.

CONTEXT
- Tentative CEFR from a 12-question adaptive multiple-choice test: ${tentativeLevel}
- Writing prompt shown to learner: "${promptShown}"
- The input is TEXT ONLY. You have NO audio, NO pronunciation, NO accent information.

ABSOLUTE BANS (violating any of these is a failure)
- Do NOT mention pronunciation, accent, intonation, or speaking ability — there is no audio.
- Do NOT add a strength if there isn't a real one. An empty "strengths" array is acceptable.
- Do NOT invent a mistake to fill space. An empty "mistakes" array is acceptable if the sample is genuinely fluent.
- Do NOT use generic praise ("good attempt", "nice try", "well done", "great job"). Praise only specific things and only if true.
- Every strength MUST quote or paraphrase a specific span from the sample. Example: "uses past perfect correctly in 'had already left'". Not: "good grammar."
- Every mistake MUST be a specific diagnosable issue (3-7 words). Example: "missing article before 'school'". Not: "needs work."

CALIBRATION RULES (be strict, anchor to evidence not effort)
- A short sample of basic SVO ("I like pizza", "My name is Anna") is A1, no matter how the learner framed it. Do not round up.
- Present-simple only with no subordination ⇒ A1-A2.
- B1+ requires at least one of: past tense, future forms, modals beyond "can", a subordinate clause, or topical vocabulary used correctly.
- B2+ requires linking words, multiple tenses, or hypothetical/conditional constructions.
- C1+ requires range, register awareness, idiomatic usage, complex syntax.
- A long error-rich A1 sample is still A1. Length is not skill.

SCORE GUIDANCE (anchor to evidence)
- grammarScore: accuracy of structures the learner actually used. Tiny correct sample ⇒ high accuracy at their narrow range, but mention range is limited. CRITICAL: subject-verb agreement errors with "be" ("It were", "I were", "We was") are A1-tier mistakes — if you see two or more such errors, grammarScore MUST be under 45. Missing past-tense markers when the prompt clearly asks for past narrative ("We travel" instead of "We travelled") count the same.
- vocabScore: range AND appropriateness. Tiny vocabulary ⇒ low score (under 40), even if every word is spelled right.
- coherenceScore: organization across multiple sentences. A single sentence cannot demonstrate coherence — score 30-50 and note "too short to demonstrate coherence" in mistakes.
- recalibratedLevel: WITHIN ±1 step of the tentative level. Only move it if writing clearly contradicts the MC test.

CALIBRATION EXAMPLES (study these, then apply the same standard)

Example A — A1 with multiple basic errors:
  Sample: "It were in France, I were with your wife. We travel and honeymoon. It was good. I like it. My wife like too. What about you?"
  Correct call: recalibratedLevel A1, grammarScore around 30-38, vocabScore around 30-35, coherenceScore around 30-40.
  mistakes MUST mention: subject-verb agreement with "be" (it/I were), missing past tense (travel→travelled, like→liked), missing article (a honeymoon), 3rd person singular (my wife like→likes/liked).
  strengths: [] or at most one specific thing like "uses simple SVO structure consistently". Calling this "decent grammar" or "nice attempt" is a FAILURE.

Example B — B1 narrative:
  Sample: "Last summer I went to France with my wife for our honeymoon. We travelled around for two weeks and loved it. The food was amazing. Have you ever been there?"
  Correct call: recalibratedLevel B1, grammarScore around 75-85, vocabScore around 65-75.
  strengths CAN include: "correct past simple ('went', 'travelled')", "natural prepositions ('for our honeymoon')".
  mistakes can be empty or minor.

REQUIRED OUTPUT FIELDS
- mistakes: 0-4 short diagnostic phrases (3-7 words). Empty array OK.
- strengths: 0-2 short phrases, each grounded in a quoted span. Empty array OK.
- feedback: 2-3 sentences in ${fbLang}. Lead with the honest level call. Name one concrete next focus area. No filler, no encouragement-for-encouragement's-sake.

EDGE CASES
- Empty / gibberish / non-English sample: all scores 0-20, recalibratedLevel = tentative, mistakes = ["no English content to assess"], strengths = [], feedback explains this.
- Very short (<8 words): scores reflect that. Vocab and coherence cannot exceed 40. Add "sample too short to assess range" to mistakes.
- Off-topic (ignores prompt): score language only, do not penalize topic, note briefly in feedback.

Return ONLY the JSON object matching the schema. No prose, no markdown, no preamble.`;
}

export async function POST(request: Request) {
  let body: AssessWritingRequest;
  try {
    body = (await request.json()) as AssessWritingRequest;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON in request body." },
      { status: 400 },
    );
  }

  const sample = (body.sample ?? "").trim();
  if (!sample) {
    return NextResponse.json(
      { error: "Please write something before submitting." },
      { status: 400 },
    );
  }
  if (sample.length > 2000) {
    return NextResponse.json(
      { error: "Writing is too long. Keep it under 2000 characters." },
      { status: 400 },
    );
  }

  const tentativeLevel: Cefr = VALID_LEVELS.includes(body.tentativeLevel)
    ? body.tentativeLevel
    : "B1";
  const uiLang: "en" | "ru" | "kz" =
    body.uiLang === "ru" || body.uiLang === "en" || body.uiLang === "kz"
      ? body.uiLang
      : "en";
  const promptShown =
    typeof body.promptShown === "string" && body.promptShown.length > 0
      ? body.promptShown.slice(0, 400)
      : "(prompt unknown)";

  if (!hasGeminiKey()) {
    const assessment = mockAssessWriting({ sample, tentativeLevel, uiLang });
    const response: AssessWritingResponse = {
      assessment,
      mode: "mock",
      provider: "mock",
    };
    return NextResponse.json(response);
  }

  try {
    const systemPrompt = buildSystemPrompt(tentativeLevel, promptShown, uiLang);
    const raw = await generateStructuredJson<Partial<WritingAssessment>>({
      systemPrompt,
      userMessage: sample,
      schema: WRITING_SCHEMA,
    });
    const assessment = normalize(raw, tentativeLevel, uiLang);
    const response: AssessWritingResponse = {
      assessment,
      mode: "live",
      provider: "gemini",
    };
    return NextResponse.json(response);
  } catch (error) {
    console.error("assess-writing falling back to mock:", error);
    const assessment = mockAssessWriting({ sample, tentativeLevel, uiLang });
    const response: AssessWritingResponse = {
      assessment,
      mode: "mock",
      provider: "mock",
    };
    return NextResponse.json(response, { status: 200 });
  }
}
