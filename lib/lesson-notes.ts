import type {
  BankedWord,
  Cefr,
  PlanItem,
  SourceCitation,
} from "@/types";
import { sourceMaterial } from "@/data/source-material";

export interface HomeworkItem {
  id: string;
  prompt: string;
}

export interface LessonNote {
  topics: string[];
  newWordsToday: BankedWord[];
  watchOuts: string[];
  homework: HomeworkItem[];
  materials: SourceCitation;
  hasContent: boolean;
}

/** Start of the local day, in ms since epoch. */
function todayStartMs(): number {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/**
 * Pull "what happened today" out of session state. The shape mirrors what a
 * teacher would write in their notebook at the end of a real lesson: topic,
 * new words, things to revisit, homework for next time, and a pointer to
 * read more in the textbook.
 */
export function buildLessonNote(args: {
  level: Cefr;
  todayPlan: PlanItem[];
  bankedVocab: BankedWord[];
  discussedTopics: string[];
  userMistakes: string[];
}): LessonNote {
  const { level, todayPlan, bankedVocab, discussedTopics, userMistakes } = args;
  const since = todayStartMs();
  const block = sourceMaterial.byLevel[level];

  const topics = collectTopics(todayPlan, discussedTopics);
  const newWordsToday = bankedVocab.filter((w) => w.addedAt >= since).slice(-8);
  const watchOuts = userMistakes.slice(-3);
  const homework = buildHomework({
    grammarPoint: block.grammar[0],
    vocabFromToday: newWordsToday.map((w) => w.word),
    lastMistake: watchOuts[watchOuts.length - 1],
  });

  const hasContent =
    topics.length > 0 ||
    newWordsToday.length > 0 ||
    watchOuts.length > 0;

  return {
    topics,
    newWordsToday,
    watchOuts,
    homework,
    materials: block.source,
    hasContent,
  };
}

/**
 * Topic line: prefer the explicit "topic" item from today's plan (it has the
 * real grammar/vocab focus), then layer in whatever else came up in chat.
 */
function collectTopics(plan: PlanItem[], discussed: string[]): string[] {
  const result: string[] = [];
  const topicItem = plan.find((p) => p.kind === "topic");
  if (topicItem) {
    const quote = topicItem.body.match(/"([^"]+)"/);
    if (quote) result.push(quote[1]);
    else result.push(topicItem.title);
  }
  for (const t of discussed.slice(-4)) {
    if (!result.some((r) => r.toLowerCase() === t.toLowerCase())) {
      result.push(t);
    }
  }
  return result.slice(0, 5);
}

/**
 * Three small exercises a learner can do offline before next session.
 * We only emit an exercise when we have the material to back it.
 */
function buildHomework(args: {
  grammarPoint: string;
  vocabFromToday: string[];
  lastMistake?: string;
}): HomeworkItem[] {
  const out: HomeworkItem[] = [];
  if (args.grammarPoint) {
    out.push({
      id: "hw-grammar",
      prompt: `Write 3 sentences using "${args.grammarPoint}" — mix in your own interests.`,
    });
  }
  if (args.vocabFromToday.length >= 3) {
    const slice = args.vocabFromToday.slice(0, 5).join(", ");
    out.push({
      id: "hw-vocab",
      prompt: `Use these new words in one short paragraph: ${slice}.`,
    });
  }
  if (args.lastMistake) {
    out.push({
      id: "hw-fix",
      prompt: `Rewrite this correctly: "${args.lastMistake}".`,
    });
  }
  return out.slice(0, 3);
}

/**
 * Plain-text dump of the lesson note. Used by the "Copy notes" button so the
 * learner can paste it into their own journal / chat / wherever.
 */
export function formatLessonNoteAsText(
  note: LessonNote,
  labels: {
    header: string;
    topics: string;
    words: string;
    watch: string;
    homework: string;
    materials: string;
  },
): string {
  const lines: string[] = [];
  const today = new Date().toISOString().slice(0, 10);
  lines.push(`${labels.header} — ${today}`);
  lines.push("");

  if (note.topics.length) {
    lines.push(`${labels.topics}:`);
    for (const t of note.topics) lines.push(`  · ${t}`);
    lines.push("");
  }
  if (note.newWordsToday.length) {
    lines.push(`${labels.words}:`);
    for (const w of note.newWordsToday) {
      lines.push(w.hint ? `  · ${w.word} — ${w.hint}` : `  · ${w.word}`);
    }
    lines.push("");
  }
  if (note.watchOuts.length) {
    lines.push(`${labels.watch}:`);
    for (const m of note.watchOuts) lines.push(`  · ${m}`);
    lines.push("");
  }
  if (note.homework.length) {
    lines.push(`${labels.homework}:`);
    for (const h of note.homework) lines.push(`  · ${h.prompt}`);
    lines.push("");
  }
  lines.push(
    `${labels.materials}: ${note.materials.book} — ${note.materials.units} (${note.materials.author})`,
  );
  return lines.join("\n");
}
