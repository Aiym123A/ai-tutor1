"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowLeft, AlertCircle, Check } from "lucide-react";
import { clsx } from "clsx";
import type { Cefr } from "@/types";
import { grammarBank } from "@/data/grammar-bank";
import {
  initEngine,
  selectNext,
  recordAnswer,
  computeResult,
  stepBack,
  lastAnsweredId,
  MAX_QUESTIONS,
  type GrammarEngineState,
} from "@/lib/grammar-adaptive";
import type { GrammarQuestion, GrammarResult } from "@/lib/level-test-flow";
import { useI18n } from "@/lib/i18n";

interface Props {
  /** Starting level estimate (from writing baseline if available, else B1). */
  seed?: Cefr;
  /** Called once when the adaptive engine decides the section is done. */
  onComplete: (result: GrammarResult) => void;
}

/** Soft cap used only to render the progress bar (engine length is adaptive). */
const PROGRESS_TARGET = MAX_QUESTIONS;

export function GrammarSection({ seed = "B1", onComplete }: Props) {
  const { t } = useI18n();
  const [state, setState] = useState<GrammarEngineState>(() => initEngine(seed));
  const [current, setCurrent] = useState<GrammarQuestion | null>(() =>
    selectNext(grammarBank, initEngine(seed)),
  );
  const [selected, setSelected] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const asked = state.answers.length;
  const progress = useMemo(
    () => Math.min(100, Math.round((asked / PROGRESS_TARGET) * 100)),
    [asked],
  );

  if (!current) {
    // Nothing to show — should not normally render (we finish in goNext).
    return null;
  }

  const goNext = () => {
    if (!selected) {
      setError(t.testPickFirst);
      return;
    }
    const correct = selected === current.correctOptionId;
    const next = recordAnswer(state, current, correct);
    const following = selectNext(grammarBank, next);
    setState(next);
    setSelected(null);
    setError(null);
    if (!following) {
      onComplete(computeResult(next));
      return;
    }
    setCurrent(following);
  };

  const goBack = () => {
    if (state.answers.length === 0) return;
    const prevId = lastAnsweredId(state);
    const back = stepBack(state);
    setState(back);
    setCurrent(
      grammarBank.find((q) => q.id === prevId) ?? selectNext(grammarBank, back),
    );
    setSelected(null);
    setError(null);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-2">
        <span className="eyebrow text-[color:var(--color-violet-600)]">
          {t.testTitle} · Grammar
        </span>
        <span className="text-xs font-bold text-[color:var(--color-ink-muted)] uppercase tracking-wider">
          {t.testProgress(asked + 1, PROGRESS_TARGET)}
        </span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-[color:var(--color-line)] overflow-hidden mb-5">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-[color:var(--color-violet-500)] to-[color:var(--color-cyan-500)]"
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.4 }}
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.3 }}
          className="surface-card shadow-[var(--shadow-card)] p-6 md:p-8"
        >
          <div className="flex items-center gap-2 mb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[color:var(--color-violet-50)] text-[color:var(--color-violet-700)] border border-[color:var(--color-violet-100)]">
              · {current.cefr}
            </span>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[color:var(--color-ink-muted)]">
              Grammar
            </span>
          </div>

          <h2
            className="text-xl md:text-2xl font-bold tracking-tight leading-tight"
            style={{ fontFamily: "var(--font-space-grotesk), system-ui, sans-serif" }}
          >
            {current.prompt}
          </h2>

          {current.helper && (
            <p className="mt-3 text-lg text-[color:var(--color-ink-soft)]">
              {current.helper}
            </p>
          )}

          <div className="mt-6 grid gap-2.5">
            {current.options.map((opt) => {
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
                    "flex items-center gap-3 text-left rounded-2xl px-4 py-3.5 border-2 transition-colors duration-150",
                    isSelected
                      ? "bg-gradient-to-br from-[color:var(--color-violet-500)] to-[color:var(--color-violet-600)] text-white border-[color:var(--color-violet-600)] shadow-[var(--shadow-soft)]"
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
                    {isSelected ? (
                      <Check className="w-4 h-4" strokeWidth={3} />
                    ) : (
                      opt.id.toUpperCase()
                    )}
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
            {state.answers.length > 0 ? (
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
