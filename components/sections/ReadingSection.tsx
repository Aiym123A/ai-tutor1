"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowLeft, AlertCircle, Check } from "lucide-react";
import { clsx } from "clsx";
import type { Cefr } from "@/types";
import { readingBank } from "@/data/reading-bank";
import {
  scoreReading,
  DIFFICULTY_BY_CEFR,
  type ReadingAnswer,
  type ReadingPassage,
  type ReadingResult,
} from "@/lib/level-test-flow";
import { useI18n } from "@/lib/i18n";

interface Props {
  seed?: Cefr;
  onComplete: (result: ReadingResult) => void;
}

const COUNT = 4;

function pickNear(seed: Cefr, n: number): ReadingPassage[] {
  const target = DIFFICULTY_BY_CEFR[seed];
  return [...readingBank]
    .sort(
      (a, b) =>
        Math.abs(DIFFICULTY_BY_CEFR[a.cefr] - target) -
        Math.abs(DIFFICULTY_BY_CEFR[b.cefr] - target),
    )
    .slice(0, n)
    .sort((a, b) => DIFFICULTY_BY_CEFR[a.cefr] - DIFFICULTY_BY_CEFR[b.cefr]);
}

export function ReadingSection({ seed = "B1", onComplete }: Props) {
  const { t } = useI18n();
  const items = useMemo(() => pickNear(seed, COUNT), [seed]);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<ReadingAnswer[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const item = items[idx];
  if (!item) return null;

  const goNext = () => {
    if (!selected) {
      setError(t.testPickFirst);
      return;
    }
    const correct = selected === item.correctOptionId;
    const next = [...answers, { cefr: item.cefr, correct }];
    setSelected(null);
    setError(null);
    if (idx + 1 >= items.length) {
      onComplete(scoreReading(next));
      return;
    }
    setAnswers(next);
    setIdx(idx + 1);
  };

  const goBack = () => {
    if (idx === 0) return;
    setAnswers(answers.slice(0, -1));
    setIdx(idx - 1);
    setSelected(null);
    setError(null);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-3">
        <span className="eyebrow text-[color:var(--color-violet-600)]">
          {t.testTitle} · Reading
        </span>
        <span className="text-xs font-bold text-[color:var(--color-ink-muted)] uppercase tracking-wider">
          {t.testProgress(idx + 1, items.length)}
        </span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={item.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.3 }}
          className="surface-card shadow-[var(--shadow-card)] p-6 md:p-8"
        >
          <div className="rounded-xl border border-[color:var(--color-line)] bg-[color:var(--color-paper)]/60 px-4 py-3.5 mb-4">
            <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[color:var(--color-ink-muted)] mb-1.5">
              {t.testReadingLabel}
            </div>
            <p className="text-base md:text-lg text-[color:var(--color-ink)] leading-relaxed">
              {item.passage}
            </p>
          </div>

          <h2
            className="text-lg md:text-xl font-bold tracking-tight"
            style={{ fontFamily: "var(--font-space-grotesk), system-ui, sans-serif" }}
          >
            {item.question}
          </h2>

          <div className="mt-5 grid gap-2.5">
            {item.options.map((opt) => {
              const isSelected = selected === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setError(null);
                    setSelected(opt.id);
                  }}
                  className={clsx(
                    "flex items-center gap-3 text-left rounded-2xl px-4 py-3.5 border-2 transition-all duration-200",
                    isSelected
                      ? "bg-gradient-to-br from-[color:var(--color-violet-500)] to-[color:var(--color-violet-600)] text-white border-[color:var(--color-violet-600)]"
                      : "bg-white border-[color:var(--color-line)] text-[color:var(--color-ink)] hover:border-[color:var(--color-violet-300)] hover:bg-[color:var(--color-violet-50)]/70",
                  )}
                >
                  <span
                    className={clsx(
                      "flex-shrink-0 w-8 h-8 rounded-xl border-2 flex items-center justify-center text-xs font-bold",
                      isSelected
                        ? "bg-white text-[color:var(--color-violet-600)] border-white"
                        : "border-[color:var(--color-line-strong)] text-[color:var(--color-ink-muted)] bg-white",
                    )}
                  >
                    {isSelected ? <Check className="w-4 h-4" strokeWidth={3} /> : opt.id.toUpperCase()}
                  </span>
                  <span className="font-medium flex-1">{opt.text}</span>
                </button>
              );
            })}
          </div>

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="flex items-center gap-2 mt-4 text-sm text-[color:var(--color-rose-600)]"
              >
                <AlertCircle className="w-4 h-4" />
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-6 flex items-center justify-between">
            {idx > 0 ? (
              <button
                type="button"
                onClick={goBack}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-[var(--radius-button)] font-semibold text-[color:var(--color-ink-soft)] hover:text-[color:var(--color-ink)] hover:bg-[color:var(--color-paper)] transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                {t.testPrevious}
              </button>
            ) : (
              <span />
            )}
            <button
              type="button"
              onClick={goNext}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-[var(--radius-button)] text-white font-semibold shadow-[var(--shadow-soft)]"
              style={{
                background:
                  "linear-gradient(135deg, var(--color-violet-500) 0%, var(--color-violet-600) 100%)",
              }}
            >
              {t.testNextQuestion}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
