import {
  CEFR_BY_DIFFICULTY,
  DIFFICULTY_BY_CEFR,
  grammarQuestions,
  vocabQuestions,
  readingQuestions,
  listeningQuestions,
  TEST_TOTAL_QUESTIONS,
} from "@/data/level-test";
import type {
  AdaptiveAnswer,
  Cefr,
  CefrDifficulty,
  QuestionFormat,
  SkillScores,
  SkillTag,
  TestQuestion,
  TestResult,
} from "@/types";

/* ======================================================================
 * Adaptive ability estimate (lightweight CAT / Elo on a 1–6 CEFR scale)
 *
 * Instead of a crude +1/-1 staircase, we keep a continuous ability estimate
 * `theta` (1=A1 … 6=C2). After every answer we nudge theta by how *surprising*
 * the result was (Elo / 1-PL Rasch update): a slip on an easy item costs a lot,
 * a miss on an item well above the learner barely moves theta. Each next item is
 * picked CLOSE to the current theta — i.e. maximally informative — so a learner
 * who misses an A2 item gets more A2-ish probing, not random B2 guesswork.
 *
 * We also accumulate Fisher information to report a confidence level at the end.
 * ==================================================================== */

const MIN_DIFFICULTY: CefrDifficulty = 1;
const MAX_DIFFICULTY: CefrDifficulty = 6;
const START_THETA = 1.0;

function clampDifficulty(d: number): CefrDifficulty {
  const r = Math.round(d);
  if (r < MIN_DIFFICULTY) return MIN_DIFFICULTY;
  if (r > MAX_DIFFICULTY) return MAX_DIFFICULTY;
  return r as CefrDifficulty;
}

function clampTheta(x: number): number {
  return Math.min(MAX_DIFFICULTY, Math.max(MIN_DIFFICULTY, x));
}

function sigmoid(x: number): number {
  return 1 / (1 + Math.exp(-x));
}

// Learning-rate schedule: move fast while we're still locating the learner,
// then settle down so a single late slip doesn't swing the verdict.
function kFor(answeredCount: number): number {
  if (answeredCount < 3) return 0.85;
  if (answeredCount < 7) return 0.65;
  if (answeredCount < 11) return 0.5;
  return 0.4;
}

// Gentle ramp so absolute beginners aren't hit with B1/B2 items before warming
// up. The cap rises one CEFR step per question for the first few questions.
function warmupCap(index: number): CefrDifficulty {
  if (index <= 1) return 1; // Q1, Q2 → A1
  if (index === 2) return 2; // Q3 → ≤ A2
  if (index === 3) return 3; // Q4 → ≤ B1
  if (index === 4) return 4; // Q5 → ≤ B2
  if (index === 5) return 5; // Q6 → ≤ C1
  return 6; // Q7+ → uncapped
}

// Skill order is now SEQUENTIAL by section: the whole grammar block first,
// then reading, then listening, then vocabulary — not interleaved. Difficulty
// inside every section is still chosen adaptively from the running ability
// estimate. The warm-up ramp sits inside the grammar block, so grammar does the
// work of locating the learner's level; the later sections then probe at that
// established level. One OPEN (typed-answer) item ends each major section to
// cut guessing. Counts: grammar ×9, reading ×3, listening ×3, vocab ×2 = 17.
const SCHEDULE: { skill: SkillTag; format?: QuestionFormat }[] = [
  // ---- Grammar (9) — includes the warm-up ramp ----
  { skill: "grammar" }, // 0  warm-up
  { skill: "grammar" }, // 1  warm-up
  { skill: "grammar" }, // 2
  { skill: "grammar" }, // 3
  { skill: "grammar" }, // 4
  { skill: "grammar" }, // 5
  { skill: "grammar" }, // 6
  { skill: "grammar" }, // 7
  { skill: "grammar", format: "open" }, // 8  open gap-fill
  // ---- Reading (3) ----
  { skill: "reading" }, // 9
  { skill: "reading" }, // 10
  { skill: "reading", format: "open" }, // 11 open
  // ---- Listening (3) ----
  { skill: "listening" }, // 12
  { skill: "listening" }, // 13
  { skill: "listening", format: "open" }, // 14 open
  // ---- Vocabulary (2) ----
  { skill: "vocab" }, // 15
  { skill: "vocab" }, // 16
];

function poolFor(skill: SkillTag): TestQuestion[] {
  switch (skill) {
    case "grammar":
      return grammarQuestions;
    case "vocab":
      return vocabQuestions;
    case "reading":
      return readingQuestions;
    case "listening":
      return listeningQuestions;
  }
}

export interface AdaptiveTestState {
  askedIds: string[];
  answers: AdaptiveAnswer[];
  theta: number;
  info: number;
}

export function initialTestState(): AdaptiveTestState {
  return { askedIds: [], answers: [], theta: START_THETA, info: 0 };
}

export function totalAnswered(state: AdaptiveTestState): number {
  return state.answers.length;
}

// Among unasked items, pick the one closest to the target difficulty; break
// ties randomly so two learners at the same level don't get an identical test.
function pickClosest(
  pool: TestQuestion[],
  target: number,
  askedIds: string[],
): TestQuestion | null {
  const remaining = pool.filter((q) => !askedIds.includes(q.id));
  if (remaining.length === 0) return null;
  let bestDelta = Number.POSITIVE_INFINITY;
  for (const q of remaining) {
    const delta = Math.abs(q.difficulty - target);
    if (delta < bestDelta) bestDelta = delta;
  }
  const best = remaining.filter(
    (q) => Math.abs(q.difficulty - target) === bestDelta,
  );
  return best[Math.floor(Math.random() * best.length)];
}

export function nextQuestion(state: AdaptiveTestState): TestQuestion | null {
  const index = totalAnswered(state);
  if (index >= TEST_TOTAL_QUESTIONS) return null;

  const slot = SCHEDULE[index] ?? { skill: "grammar" as SkillTag };
  const target = Math.min(clampDifficulty(state.theta), warmupCap(index));
  const skillPool = poolFor(slot.skill);

  // Prefer an OPEN item near the target — but only if one exists close enough.
  // Difficulty-appropriateness beats format: never hand an A1 a B2 open item
  // just to avoid multiple choice.
  if (slot.format === "open") {
    const openPool = skillPool.filter((q) => q.format === "open");
    const openPick = pickClosest(openPool, target, state.askedIds);
    if (openPick && Math.abs(openPick.difficulty - target) <= 1.5) {
      return openPick;
    }
  }

  const fromSkill = pickClosest(skillPool, target, state.askedIds);
  if (fromSkill) return fromSkill;

  // Skill pool exhausted → fall back to any remaining item near the target.
  return pickClosest(
    [
      ...grammarQuestions,
      ...vocabQuestions,
      ...readingQuestions,
      ...listeningQuestions,
    ],
    target,
    state.askedIds,
  );
}

function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function gradeAnswer(question: TestQuestion, response: string): boolean {
  if (question.format === "open") {
    const got = normalize(response);
    if (!got) return false;
    return (question.acceptedAnswers ?? []).some(
      (a) => normalize(a) === got,
    );
  }
  return response === question.correctOptionId;
}

// One Elo/Rasch update step. Shared by recordAnswer and stepBack-replay.
function applyAnswer(
  state: AdaptiveTestState,
  answer: AdaptiveAnswer,
): AdaptiveTestState {
  const p = sigmoid(state.theta - answer.difficulty);
  const k = kFor(state.answers.length);
  const theta = clampTheta(state.theta + k * ((answer.isCorrect ? 1 : 0) - p));
  return {
    askedIds: [...state.askedIds, answer.questionId],
    answers: [...state.answers, answer],
    theta,
    info: state.info + p * (1 - p),
  };
}

export function recordAnswer(
  state: AdaptiveTestState,
  question: TestQuestion,
  response: string,
): AdaptiveTestState {
  const isCorrect = gradeAnswer(question, response);
  return applyAnswer(state, {
    questionId: question.id,
    selectedOptionId: response,
    isCorrect,
    difficulty: question.difficulty,
    skill: question.skill,
  });
}

// Rebuild the full derived state from a list of answers (used for "go back").
function rebuild(answers: AdaptiveAnswer[]): AdaptiveTestState {
  let s = initialTestState();
  for (const a of answers) s = applyAnswer(s, a);
  return s;
}

export function stepBack(state: AdaptiveTestState): AdaptiveTestState {
  if (state.answers.length === 0) return initialTestState();
  return rebuild(state.answers.slice(0, -1));
}

// Final level from the answer pattern rather than a raw round() of theta.
// Rounding theta lands learners about half a band too high (a learner sits at
// the boundary where they pass items at their level and fail the ones above).
// Instead we take the highest difficulty band the learner actually *held*:
// they got enough items at-or-above that band right, and at least half of them.
// theta is still used for item selection and confidence.
function determineLevel(answers: AdaptiveAnswer[]): Cefr {
  if (answers.length === 0) return "A1";
  let best: CefrDifficulty = 1;
  for (let d = 1; d <= 6; d++) {
    const atOrAbove = answers.filter((a) => a.difficulty >= d);
    if (atOrAbove.length === 0) continue;
    const correct = atOrAbove.filter((a) => a.isCorrect).length;
    // With ≥2 items at this reach, require ≥2 correct (real, not lucky); with
    // only one such item, it must be correct. Always need ≥50% at the band.
    const enough =
      atOrAbove.length >= 2 ? correct >= 2 : correct === atOrAbove.length;
    if (enough && correct / atOrAbove.length >= 0.5) {
      best = d as CefrDifficulty;
    }
  }
  return CEFR_BY_DIFFICULTY[best];
}

function confidenceFromInfo(info: number): "high" | "medium" | "low" {
  const se = info > 0 ? 1 / Math.sqrt(info) : Number.POSITIVE_INFINITY;
  if (se < 0.55) return "high";
  if (se < 0.85) return "medium";
  return "low";
}

function bucketScores(answers: AdaptiveAnswer[]): SkillScores {
  const skills: SkillTag[] = ["grammar", "vocab", "reading", "listening"];
  // Speaking is never measured by the multiple-choice test — left null until a
  // voice session populates it.
  const out: SkillScores = {
    grammar: null,
    vocab: null,
    reading: null,
    listening: null,
    speak: null,
  };
  for (const skill of skills) {
    const subset = answers.filter((a) => a.skill === skill);
    if (subset.length === 0) continue;
    const acc = subset.reduce(
      (sum, a) => sum + (a.isCorrect ? a.difficulty : 0),
      0,
    );
    const max = subset.reduce((sum, a) => sum + a.difficulty, 0);
    out[skill] = max === 0 ? null : Math.round((acc / max) * 100);
  }
  return out;
}

const verdicts: Record<Cefr, { verdict: string; startsWith: string }> = {
  A1: {
    verdict:
      "You're at A1 — Beginner. You can handle very basic words and a few short sentences. Perfect starting point.",
    startsWith:
      "We'll start with everyday words, simple Present Simple sentences, and short greetings. Tiny steps, lots of repetition.",
  },
  A2: {
    verdict:
      "You're at A2 — Elementary. You can describe daily life with simple language and handle predictable situations.",
    startsWith:
      "We'll consolidate Past Simple, Present Continuous, and core vocabulary for daily routines, travel, and shopping.",
  },
  B1: {
    verdict:
      "You're at B1 — Intermediate. You can talk about familiar topics, manage in most travel situations, and follow main ideas in clear speech.",
    startsWith:
      "We'll work on Present Perfect, first conditional, modals of obligation, and connecting ideas with linking words.",
  },
  B2: {
    verdict:
      "You're at B2 — Upper-Intermediate. You can express opinions in some detail, handle most everyday and work situations.",
    startsWith:
      "We'll tighten passive voice, all conditionals, reported speech, phrasal verbs, and discourse markers for natural fluency.",
  },
  C1: {
    verdict:
      "You're at C1 — Advanced. You handle complex texts, express ideas fluently, and use language flexibly for social, academic, and professional purposes.",
    startsWith:
      "We'll polish inversions, mixed conditionals, advanced collocations, register switching, and nuance in tone.",
  },
  C2: {
    verdict:
      "You're at C2 — Mastery. You understand virtually everything you read or hear and produce English with precision and idiomatic ease.",
    startsWith:
      "We'll focus on stylistic refinement, idioms, subtle connotation, and producing near-native written and spoken English.",
  },
};

export function buildTestResult(state: AdaptiveTestState): TestResult {
  const level = determineLevel(state.answers);
  const correctCount = state.answers.filter((a) => a.isCorrect).length;
  const skills = bucketScores(state.answers);
  return {
    level,
    correctCount,
    totalCount: state.answers.length,
    verdict: verdicts[level].verdict,
    startsWith: verdicts[level].startsWith,
    skills,
    confidence: confidenceFromInfo(state.info),
  };
}

export { CEFR_BY_DIFFICULTY, DIFFICULTY_BY_CEFR };
