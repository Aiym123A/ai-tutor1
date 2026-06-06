import type { Cefr } from "@/types";
import { CEFR_ORDER, type SpeakingResult } from "@/lib/level-test-flow";

/**
 * SPEAKING TEST — owned by Person A.
 *
 * This file is a working SCAFFOLD: the 1–5 band logic, placement, and the
 * Gemini scoring contract are here and compile. Person A must still:
 *   • paste the REAL prompts from the Outcomes PDF into SPEAKING_TOPICS[].prompts
 *   • wire recording (LiveKit / MediaRecorder) → transcript (Soniox)
 *   • call Gemini with SPEAKING_SCORE_SCHEMA + buildSpeakingScorePrompt
 *
 * The band scale is 1–5; it maps to CEFR A1–C1 (English File / Outcomes top out
 * around C1 for productive speaking). Receptive vs productive are separated:
 * `understood` (did they get the prompt) is independent of `producedEnglish`
 * (did they actually answer in English vs their L1).
 */

export type AnswerLang = "en" | "ru" | "kk";

export interface SpeakingTopic {
  id: string;
  band: number; // 1..5
  /** TODO (Person A): replace with the real prompts from the Outcomes PDF. */
  prompts: string[];
}

export interface SpeakingTurn {
  band: number;
  topicId: string;
  prompt: string;
  transcript: string;
  answerLang: AnswerLang;
  /** 1–5 score from the Gemini rubric. */
  score: number;
  understood: boolean;
  producedEnglish: boolean;
}

export interface SpeakingState {
  band: number; // current band 1..5
  turns: SpeakingTurn[];
  askedTopicIds: string[];
}

const BAND_TO_CEFR: Record<number, Cefr> = {
  1: "A1",
  2: "A2",
  3: "B1",
  4: "B2",
  5: "C1",
};

function cefrToBand(level: Cefr): number {
  const idx = CEFR_ORDER.indexOf(level); // 0..5
  return Math.min(5, Math.max(1, idx + 1));
}

/** TODO (Person A): fill `prompts` from the Outcomes PDF. Bands 1–5. */
export const SPEAKING_TOPICS: SpeakingTopic[] = [
  { id: "spk-b1-everyday", band: 1, prompts: ["TODO: PDF prompt (band 1)"] },
  { id: "spk-b2-routine", band: 2, prompts: ["TODO: PDF prompt (band 2)"] },
  { id: "spk-b3-opinion", band: 3, prompts: ["TODO: PDF prompt (band 3)"] },
  { id: "spk-b4-compare", band: 4, prompts: ["TODO: PDF prompt (band 4)"] },
  { id: "spk-b5-argue", band: 5, prompts: ["TODO: PDF prompt (band 5)"] },
];

export function initSpeaking(seed: Cefr = "B1"): SpeakingState {
  return { band: cefrToBand(seed), turns: [], askedTopicIds: [] };
}

/** Pick an unused topic at (or nearest to) the current band. */
export function pickTopic(state: SpeakingState): SpeakingTopic | null {
  const unused = SPEAKING_TOPICS.filter(
    (t) => !state.askedTopicIds.includes(t.id),
  );
  if (unused.length === 0) return null;
  unused.sort(
    (a, b) => Math.abs(a.band - state.band) - Math.abs(b.band - state.band),
  );
  return unused[0];
}

/** Move the band up on a strong answer, down on a weak one (score 1–5). */
export function nextBand(state: SpeakingState, lastScore: number): SpeakingState {
  let band = state.band;
  if (lastScore >= 4) band = Math.min(5, band + 1);
  else if (lastScore <= 2) band = Math.max(1, band - 1);
  return { ...state, band };
}

export function recordSpeakingTurn(
  state: SpeakingState,
  turn: SpeakingTurn,
): SpeakingState {
  return {
    ...nextBand(state, turn.score),
    turns: [...state.turns, turn],
    askedTopicIds: [...state.askedTopicIds, turn.topicId],
  };
}

/** Final speaking placement: band from average score; split reception/production. */
export function placeSpeaking(state: SpeakingState): SpeakingResult {
  if (state.turns.length === 0) {
    return { cefr: BAND_TO_CEFR[state.band], understood: false, producedEnglish: false };
  }
  const avg =
    state.turns.reduce((s, t) => s + t.score, 0) / state.turns.length;
  const band = Math.min(5, Math.max(1, Math.round(avg)));
  const understoodCount = state.turns.filter((t) => t.understood).length;
  const englishCount = state.turns.filter((t) => t.producedEnglish).length;
  return {
    cefr: BAND_TO_CEFR[band],
    understood: understoodCount >= state.turns.length / 2,
    producedEnglish: englishCount >= state.turns.length / 2,
  };
}

/* ---------------------------------------------------------------------------
 * Gemini scoring contract (Person A wires the actual API call).
 * ------------------------------------------------------------------------- */

/** JSON shape Gemini must return for one spoken answer. */
export const SPEAKING_SCORE_SCHEMA = {
  type: "object",
  properties: {
    score: { type: "integer", minimum: 1, maximum: 5 },
    understood: { type: "boolean" },
    producedEnglish: { type: "boolean" },
    feedback: { type: "string" },
  },
  required: ["score", "understood", "producedEnglish"],
} as const;

export function buildSpeakingScorePrompt(
  prompt: string,
  transcript: string,
  answerLang: AnswerLang,
): string {
  return [
    "You are a CEFR speaking examiner. Score the learner's spoken answer.",
    "Scale 1–5: 1 = A1, 2 = A2, 3 = B1, 4 = B2, 5 = C1.",
    `The learner answered in: ${answerLang}.`,
    "Set understood=true if the answer shows they understood the prompt (even if",
    "they replied in their own language). Set producedEnglish=true only if the",
    "answer was actually given in English.",
    `PROMPT: ${prompt}`,
    `LEARNER ANSWER (transcript): ${transcript}`,
    "Return ONLY JSON matching the schema: {score, understood, producedEnglish, feedback}.",
  ].join("\n");
}
