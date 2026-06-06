import type { Cefr, CefrDifficulty } from "@/types";
import { getTier, type Tier } from "@/lib/tier";

/**
 * UNIFIED ADAPTIVE TEST FLOW — the shared contract between Person A and Person B.
 *
 * This file is the single source of truth for:
 *   1. `LearnerProfile` — the object the whole test produces (both people code
 *      against this; do not change its shape without agreeing together).
 *   2. The content schemas for each section (grammar / vocab / reading / listening).
 *   3. The section order and the orchestrator that walks through the 5 sections
 *      and assembles the final `LearnerProfile`.
 *
 * Dependency order baked in: GRAMMAR runs first and produces a CEFR level; that
 * level seeds Speaking and sets the difficulty for Reading / Listening.
 */

/* ---------------------------------------------------------------------------
 * CEFR helpers
 * ------------------------------------------------------------------------- */

export const CEFR_ORDER: Cefr[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

export const DIFFICULTY_BY_CEFR: Record<Cefr, CefrDifficulty> = {
  A1: 1,
  A2: 2,
  B1: 3,
  B2: 4,
  C1: 5,
  C2: 6,
};

export const CEFR_BY_DIFFICULTY: Record<CefrDifficulty, Cefr> = {
  1: "A1",
  2: "A2",
  3: "B1",
  4: "B2",
  5: "C1",
  6: "C2",
};

/** Real tier mapping (replaces the old `cefrToTier` stub — uses lib/tier.ts). */
export function cefrToTier(level: Cefr): Tier {
  return getTier(level);
}

/* ---------------------------------------------------------------------------
 * CONTENT SCHEMAS — banks (data/*.ts) are arrays of these.
 * ------------------------------------------------------------------------- */

export interface QuestionOption {
  id: string;
  text: string;
}

/** Grammar question. `unit` is an English Grammar Profile tag, e.g. "EGP-A2-23". */
export interface GrammarQuestion {
  id: string;
  unit: string;
  cefr: Cefr;
  difficulty: CefrDifficulty;
  prompt: string;
  helper?: string;
  options: QuestionOption[];
  correctOptionId: string;
  rationale: string;
}

/** Vocabulary item. Self-report (know / unsure / unknown) + optional meaning MCQ. */
export interface VocabItem {
  id: string;
  word: string;
  cefr: Cefr;
  /** Optional meaning-check: if present, a correct MCQ answer confirms "known". */
  meaningOptions?: QuestionOption[];
  correctMeaningId?: string;
}

export type ReadingQuestionType =
  | "inference"
  | "main_idea"
  | "author_attitude"
  | "purpose";

export interface ReadingPassage {
  id: string;
  cefr: Cefr;
  /** 3–4 sentence mini-text the learner reads. */
  passage: string;
  question: string;
  questionType: ReadingQuestionType;
  options: QuestionOption[];
  correctOptionId: string;
}

export interface ListeningItem {
  id: string;
  cefr: Cefr;
  /** Audio script — spoken via TTS, NEVER shown to the learner. */
  script: string;
  /** Reference key ideas the AI checks the learner's explanation against. */
  keyPoints: string[];
  /** Optional one-line context shown before playing (e.g. "A short voicemail"). */
  context?: string;
}

/* ---------------------------------------------------------------------------
 * PER-SECTION RESULTS — what each section hands back to the flow.
 * ------------------------------------------------------------------------- */

export interface GrammarResult {
  cefr: Cefr;
  /** EGP unit tags the learner is weak in (priority for the tutor). */
  weakUnits: string[];
  correct: number;
  total: number;
}

export interface VocabResult {
  /** Estimated vocabulary size band. */
  sizeBand: Cefr;
  /** Words the learner didn't know — pushed to the vocab bank. */
  unknownWords: string[];
  known: number;
  total: number;
}

export interface ReadingResult {
  cefr: Cefr;
  correct: number;
  total: number;
}

export interface ListeningResult {
  /** % of items understood (regardless of answer language). */
  comprehension: number;
  /** % understood AND explained in English. */
  productionInEnglish: number;
  /** How many explanations were given in the learner's L1. */
  answeredInL1: number;
  total: number;
  /** Listening CEFR estimate from the quality of the explanations. */
  cefr?: Cefr;
  /** Short AI feedback on the learner's understanding. */
  feedback?: string;
  /** Key ideas the learner missed across clips. */
  missed?: string[];
}

/** AI evaluation of ONE spoken/typed explanation of a listening clip. */
export interface ListeningEvaluation {
  /** 0–100: how well the main idea was understood. */
  understanding: number;
  /** 0–100: coverage of the key details. */
  detailCoverage: number;
  /** 0–100: logic and connectedness of the explanation. */
  coherence: number;
  /** 0–100: vocabulary range/appropriateness. */
  vocab: number;
  /** 0–100: grammatical accuracy. */
  grammar: number;
  cefr: Cefr;
  /** Was the explanation given in English (vs the learner's L1)? */
  inEnglish: boolean;
  mentioned: string[];
  missed: string[];
  /** 0–3 clarifying questions to probe depth of understanding. */
  followUps: string[];
  feedback: string;
}

export interface SpeakingResult {
  cefr: Cefr;
  /** Did the learner understand the prompts? */
  understood: boolean;
  /** Did the learner actually produce English (vs answering in L1)? */
  producedEnglish: boolean;
}

/* ---------------------------------------------------------------------------
 * THE CONTRACT — LearnerProfile (output of the whole test).
 * ------------------------------------------------------------------------- */

export interface LearnerProfile {
  overall: { cefr: Cefr; tier: Tier };
  grammar: GrammarResult;
  vocabulary: VocabResult | null;
  reading: ReadingResult | null;
  listening: ListeningResult | null;
  /** Speaking is filled by Person A; null until that section runs. */
  speaking: SpeakingResult | null;
  completedAt: number;
}

/* ---------------------------------------------------------------------------
 * SECTION ORDER + ORCHESTRATOR
 * ------------------------------------------------------------------------- */

export type SectionKind =
  | "grammar"
  | "vocabulary"
  | "reading"
  | "listening"
  | "speaking";

export const SECTION_ORDER: SectionKind[] = [
  "grammar",
  "vocabulary",
  "reading",
  "listening",
  "speaking",
];

export type SectionResult =
  | { kind: "grammar"; data: GrammarResult }
  | { kind: "vocabulary"; data: VocabResult }
  | { kind: "reading"; data: ReadingResult }
  | { kind: "listening"; data: ListeningResult }
  | { kind: "speaking"; data: SpeakingResult };

export interface FlowState {
  sectionIndex: number;
  /** Seed level for grammar; updated after grammar to drive later sections. */
  seedLevel: Cefr;
  results: {
    grammar?: GrammarResult;
    vocabulary?: VocabResult;
    reading?: ReadingResult;
    listening?: ListeningResult;
    speaking?: SpeakingResult;
  };
}

export function initFlow(seed: Cefr = "B1"): FlowState {
  return { sectionIndex: 0, seedLevel: seed, results: {} };
}

/** The section the learner should do now, or null when finished. */
export function currentSection(state: FlowState): SectionKind | null {
  return SECTION_ORDER[state.sectionIndex] ?? null;
}

/**
 * The CEFR level to drive the *current* section's difficulty. Grammar uses the
 * seed; everything after grammar uses the grammar-derived level.
 */
export function sectionSeedLevel(state: FlowState): Cefr {
  return state.results.grammar?.cefr ?? state.seedLevel;
}

/** Record a finished section's result and advance to the next one. */
export function advanceSection(
  state: FlowState,
  result: SectionResult,
): FlowState {
  const results = { ...state.results, [result.kind]: result.data };
  return { ...state, sectionIndex: state.sectionIndex + 1, results };
}

export function isComplete(state: FlowState): boolean {
  return state.sectionIndex >= SECTION_ORDER.length;
}

/** Assemble the final profile. Grammar is required; the rest may be missing. */
export function buildProfile(state: FlowState): LearnerProfile {
  const grammar = state.results.grammar ?? {
    cefr: state.seedLevel,
    weakUnits: [],
    correct: 0,
    total: 0,
  };
  const overallCefr = overallLevel(state);
  return {
    overall: { cefr: overallCefr, tier: cefrToTier(overallCefr) },
    grammar,
    vocabulary: state.results.vocabulary ?? null,
    reading: state.results.reading ?? null,
    listening: state.results.listening ?? null,
    speaking: state.results.speaking ?? null,
    completedAt: Date.now(),
  };
}

/**
 * Overall CEFR: grammar is the anchor; reading/speaking can nudge it by at most
 * one step so a single strong/weak section doesn't swing the verdict.
 */
function overallLevel(state: FlowState): Cefr {
  const r = state.results;
  const anchor = r.grammar?.cefr ?? state.seedLevel;
  const signals: Cefr[] = [anchor];
  if (r.reading) signals.push(r.reading.cefr);
  if (r.speaking) signals.push(r.speaking.cefr);
  const avgIdx =
    signals.reduce((sum, c) => sum + CEFR_ORDER.indexOf(c), 0) / signals.length;
  const anchorIdx = CEFR_ORDER.indexOf(anchor);
  const step = Math.max(-1, Math.min(1, Math.round(avgIdx) - anchorIdx));
  return CEFR_ORDER[Math.max(0, Math.min(5, anchorIdx + step))];
}

/* ---------------------------------------------------------------------------
 * SCORING HELPERS for the non-grammar sections (B4–B6).
 * ------------------------------------------------------------------------- */

/** Highest CEFR band the learner "held" across graded items (≥50%, ≥2 right). */
function patternBand(items: { cefr: Cefr; correct: boolean }[]): Cefr {
  if (items.length === 0) return "A1";
  let best: CefrDifficulty = 1;
  for (let d = 1; d <= 6; d++) {
    const atOrAbove = items.filter((i) => DIFFICULTY_BY_CEFR[i.cefr] >= d);
    if (atOrAbove.length === 0) continue;
    const correct = atOrAbove.filter((i) => i.correct).length;
    const enough =
      atOrAbove.length >= 2 ? correct >= 2 : correct === atOrAbove.length;
    if (enough && correct / atOrAbove.length >= 0.5) best = d as CefrDifficulty;
  }
  return CEFR_BY_DIFFICULTY[best];
}

export interface VocabAnswer {
  word: string;
  cefr: Cefr;
  /** Did the learner know the word (self-report confirmed, or correct MCQ)? */
  known: boolean;
}

export function scoreVocab(answers: VocabAnswer[]): VocabResult {
  const known = answers.filter((a) => a.known).length;
  return {
    sizeBand: patternBand(answers.map((a) => ({ cefr: a.cefr, correct: a.known }))),
    unknownWords: answers.filter((a) => !a.known).map((a) => a.word),
    known,
    total: answers.length,
  };
}

export interface ReadingAnswer {
  cefr: Cefr;
  correct: boolean;
}

export function scoreReading(answers: ReadingAnswer[]): ReadingResult {
  return {
    cefr: patternBand(answers),
    correct: answers.filter((a) => a.correct).length,
    total: answers.length,
  };
}

/* ---------------------------------------------------------------------------
 * Bridge to the existing result screen.
 * ------------------------------------------------------------------------- */

import type { SkillScores, TestResult } from "@/types";

function pct(n: number, d: number): number | null {
  return d > 0 ? Math.round((n / d) * 100) : null;
}

/** Map a LearnerProfile onto the legacy TestResult so the result screen works. */
export function profileToTestResult(profile: LearnerProfile): TestResult {
  const skills: SkillScores = {
    grammar: pct(profile.grammar.correct, profile.grammar.total),
    vocab: profile.vocabulary
      ? pct(profile.vocabulary.known, profile.vocabulary.total)
      : null,
    reading: profile.reading
      ? pct(profile.reading.correct, profile.reading.total)
      : null,
    listening: profile.listening ? profile.listening.comprehension : null,
    speak: null,
  };
  const listeningCorrect = profile.listening
    ? Math.round((profile.listening.comprehension / 100) * profile.listening.total)
    : 0;
  const correctCount =
    profile.grammar.correct +
    (profile.reading?.correct ?? 0) +
    (profile.vocabulary?.known ?? 0) +
    listeningCorrect;
  const totalCount =
    profile.grammar.total +
    (profile.reading?.total ?? 0) +
    (profile.vocabulary?.total ?? 0) +
    (profile.listening?.total ?? 0);
  const level = profile.overall.cefr;
  return {
    level,
    correctCount,
    totalCount,
    verdict: `Your level is ${level}.`,
    startsWith:
      profile.grammar.weakUnits.length > 0
        ? `We'll start with your weaker areas: ${profile.grammar.weakUnits
            .slice(0, 3)
            .join(", ")}.`
        : "We'll build on your strengths and keep pushing your level.",
    skills,
  };
}

/** Aggregate per-clip AI evaluations into a ListeningResult. */
export function summarizeListening(
  evals: ListeningEvaluation[],
): ListeningResult {
  if (evals.length === 0) {
    return { comprehension: 0, productionInEnglish: 0, answeredInL1: 0, total: 0 };
  }
  const avg = (f: (e: ListeningEvaluation) => number) =>
    Math.round(evals.reduce((s, e) => s + f(e), 0) / evals.length);
  const comprehension = avg((e) => (e.understanding + e.detailCoverage) / 2);
  const inEnglish = evals.filter((e) => e.inEnglish).length;
  const cefr = patternBand(
    evals.map((e) => ({ cefr: e.cefr, correct: e.understanding >= 60 })),
  );
  return {
    comprehension,
    productionInEnglish: Math.round((inEnglish / evals.length) * 100),
    answeredInL1: evals.length - inEnglish,
    total: evals.length,
    cefr,
    feedback: evals[evals.length - 1].feedback,
    missed: Array.from(new Set(evals.flatMap((e) => e.missed))).slice(0, 6),
  };
}
