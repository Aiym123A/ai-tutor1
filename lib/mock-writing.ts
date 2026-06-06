import type { Cefr, WritingAssessment } from "@/types";

interface MockArgs {
  sample: string;
  tentativeLevel: Cefr;
  uiLang: "en" | "ru" | "kz";
}

const PAST_TENSE_RE =
  /\b(was|were|had|did|went|saw|made|got|came|took|gave|said|told|knew|thought|felt|brought|bought|caught|spent|sent|kept|found|left|met|paid|read|sat|stood|won|wrote|drove|woke|tried|wanted|asked|enjoyed|watched|visited|talked|started|finished)\b/i;

const LINK_WORDS_RE =
  /\b(although|however|because|while|if|whereas|despite|therefore|moreover|nevertheless|consequently|furthermore|besides|in addition|on the other hand)\b/i;

const COMMON_TYPOS = /\b(alot|cant|dont|wont|gonna|wanna|kinda|aint)\b/i;

function clampScore(n: number): number {
  return Math.max(0, Math.min(100, Math.round(n)));
}

export function mockAssessWriting({
  sample,
  tentativeLevel,
  uiLang,
}: MockArgs): WritingAssessment {
  const trimmed = sample.trim();
  const words = trimmed.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const sentenceCount = trimmed
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter(Boolean).length;

  const unique = new Set(words.map((w) => w.toLowerCase())).size;
  const lexicalDiversity = wordCount > 0 ? unique / wordCount : 0;
  const avgSentenceLen = sentenceCount > 0 ? wordCount / sentenceCount : 0;
  const hasPast = PAST_TENSE_RE.test(trimmed);
  const hasLinks = LINK_WORDS_RE.test(trimmed);
  const hasTypos = COMMON_TYPOS.test(trimmed);
  const startsCapital = /^[A-ZА-Я]/.test(trimmed);
  const endsPunct = /[.!?]$/.test(trimmed);

  // Tiny samples can't justify a high score on any axis — cap aggressively so
  // a 5-word "I like pizza" never reads as B1+.
  const shortCap = wordCount < 8 ? 45 : wordCount < 15 ? 65 : 100;

  const grammarScore = Math.min(
    shortCap,
    clampScore(
      40 +
        (hasPast ? 8 : 0) +
        (hasLinks ? 12 : 0) +
        (hasTypos ? -15 : 3) +
        (startsCapital ? 4 : -6) +
        (endsPunct ? 4 : -6) +
        Math.min(15, wordCount / 5),
    ),
  );

  const vocabScore = Math.min(
    shortCap,
    clampScore(25 + lexicalDiversity * 70 + Math.min(15, wordCount / 4)),
  );
  const coherenceScore = Math.min(
    sentenceCount <= 1 ? 40 : shortCap,
    clampScore(
      25 + sentenceCount * 10 + (hasLinks ? 12 : 0) + Math.min(15, avgSentenceLen),
    ),
  );

  // Localized phrase bank keeps the per-language ternaries out of the logic.
  const phrases: Record<
    "en" | "ru" | "kz",
    Record<string, string | ((n: number, s: number) => string)>
  > = {
    en: {
      tooShort: "sample too short to fully assess",
      typos: "informal contractions instead of full forms",
      oneLong: "only one long sentence — break into shorter ones",
      noCap: "missing capital letter at the start",
      noPunct: "missing terminal punctuation",
      sLength: "good length and effort",
      sLinks: "uses linking words between ideas",
      sVocab: "varied vocabulary",
      feedback: (n: number, s: number) =>
        `You wrote ${n} words in ${s || 1} sentence${s === 1 ? "" : "s"}. Level kept at ${tentativeLevel}. Focus on the points below — the tutor will pick them up.`,
    },
    ru: {
      tooShort: "слишком короткий ответ — сложно судить",
      typos: "разговорные сокращения вместо полных форм",
      oneLong: "только одно предложение — разбивай мысли",
      noCap: "забыл заглавную букву в начале",
      noPunct: "нет финальной точки или знака препинания",
      sLength: "хороший объём ответа",
      sLinks: "используешь связки между идеями",
      sVocab: "разнообразная лексика",
      feedback: (n: number, s: number) =>
        `Сообщение из ${n} слов в ${s || 1} предложениях. Уровень оставлен как ${tentativeLevel}. Сосредоточься на пунктах ниже — тьютор подхватит их.`,
    },
    kz: {
      tooShort: "жауап тым қысқа — толық бағалау қиын",
      typos: "толық форманың орнына ауызекі қысқартулар",
      oneLong: "тек бір ұзын сөйлем — ойды бөлшекте",
      noCap: "басында бас әріп жоқ",
      noPunct: "соңында тыныс белгі жоқ",
      sLength: "жауап көлемі жақсы",
      sLinks: "идеялар арасында байланыстырушы сөздер бар",
      sVocab: "сөздік қор әртүрлі",
      feedback: (n: number, s: number) =>
        `Жауапта ${n} сөз және ${s || 1} сөйлем. Деңгей ${tentativeLevel} болып қалдырылды. Төмендегі тұстарға назар аудар — тьютор оларды жалғастырады.`,
    },
  };
  const L = phrases[uiLang];
  const s = (k: string): string => {
    const v = L[k];
    return typeof v === "string" ? v : "";
  };

  const mistakes: string[] = [];
  if (wordCount < 8) mistakes.push(s("tooShort"));
  if (hasTypos) mistakes.push(s("typos"));
  if (sentenceCount <= 1 && wordCount > 6) mistakes.push(s("oneLong"));
  if (!startsCapital) mistakes.push(s("noCap"));
  if (!endsPunct && wordCount > 4) mistakes.push(s("noPunct"));

  const strengths: string[] = [];
  if (wordCount >= 40) strengths.push(s("sLength"));
  if (hasLinks) strengths.push(s("sLinks"));
  if (lexicalDiversity > 0.6 && wordCount >= 12) strengths.push(s("sVocab"));
  // Intentionally no canned fallback — empty list is honest signal.

  const feedbackBuilder = L.feedback as (n: number, s: number) => string;
  const feedback = feedbackBuilder(wordCount, sentenceCount);

  return {
    grammarScore,
    vocabScore,
    coherenceScore,
    recalibratedLevel: tentativeLevel,
    mistakes: mistakes.slice(0, 4),
    strengths: strengths.slice(0, 2),
    feedback,
  };
}
