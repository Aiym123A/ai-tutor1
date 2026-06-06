import { sourceMaterial } from "@/data/source-material";
import type {
  BankedWord,
  Cefr,
  LearningDepth,
  Personalization,
} from "@/types";
import { isLikelyOnTopic } from "@/lib/prompts";

interface MockArgs {
  message: string;
  level: Cefr;
  personalization: Personalization;
  depth: LearningDepth;
  uiLang: "en" | "ru" | "kz";
  discussedTopics: string[];
  channel: "text" | "voice";
}

interface MockResult {
  reply: string;
  offTopic: boolean;
  vocab: BankedWord[];
}

const styleOpener: Record<Personalization["style"], string> = {
  friendly: "Great question — let's look at it together.",
  strict: "Listen carefully. Here's the rule:",
  socratic: "Before I answer — what do you think?",
};

const channelClose = {
  text: "",
  voice: " (Speak it out loud first if you can — I'll wait.)",
};

function levelExample(level: Cefr, interests: string[]): string {
  const topic = interests[0] ?? "everyday life";
  switch (level) {
    case "A1":
      return `I like ${topic}. It is fun.`;
    case "A2":
      return `Last week I read about ${topic}. It was interesting.`;
    case "B1":
      return `I've been into ${topic} for a few years, and it has changed how I think.`;
    case "B2":
      return `If I had more free time, I'd dive deeper into ${topic} — though it does demand patience.`;
    case "C1":
      return `Not only has ${topic} reshaped my routine, but it has also nudged me toward a different mindset.`;
    case "C2":
      return `Were I to single out one pursuit that has quietly recalibrated my outlook, it would be ${topic}.`;
  }
}

function buildVocab(level: Cefr): BankedWord[] {
  const block = sourceMaterial.byLevel[level];
  const word = block.vocab[0]?.split(",")[0]?.trim() ?? "useful";
  return [
    {
      word,
      hint: `useful at ${level}`,
      addedAt: Date.now(),
    },
  ];
}

export function mockTutorReply({
  message,
  level,
  personalization,
  depth,
  uiLang,
  discussedTopics,
  channel,
}: MockArgs): MockResult {
  const trimmed = message.trim();
  const lower = trimmed.toLowerCase();

  if (!isLikelyOnTopic(trimmed)) {
    return {
      offTopic: true,
      vocab: [],
      reply:
        uiLang === "ru"
          ? "Хороший вопрос, но это не по теме — мы учим английский. Давай вернёмся к этому в другой раз. А сейчас — хочешь пример на твоих интересах или небольшое грамматическое упражнение?"
          : uiLang === "kz"
            ? "Жақсы сұрақ, бірақ бұл тақырыптан тыс — біз ағылшын тілін үйренеміз. Оны кейін қайта қарайық. Әзірге — қызығушылықтарың бойынша мысал қалайсың ба әлде шағын грамматикалық жаттығу ма?"
            : "That's a fair question, but it's outside what we're studying right now — we're learning English here. Want to come back to that another time? For now, would you like a quick example using one of your interests, or a small grammar drill?",
    };
  }

  const block = sourceMaterial.byLevel[level];
  const example = levelExample(level, personalization.interests);
  const opener = styleOpener[personalization.style];

  const asksForExample = /\bexample|\bprimer|\bпример/i.test(lower);
  const asksForPractice = /\b(test me|practice|drill|task|exercise|задани)\b/i.test(lower);
  const asksForRule = /\b(rule|why|правил|when do i|how do i)\b/i.test(lower);

  if (asksForPractice) {
    const task = block.tasks[0] ?? "tell me one sentence about your morning";
    return {
      offTopic: false,
      vocab: buildVocab(level),
      reply: [
        `${opener}`,
        `${block.focus.split(".")[0]}.`,
        `Try this micro-task: ${task}.${channelClose[channel]}`,
        `Go ahead — I'll fix anything that needs fixing.`,
      ].join(" "),
    };
  }

  if (asksForExample) {
    return {
      offTopic: false,
      vocab: buildVocab(level),
      reply: [
        `${opener}`,
        `Here's a ${level}-friendly example: "${example}"`,
        `Your turn — change one word so it's true for you. What do you change?`,
      ].join(" "),
    };
  }

  if (asksForRule) {
    const grammar = block.grammar.slice(0, depth === "deep" ? 2 : 1).join(" and ");
    const wasDiscussed = discussedTopics.includes(level.toLowerCase());
    const intro = wasDiscussed
      ? `We touched on this — let me push you a level deeper.`
      : `Core idea at your level:`;
    const parts = [
      `${opener}`,
      `${intro} we're working on ${grammar}.`,
      `Example: "${example}".`,
    ];
    if (depth === "deep") {
      parts.push(
        `Why it works: the same idea contrasts with "${block.grammar[1] ?? block.grammar[0]}" — notice the shift.`,
      );
    }
    parts.push(
      depth === "deep"
        ? `Quick check: rewrite the example using "yesterday" — what changes, and WHY?`
        : `Quick check: rewrite it using "yesterday".`,
    );
    return {
      offTopic: false,
      vocab: buildVocab(level),
      reply: parts.join(" "),
    };
  }

  const interestNote = personalization.interests.length
    ? ` (I'll tie examples to your interests: ${personalization.interests.slice(0, 2).join(", ")}.)`
    : "";

  if (depth === "quick") {
    return {
      offTopic: false,
      vocab: buildVocab(level),
      reply: [
        `${opener}`,
        `Short version at ${level}: ${block.focus.split(".")[0].toLowerCase()}.`,
        `Example: "${example}"`,
        `Want a quick drill or a longer breakdown?${channelClose[channel]}`,
      ].join(" "),
    };
  }

  return {
    offTopic: false,
    vocab: buildVocab(level),
    reply: [
      `${opener}`,
      `At ${level} I'd anchor this on ${block.focus.split(".")[0].toLowerCase()}.${interestNote}`,
      `Example: "${example}"`,
      `Here's the why: the rule shifts when context changes (time markers, focus on result vs moment).`,
      `Want me to drill grammar, vocab, or give you a 1-minute speaking task?${channelClose[channel]}`,
    ].join(" "),
  };
}
