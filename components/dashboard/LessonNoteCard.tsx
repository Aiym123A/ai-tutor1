"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { NotebookPen, Copy, Check, BookOpen, Sparkles, AlertTriangle, Pencil } from "lucide-react";
import { useSession } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { buildLessonNote, formatLessonNoteAsText } from "@/lib/lesson-notes";

interface Props {
  onAsk: (text: string) => void;
}

export function LessonNoteCard({ onAsk }: Props) {
  const level = useSession((s) => s.level);
  const todayPlan = useSession((s) => s.todayPlan);
  const bankedVocab = useSession((s) => s.bankedVocab);
  const discussedTopics = useSession((s) => s.discussedTopics);
  const userMistakes = useSession((s) => s.userMistakes);
  const { t } = useI18n();

  const note = useMemo(
    () =>
      buildLessonNote({
        level: level ?? "B1",
        todayPlan,
        bankedVocab,
        discussedTopics,
        userMistakes,
      }),
    [level, todayPlan, bankedVocab, discussedTopics, userMistakes],
  );

  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const text = formatLessonNoteAsText(note, {
      header: t.noteTitle,
      topics: t.noteTopicsLabel,
      words: t.noteWordsLabel,
      watch: t.noteMistakesLabel,
      homework: t.noteHomeworkLabel,
      materials: t.noteMaterialsLabel,
    });
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked — silently noop */
    }
  };

  return (
    <div className="surface-card shadow-[var(--shadow-soft)] p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-[color:var(--color-violet-50)] border border-[color:var(--color-violet-100)] flex items-center justify-center text-[color:var(--color-violet-600)]">
            <NotebookPen className="w-3.5 h-3.5" strokeWidth={2.4} />
          </span>
          <div className="eyebrow text-[color:var(--color-ink-muted)]">
            {t.noteTitle}
          </div>
        </div>
        {note.hasContent && (
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[color:var(--color-ink-soft)] hover:text-[color:var(--color-violet-600)] transition-colors"
            aria-label={t.noteCopy}
          >
            {copied ? (
              <>
                <Check className="w-3 h-3" strokeWidth={3} />
                {t.noteCopied}
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" strokeWidth={2.4} />
                {t.noteCopy}
              </>
            )}
          </button>
        )}
      </div>

      {!note.hasContent ? (
        <p className="mt-3 text-xs text-[color:var(--color-ink-muted)] italic leading-relaxed">
          {t.noteEmpty}
        </p>
      ) : (
        <div className="mt-3 space-y-3">
          {note.topics.length > 0 && (
            <NoteSection
              label={t.noteTopicsLabel}
              Icon={Pencil}
              accent="violet"
            >
              <div className="flex flex-wrap gap-1.5">
                {note.topics.map((tp) => (
                  <span
                    key={tp}
                    className="inline-flex items-center text-[11px] font-semibold text-[color:var(--color-violet-700)] bg-[color:var(--color-violet-50)] border border-[color:var(--color-violet-100)] px-2 py-0.5 rounded-full"
                  >
                    {tp}
                  </span>
                ))}
              </div>
            </NoteSection>
          )}

          {note.newWordsToday.length > 0 && (
            <NoteSection
              label={t.noteWordsLabel}
              Icon={Sparkles}
              accent="emerald"
              count={note.newWordsToday.length}
            >
              <ul className="text-[11px] text-[color:var(--color-ink)] leading-snug space-y-0.5">
                {note.newWordsToday.map((w) => (
                  <li key={w.word} className="truncate">
                    <span className="font-semibold">{w.word}</span>
                    {w.hint && (
                      <span className="text-[color:var(--color-ink-muted)]">
                        {" — "}
                        {w.hint}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </NoteSection>
          )}

          {note.watchOuts.length > 0 && (
            <NoteSection
              label={t.noteMistakesLabel}
              Icon={AlertTriangle}
              accent="amber"
              count={note.watchOuts.length}
            >
              <ul className="text-[11px] text-[color:var(--color-ink-soft)] leading-snug space-y-0.5 italic">
                {note.watchOuts.map((m, i) => (
                  <li key={`${m}-${i}`} className="truncate">
                    &ldquo;{m}&rdquo;
                  </li>
                ))}
              </ul>
            </NoteSection>
          )}

          {note.homework.length > 0 && (
            <NoteSection
              label={t.noteHomeworkLabel}
              Icon={NotebookPen}
              accent="violet"
              count={note.homework.length}
            >
              <ul className="space-y-1.5">
                {note.homework.map((hw) => (
                  <li
                    key={hw.id}
                    className="rounded-lg border border-[color:var(--color-line)] bg-white p-2"
                  >
                    <p className="text-[11px] text-[color:var(--color-ink)] leading-snug">
                      {hw.prompt}
                    </p>
                    <button
                      type="button"
                      onClick={() => onAsk(hw.prompt)}
                      className="mt-1 inline-flex items-center text-[10px] font-bold uppercase tracking-wider text-[color:var(--color-violet-600)] hover:text-[color:var(--color-violet-700)]"
                    >
                      {t.noteHomeworkDoNow}
                    </button>
                  </li>
                ))}
              </ul>
            </NoteSection>
          )}

          <NoteSection
            label={t.noteMaterialsLabel}
            Icon={BookOpen}
            accent="cyan"
          >
            <motion.div className="rounded-lg border border-[color:var(--color-line)] bg-white p-2">
              <p className="text-[11px] font-semibold text-[color:var(--color-ink)] leading-snug">
                {note.materials.book}
              </p>
              <p className="text-[10px] text-[color:var(--color-ink-muted)] leading-snug mt-0.5">
                {note.materials.units}
              </p>
            </motion.div>
          </NoteSection>
        </div>
      )}
    </div>
  );
}

const ACCENT_STYLE: Record<
  "violet" | "emerald" | "amber" | "cyan",
  { text: string; bg: string; border: string }
> = {
  violet: {
    text: "text-[color:var(--color-violet-600)]",
    bg: "bg-[color:var(--color-violet-50)]",
    border: "border-[color:var(--color-violet-100)]",
  },
  emerald: {
    text: "text-emerald-600",
    bg: "bg-emerald-50",
    border: "border-emerald-100",
  },
  amber: {
    text: "text-amber-600",
    bg: "bg-amber-50",
    border: "border-amber-100",
  },
  cyan: {
    text: "text-[color:var(--color-cyan-600)]",
    bg: "bg-[color:var(--color-cyan-50)]",
    border: "border-[color:var(--color-cyan-100)]",
  },
};

function NoteSection({
  label,
  Icon,
  accent,
  count,
  children,
}: {
  label: string;
  Icon: typeof Sparkles;
  accent: "violet" | "emerald" | "amber" | "cyan";
  count?: number;
  children: React.ReactNode;
}) {
  const a = ACCENT_STYLE[accent];
  return (
    <div>
      <div className="flex items-center gap-1.5 mb-1.5">
        <span
          className={`inline-flex items-center justify-center w-4 h-4 rounded ${a.bg} ${a.text} border ${a.border}`}
        >
          <Icon className="w-2.5 h-2.5" strokeWidth={2.6} />
        </span>
        <span className={`text-[9px] font-bold uppercase tracking-[0.18em] ${a.text}`}>
          {label}
        </span>
        {typeof count === "number" && (
          <span className="text-[9px] font-bold text-[color:var(--color-ink-muted)] tabular-nums">
            · {count}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}
