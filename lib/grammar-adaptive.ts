import type { Cefr, CefrDifficulty } from "@/types";
import {
  CEFR_BY_DIFFICULTY,
  DIFFICULTY_BY_CEFR,
  type GrammarQuestion,
  type GrammarResult,
} from "@/lib/level-test-flow";

/**
 * ADAPTIVE GRAMMAR ENGINE.
 *
 * Keeps a continuous ability estimate (1=A1 … 6=C2) and, after each answer,
 * nudges it by how surprising the result was (Elo / 1-PL update). The next item
 * is chosen CLOSE to the current ability (most informative) AND from a unit not
 * yet tested at that level — so a learner who slips gets MORE probing at the
 * same level ("добор юнитов"), not a random jump upward.
 *
 * Ceiling ("потолок при провале"): we never ask more than one CEFR step above
 * the hardest item the learner has actually passed, so failures pull the test
 * down to where the learner really is instead of spiralling up into guesswork.
 *
 * Final level comes from the ANSWER PATTERN (highest band the learner held),
 * which avoids the half-band upward bias you get from rounding the estimate.
 */

const MIN_QUESTIONS = 8;
export const MAX_QUESTIONS = 8;
/** Stop early once we're confident enough (standard error small). */
const SE_STOP = 0.6;

export interface GrammarAnswer {
  id: string;
  unit: string;
  difficulty: CefrDifficulty;
  correct: boolean;
}

export interface GrammarEngineState {
  /** Initial seed level — kept so we can replay state on "go back". */
  seed: Cefr;
  askedIds: string[];
  answers: GrammarAnswer[];
  ability: number; // 1..6
  info: number; // accumulated Fisher information
  /** Hardest difficulty passed so far (drives the ceiling). */
  bestPassed: number;
}

function clampDifficulty(d: number): CefrDifficulty {
  const r = Math.round(d);
  return Math.min(6, Math.max(1, r)) as CefrDifficulty;
}

function clampAbility(x: number): number {
  return Math.min(6, Math.max(1, x));
}

function sigmoid(x: number): number {
  return 1 / (1 + Math.exp(-x));
}

function kFor(answered: number): number {
  if (answered < 3) return 0.85;
  if (answered < 7) return 0.6;
  return 0.45;
}

function warmupCap(asked: number): number {
  // Ramp up one CEFR step per question so everyone starts at A1, regardless of
  // the seed, and the test climbs only as fast as the learner gets things right.
  if (asked === 0) return 1; // Q1 → A1
  if (asked === 1) return 2; // Q2 → ≤ A2
  if (asked === 2) return 3; // Q3 → ≤ B1
  if (asked === 3) return 4; // Q4 → ≤ B2
  if (asked === 4) return 5; // Q5 → ≤ C1
  return 6;
}

export function initEngine(seed: Cefr = "B1"): GrammarEngineState {
  return {
    seed,
    askedIds: [],
    answers: [],
    ability: DIFFICULTY_BY_CEFR[seed],
    info: 0,
    bestPassed: 1,
  };
}

function standardError(info: number): number {
  return info > 0 ? 1 / Math.sqrt(info) : Number.POSITIVE_INFINITY;
}

/** Difficulty ceiling: at most one step above the hardest item passed. */
function ceiling(state: GrammarEngineState): number {
  return Math.min(6, state.bestPassed + 1);
}

export function selectNext(
  bank: GrammarQuestion[],
  state: GrammarEngineState,
): GrammarQuestion | null {
  const asked = state.answers.length;
  if (asked >= MAX_QUESTIONS) return null;
  if (asked >= MIN_QUESTIONS && standardError(state.info) < SE_STOP) return null;

  const cap = Math.min(ceiling(state), warmupCap(asked));
  const target = Math.min(clampDifficulty(state.ability), cap);

  const remaining = bank.filter((q) => !state.askedIds.includes(q.id));
  if (remaining.length === 0) return null;

  // Units already tested — prefer covering NEW units at the target difficulty.
  const testedUnits = new Set(state.answers.map((a) => a.unit));

  const scored = remaining.map((q) => ({
    q,
    delta: Math.abs(q.difficulty - target),
    fresh: testedUnits.has(q.unit) ? 1 : 0, // 0 = new unit (preferred)
  }));
  const minDelta = Math.min(...scored.map((s) => s.delta));
  const closest = scored.filter((s) => s.delta === minDelta);
  // Among equally close items, prefer an untested unit; then random.
  const minFresh = Math.min(...closest.map((s) => s.fresh));
  const pool = closest.filter((s) => s.fresh === minFresh);
  return pool[Math.floor(Math.random() * pool.length)].q;
}

function applyAnswer(
  state: GrammarEngineState,
  answer: GrammarAnswer,
): GrammarEngineState {
  const p = sigmoid(state.ability - answer.difficulty);
  const k = kFor(state.answers.length);
  const ability = clampAbility(
    state.ability + k * ((answer.correct ? 1 : 0) - p),
  );
  return {
    ...state,
    askedIds: [...state.askedIds, answer.id],
    answers: [...state.answers, answer],
    ability,
    info: state.info + p * (1 - p),
    bestPassed: answer.correct
      ? Math.max(state.bestPassed, answer.difficulty)
      : state.bestPassed,
  };
}

export function recordAnswer(
  state: GrammarEngineState,
  q: GrammarQuestion,
  correct: boolean,
): GrammarEngineState {
  return applyAnswer(state, {
    id: q.id,
    unit: q.unit,
    difficulty: q.difficulty,
    correct,
  });
}

/** Rebuild the engine state from a list of answers (used for "go back"). */
function rebuild(seed: Cefr, answers: GrammarAnswer[]): GrammarEngineState {
  let s = initEngine(seed);
  for (const a of answers) s = applyAnswer(s, a);
  return s;
}

/** Drop the last answer and return the previous engine state. */
export function stepBack(state: GrammarEngineState): GrammarEngineState {
  if (state.answers.length === 0) return state;
  return rebuild(state.seed, state.answers.slice(0, -1));
}

/** The question id of the most recent answer (to re-display on "go back"). */
export function lastAnsweredId(state: GrammarEngineState): string | null {
  return state.answers.length > 0
    ? state.answers[state.answers.length - 1].id
    : null;
}

/** Highest difficulty band the learner actually held (≥2 right at-or-above it). */
function patternLevel(answers: GrammarAnswer[]): CefrDifficulty {
  if (answers.length === 0) return 1;
  let best: CefrDifficulty = 1;
  for (let d = 1; d <= 6; d++) {
    const atOrAbove = answers.filter((a) => a.difficulty >= d);
    if (atOrAbove.length === 0) continue;
    const correct = atOrAbove.filter((a) => a.correct).length;
    const enough =
      atOrAbove.length >= 2 ? correct >= 2 : correct === atOrAbove.length;
    if (enough && correct / atOrAbove.length >= 0.5) best = d as CefrDifficulty;
  }
  return best;
}

/** Units the learner struggled with (priority topics for the tutor). */
function weakUnits(answers: GrammarAnswer[]): string[] {
  const byUnit = new Map<string, { correct: number; total: number }>();
  for (const a of answers) {
    const e = byUnit.get(a.unit) ?? { correct: 0, total: 0 };
    e.total += 1;
    if (a.correct) e.correct += 1;
    byUnit.set(a.unit, e);
  }
  const weak: { unit: string; ratio: number }[] = [];
  for (const [unit, { correct, total }] of byUnit) {
    const ratio = correct / total;
    if (ratio < 0.5) weak.push({ unit, ratio });
  }
  return weak.sort((a, b) => a.ratio - b.ratio).map((w) => w.unit);
}

export function computeResult(state: GrammarEngineState): GrammarResult {
  const cefr: Cefr = CEFR_BY_DIFFICULTY[patternLevel(state.answers)];
  return {
    cefr,
    weakUnits: weakUnits(state.answers),
    correct: state.answers.filter((a) => a.correct).length,
    total: state.answers.length,
  };
}
