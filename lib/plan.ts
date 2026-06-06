import { sourceMaterial } from "@/data/source-material";
import type {
  Cefr,
  ChatMessage,
  Personalization,
  PlanItem,
  SkillScores,
} from "@/types";

function id(prefix: string, dateKey: string, n: number) {
  return `${prefix}-${dateKey}-${n}`;
}

function pick<T>(arr: T[], dateKey: string, salt: number): T {
  const hash = Array.from(dateKey + String(salt)).reduce(
    (acc, c) => (acc * 31 + c.charCodeAt(0)) >>> 0,
    salt,
  );
  return arr[hash % arr.length];
}

// Returns the single weakest measured skill so the daily plan can target it.
function weakestSkill(
  skills: SkillScores | null | undefined,
): keyof SkillScores | null {
  if (!skills) return null;
  const entries = (Object.keys(skills) as (keyof SkillScores)[])
    .map((k) => ({ k, v: skills[k] }))
    .filter((x): x is { k: keyof SkillScores; v: number } => typeof x.v === "number");
  if (entries.length === 0) return null;
  entries.sort((a, b) => a.v - b.v);
  // Only consider it "weak" if under 70 — otherwise no clear weakness, return null
  return entries[0].v < 70 ? entries[0].k : null;
}

export interface PlanContext {
  /** Recent grammar mistakes the tutor has surfaced. Used to insert a review item. */
  recentMistakes?: string[];
  /** Topics already discussed today — avoid re-suggesting them. */
  discussedTopics?: string[];
  /** Per-skill scores from the level test — biases drill choice. */
  skills?: SkillScores | null;
}

export function generatePlan(
  level: Cefr,
  personalization: Personalization,
  dateKey: string,
  ctx: PlanContext = {},
): PlanItem[] {
  const block = sourceMaterial.byLevel[level];
  const minutes = personalization.minutesPerDay;
  const goal = personalization.goal;
  const interest = personalization.interests[0] ?? "everyday life";

  const weak = weakestSkill(ctx.skills);
  const recentMistake = ctx.recentMistakes?.[0];

  const grammarPoint = pick(block.grammar, dateKey, 1);
  const vocabPoint = pick(block.vocab, dateKey, 2);
  const taskPoint = pick(block.tasks, dateKey, 3);

  const warmup: PlanItem = {
    id: id("warmup", dateKey, 0),
    kind: "warmup",
    title: "Warm-up",
    body: `1-minute warm-up: name three ${interest} words in English (no translation).`,
    done: false,
  };

  // Topic — if we have a weak skill, route the focus there; otherwise normal grammar focus.
  const topic: PlanItem = {
    id: id("topic", dateKey, 1),
    kind: "topic",
    title: "Today's focus",
    body:
      weak === "vocab"
        ? `Vocab boost: 5 fresh ${interest} words — meaning, example, one collocation each.`
        : weak === "reading"
          ? `Reading drill: I'll send 4 short sentences. Tell me which is wrong and why.`
          : weak === "listening"
            ? `Listening drill: I'll play 3 short clips. Tell me what you heard.`
            : `Quick walkthrough of "${grammarPoint}" — when to use it, one common trap.`,
    done: false,
  };

  // Drill — three items focused on the same weak skill OR on grammarPoint.
  const drill: PlanItem = {
    id: id("drill", dateKey, 2),
    kind: "drill",
    title: "Drill",
    body:
      weak === "vocab"
        ? `Use today's 5 new words in 3 sentences. Mix one with the wrong word on purpose — I'll spot it.`
        : `Build 3 sentences with "${grammarPoint}" using your interests. Mix one wrong on purpose — I'll spot it.`,
    done: false,
  };

  // Speak — adapt to goal, but if speaking is the weakest, push harder.
  const speak: PlanItem = {
    id: id("speak", dateKey, 3),
    kind: "speak",
    title: "Speaking",
    body:
      weak === "speak"
        ? `Speaking push (2 min, no notes): talk about ${interest}, then I'll mark pronunciation and grammar.`
        : goal === "exam"
          ? `Speak: ${taskPoint} (target: 60 seconds, no notes).`
          : `Speak: tell me about ${interest} using new words — ${vocabPoint}.`,
    done: false,
  };

  // Review — only show when we actually have a recent mistake to revisit.
  const review: PlanItem | null = recentMistake
    ? {
        id: id("review", dateKey, 4),
        kind: "drill",
        title: "Review",
        body: `Revisit your recent mistake: "${recentMistake}". Try one fresh sentence using it correctly.`,
        done: false,
      }
    : null;

  const recap: PlanItem = {
    id: id("recap", dateKey, 5),
    kind: "recap",
    title: "Recap",
    body: `Summarise today's session in 2 sentences. I'll save anything useful to your vocab bank.`,
    done: false,
  };

  // Smaller budgets get shorter plans — no marathon for a 5-minute habit.
  if (minutes <= 5) {
    // Two items max — one focus, one quick recap. No bloat.
    return [topic, recap];
  }
  if (minutes <= 15) {
    return [warmup, topic, drill, ...(review ? [review] : []), recap];
  }
  return [
    warmup,
    topic,
    drill,
    speak,
    ...(review ? [review] : []),
    recap,
  ];
}

const RECAP_HINTS_RE =
  /\b(summary|recap|let me sum|in short|to wrap|today we|итог|подытож|сегодня мы|қорыта|қысқа)\b/i;

const TOPIC_QUOTE_RE = /"([^"]+)"/;

/**
 * Heuristic: from the conversation, infer which plan items have likely been covered.
 * Returns the items that should auto-flip to `done` (with a short note saying why).
 * Conservative on purpose — we only mark when there is reasonably clear evidence.
 */
export function inferAutoPlanProgress(
  plan: PlanItem[],
  messages: ChatMessage[],
): Array<{ id: string; done: boolean; autoNote: string }> {
  if (plan.length === 0 || messages.length === 0) return [];

  const userMsgs = messages.filter((m) => m.role === "user");
  const tutorMsgs = messages.filter((m) => m.role === "tutor");
  const hasVoice = messages.some((m) => m.channel === "voice");
  const allLower = messages
    .map((m) => m.content.toLowerCase())
    .join(" \n ");

  const updates: Array<{ id: string; done: boolean; autoNote: string }> = [];

  for (const item of plan) {
    // Don't override manual progress (either direction). User stays in charge.
    if (item.done || item.autoDone) continue;

    let done = false;
    let note = "";

    if (item.kind === "warmup") {
      const first = userMsgs[0];
      if (first && first.content.trim().split(/\s+/).length >= 4) {
        done = true;
        note = "First message sent — warm-up done.";
      }
    } else if (item.kind === "topic") {
      const quote = item.body.match(TOPIC_QUOTE_RE);
      if (quote && allLower.includes(quote[1].toLowerCase())) {
        done = true;
        note = `Tutor covered "${quote[1]}".`;
      } else if (userMsgs.length >= 2 && tutorMsgs.length >= 2) {
        done = true;
        note = "Topic explored with the tutor.";
      }
    } else if (item.kind === "drill") {
      if (userMsgs.length >= 3) {
        done = true;
        note = `${userMsgs.length} practice messages from you.`;
      }
    } else if (item.kind === "speak") {
      if (hasVoice) {
        done = true;
        note = "You spoke with the tutor.";
      }
    } else if (item.kind === "recap") {
      if (RECAP_HINTS_RE.test(allLower)) {
        done = true;
        note = "Session wrapped up.";
      } else if (userMsgs.length >= 6) {
        done = true;
        note = "Long session — counted as wrap-up.";
      }
    }

    if (done) {
      updates.push({ id: item.id, done, autoNote: note });
    }
  }

  return updates;
}
