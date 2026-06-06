import type { Cefr } from "@/types";
import type { ListeningEvaluation } from "@/lib/level-test-flow";

interface MockArgs {
  explanation: string;
  keyPoints: string[];
  clipCefr: Cefr;
  uiLang: "en" | "ru" | "kz";
  isFollowUpRound: boolean;
}

const LATIN_RE = /[a-z]/i;
const CYRILLIC_RE = /[а-яёәғқңөұүһі]/i;

function clamp(n: number): number {
  return Math.max(0, Math.min(100, Math.round(n)));
}

/** Cheap word-overlap proxy: how many key points the explanation seems to touch. */
function coverage(explanation: string, keyPoints: string[]): {
  ratio: number;
  mentioned: string[];
  missed: string[];
} {
  const text = explanation.toLowerCase();
  const mentioned: string[] = [];
  const missed: string[] = [];
  for (const kp of keyPoints) {
    const words = kp
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 3);
    const hits = words.filter((w) => text.includes(w)).length;
    if (words.length > 0 && hits / words.length >= 0.34) mentioned.push(kp);
    else missed.push(kp);
  }
  const ratio = keyPoints.length > 0 ? mentioned.length / keyPoints.length : 0;
  return { ratio, mentioned, missed };
}

/**
 * Heuristic fallback used when no Gemini key is set. Grades the explanation by
 * key-point overlap, length, and whether it was written in English. Good enough
 * to keep the section working offline; the real grading is the Gemini route.
 */
export function mockAssessListening({
  explanation,
  keyPoints,
  clipCefr,
  uiLang,
}: MockArgs): ListeningEvaluation {
  const text = explanation.trim();
  const words = text.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const inEnglish = LATIN_RE.test(text) && !CYRILLIC_RE.test(text);

  const { ratio, mentioned, missed } = coverage(text, keyPoints);

  const understanding = clamp(ratio * 80 + Math.min(20, wordCount));
  const detailCoverage = clamp(ratio * 100);
  const coherence = clamp(Math.min(100, wordCount * 4) * (inEnglish ? 1 : 0.6));
  const vocab = clamp(
    (new Set(words.map((w) => w.toLowerCase())).size / Math.max(1, wordCount)) *
      100 *
      (inEnglish ? 1 : 0.5),
  );
  const grammar = inEnglish ? clamp(50 + ratio * 30) : 25;

  // The offline fallback does NOT ask follow-up questions, so the section stays
  // a clean one-screen-per-clip flow. Follow-ups are handled by the live AI
  // grader (Gemini) only, and only when it genuinely needs to probe deeper.
  const followUps: string[] = [];

  const feedback = inEnglish
    ? understanding >= 60
      ? "Good — you captured the main idea and explained it clearly."
      : "You got part of it; try to include more of the specific details."
    : uiLang === "ru"
      ? "Старайся объяснять по-английски, чтобы показать продуктивный уровень."
      : "Try to explain in English to show your productive level.";

  return {
    understanding,
    detailCoverage,
    coherence,
    vocab,
    grammar,
    cefr: clipCefr,
    inEnglish,
    mentioned,
    missed,
    followUps,
    feedback,
  };
}
