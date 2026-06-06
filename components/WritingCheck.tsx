"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  PenLine,
  SkipForward,
  Sparkles,
} from "lucide-react";
import { clsx } from "clsx";
import { useSession } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { getTier } from "@/lib/tier";
import { StageHint } from "@/components/StageHint";
import type {
  AssessWritingResponse,
  Cefr,
  WritingAssessment,
} from "@/types";

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

// Returns true if the sample looks like English (mostly Latin letters).
// Tolerates the occasional foreign name or quoted word — only blocks when a
// meaningful share of letters is non-Latin (Cyrillic, Kazakh-specific, etc).
function isLikelyEnglish(text: string): boolean {
  const latin = (text.match(/[A-Za-z]/g) || []).length;
  const nonLatin = (text.match(/[Ѐ-ӿԀ-ԯ]/g) || []).length;
  const totalLetters = latin + nonLatin;
  if (totalLetters < 4) return true; // too short to judge, let downstream handle
  // Block when more than 15% of letter characters are non-Latin.
  return nonLatin / totalLetters < 0.15;
}

// Aligned with the prompt's word target — beginner asks for 2-3 sentences,
// intermediate asks 40-60 words, advanced asks 80-120 words. The previous
// minimums let users submit half of what was asked.
const MIN_WORDS_BY_TIER = {
  beginner: 15,
  intermediate: 35,
  advanced: 70,
} as const;

export function WritingCheck() {
  const result = useSession((s) => s.testResult);
  const setStage = useSession((s) => s.setStage);
  const setWritingBaseline = useSession((s) => s.setWritingBaseline);
  const appendUserMistake = useSession((s) => s.appendUserMistake);
  const setLevel = useSession((s) => s.setLevel);
  const setTestResult = useSession((s) => s.setTestResult);
  const lang = useSession((s) => s.lang);
  const recordActivity = useSession((s) => s.recordActivity);
  const { t } = useI18n();

  const tentativeLevel: Cefr = result?.level ?? "B1";
  const tier = getTier(tentativeLevel);
  const minWords = MIN_WORDS_BY_TIER[tier];

  const promptText = useMemo(() => {
    if (tier === "beginner") return t.writingPromptBeginner;
    if (tier === "intermediate") return t.writingPromptIntermediate;
    return t.writingPromptAdvanced;
  }, [tier, t]);

  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [assessment, setAssessment] = useState<WritingAssessment | null>(null);
  const [mode, setMode] = useState<"live" | "mock" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const wordCount = countWords(text);

  const handleSubmit = async () => {
    if (wordCount < minWords) {
      setError(t.writingTooShort(minWords));
      return;
    }
    if (!isLikelyEnglish(text)) {
      setError(t.writingEnglishOnly);
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/assess-writing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sample: text.trim(),
          tentativeLevel,
          promptShown: promptText,
          uiLang: lang,
        }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as {
          error?: string;
        };
        setError(body.error ?? t.writingErrorGeneric);
        return;
      }
      const data = (await res.json()) as AssessWritingResponse;
      setAssessment(data.assessment);
      setMode(data.mode);
    } catch (e) {
      console.error(e);
      setError(t.writingErrorGeneric);
    } finally {
      setSubmitting(false);
    }
  };

  const handleContinue = () => {
    if (!assessment) return;
    setWritingBaseline({
      sample: text.trim(),
      prompt: promptText,
      assessment,
    });
    for (const m of assessment.mistakes.slice(0, 3)) {
      appendUserMistake(m);
    }
    if (assessment.recalibratedLevel !== tentativeLevel && result) {
      setLevel(assessment.recalibratedLevel);
      setTestResult({
        ...result,
        level: assessment.recalibratedLevel,
      });
    }
    recordActivity(2);
    setStage("result");
  };

  const handleSkip = () => {
    setWritingBaseline(null);
    setStage("result");
  };

  return (
    <div className="max-w-2xl mx-auto pb-12">
      <StageHint stage="writing" />
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="surface-card shadow-[var(--shadow-card)] p-6 md:p-8 relative overflow-hidden"
      >
        <div className="absolute -top-16 -right-12 w-56 h-56 bg-gradient-to-br from-[color:var(--color-cyan-100)]/60 to-transparent rounded-full blur-2xl pointer-events-none" />
        <div className="relative">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[color:var(--color-cyan-100)] text-[color:var(--color-cyan-600)] border border-[color:var(--color-cyan-200)]">
              <PenLine className="w-3 h-3" strokeWidth={2.6} />
              {t.writingBadge}
            </span>
            <span className="inline-flex items-center text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full bg-white border border-[color:var(--color-line)] text-[color:var(--color-ink-soft)]">
              {tentativeLevel}
            </span>
          </div>

          <h1
            className="mt-4 text-2xl md:text-3xl font-bold tracking-tight leading-tight"
            style={{
              fontFamily:
                "var(--font-space-grotesk), system-ui, sans-serif",
            }}
          >
            {t.writingTitle}
          </h1>

          <p className="mt-3 text-sm md:text-base text-[color:var(--color-ink-soft)] leading-relaxed">
            {t.writingSubtitle}
          </p>

          <div className="mt-5 rounded-2xl border border-[color:var(--color-violet-100)] bg-gradient-to-br from-[color:var(--color-violet-50)] to-white px-4 py-4">
            <div className="text-[10px] uppercase tracking-[0.2em] font-bold text-[color:var(--color-violet-600)]">
              Prompt
            </div>
            <p className="mt-1.5 text-base font-medium text-[color:var(--color-ink)] leading-snug">
              {promptText}
            </p>
            <p className="mt-2 text-xs text-[color:var(--color-ink-muted)]">
              {t.writingMinHelper(minWords)}
            </p>
          </div>

          <div className="mt-5">
            <textarea
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                if (error) setError(null);
              }}
              disabled={submitting || assessment !== null}
              rows={8}
              placeholder={t.writingPlaceholder}
              className={clsx(
                "w-full resize-none rounded-2xl border-2 px-4 py-3 text-base leading-relaxed font-medium transition-colors outline-none",
                "bg-white",
                error
                  ? "border-rose-300 focus:border-rose-400"
                  : "border-[color:var(--color-line)] focus:border-[color:var(--color-violet-400)]",
                (submitting || assessment !== null) && "opacity-70 cursor-not-allowed",
              )}
            />
            <div className="mt-2 flex items-center justify-between text-xs">
              <span
                className={clsx(
                  "font-semibold",
                  wordCount >= minWords
                    ? "text-emerald-600"
                    : "text-[color:var(--color-ink-muted)]",
                )}
              >
                {t.writingWordsLabel(wordCount)}
              </span>
              <span className="text-[color:var(--color-ink-muted)]">
                min {minWords}
              </span>
            </div>
          </div>

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -4, height: 0 }}
                animate={{ opacity: 1, y: 0, height: "auto" }}
                exit={{ opacity: 0, y: -4, height: 0 }}
                className="mt-3 flex items-start gap-2 text-sm text-[color:var(--color-rose-500)] bg-rose-50 border border-rose-100 rounded-xl px-3 py-2.5 overflow-hidden"
              >
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>{error}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {!assessment && (
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <motion.button
                whileHover={{ y: -1 }}
                type="button"
                onClick={handleSubmit}
                disabled={submitting || wordCount === 0}
                className={clsx(
                  "inline-flex items-center gap-2 px-5 py-3 rounded-[var(--radius-button)] text-white font-semibold shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-pop)] transition-shadow",
                  (submitting || wordCount === 0) && "opacity-60 cursor-not-allowed",
                )}
                style={{
                  background:
                    "linear-gradient(135deg, var(--color-violet-500) 0%, var(--color-violet-600) 60%, var(--color-cyan-500) 140%)",
                }}
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {t.writingSubmitting}
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    {t.writingSubmit}
                  </>
                )}
              </motion.button>
              <button
                type="button"
                onClick={handleSkip}
                disabled={submitting}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[color:var(--color-ink-soft)] hover:text-[color:var(--color-violet-600)] transition-colors disabled:opacity-50"
              >
                <SkipForward className="w-4 h-4" />
                {t.writingSkip}
              </button>
            </div>
          )}
        </div>
      </motion.div>

      <AnimatePresence>
        {assessment && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mt-6 surface-card shadow-[var(--shadow-card)] p-6 md:p-8 relative overflow-hidden"
          >
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h2
                className="text-xl md:text-2xl font-bold tracking-tight"
                style={{
                  fontFamily:
                    "var(--font-space-grotesk), system-ui, sans-serif",
                }}
              >
                {t.writingScoresTitle}
              </h2>
              {mode && (
                <span
                  className={clsx(
                    "inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.16em] font-bold px-2 py-1 rounded-full border",
                    mode === "live"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                      : "bg-amber-50 text-amber-700 border-amber-100",
                  )}
                >
                  <CheckCircle2 className="w-3 h-3" strokeWidth={2.6} />
                  {mode === "live"
                    ? t.writingModeBadgeLive
                    : t.writingModeBadgeMock}
                </span>
              )}
            </div>

            <div className="mt-5 grid sm:grid-cols-3 gap-3">
              <ScoreMeter
                label={t.writingScoreGrammar}
                value={assessment.grammarScore}
              />
              <ScoreMeter
                label={t.writingScoreVocab}
                value={assessment.vocabScore}
              />
              <ScoreMeter
                label={t.writingScoreCoherence}
                value={assessment.coherenceScore}
              />
            </div>

            {assessment.recalibratedLevel !== tentativeLevel && (
              <div className="mt-5 rounded-xl border border-[color:var(--color-violet-200)] bg-[color:var(--color-violet-50)] px-4 py-3 text-sm text-[color:var(--color-violet-700)] font-semibold">
                {t.resultLevelAdjustedNote(
                  tentativeLevel,
                  assessment.recalibratedLevel,
                )}
              </div>
            )}

            <div className="mt-5 grid sm:grid-cols-2 gap-4">
              <FeedbackList
                title={t.writingMistakesTitle}
                items={assessment.mistakes}
                tone="amber"
              />
              <FeedbackList
                title={t.writingStrengthsTitle}
                items={assessment.strengths}
                tone="emerald"
              />
            </div>

            <div className="mt-5 rounded-xl border border-[color:var(--color-line)] bg-white px-4 py-3">
              <div className="text-[10px] uppercase tracking-[0.18em] font-bold text-[color:var(--color-ink-muted)]">
                {t.writingFeedbackTitle}
              </div>
              <p className="mt-1.5 text-sm md:text-base text-[color:var(--color-ink)] leading-relaxed">
                {assessment.feedback}
              </p>
            </div>

            <motion.button
              whileHover={{ y: -1 }}
              type="button"
              onClick={handleContinue}
              className="mt-6 inline-flex items-center gap-2 px-5 py-3 rounded-[var(--radius-button)] text-white font-semibold shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-pop)] transition-shadow"
              style={{
                background:
                  "linear-gradient(135deg, var(--color-violet-500) 0%, var(--color-violet-600) 100%)",
              }}
            >
              {t.writingContinue}
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ScoreMeter({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-white rounded-xl border border-[color:var(--color-line)] px-4 py-3">
      <div className="flex items-center justify-between text-xs text-[color:var(--color-ink-muted)] font-semibold">
        <span className="uppercase tracking-[0.16em]">{label}</span>
        <span className="text-[color:var(--color-ink)] font-bold">{value}%</span>
      </div>
      <div className="mt-2 h-2 rounded-full bg-[color:var(--color-line)] overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="h-full rounded-full"
          style={{
            backgroundImage:
              "linear-gradient(90deg, var(--color-cyan-400), var(--color-violet-500))",
          }}
        />
      </div>
    </div>
  );
}

function FeedbackList({
  title,
  items,
  tone,
}: {
  title: string;
  items: string[];
  tone: "amber" | "emerald";
}) {
  const ring =
    tone === "amber"
      ? "border-amber-200 bg-amber-50"
      : "border-emerald-200 bg-emerald-50";
  const ink = tone === "amber" ? "text-amber-700" : "text-emerald-700";
  return (
    <div className={clsx("rounded-xl border px-4 py-3", ring)}>
      <div
        className={clsx(
          "text-[10px] uppercase tracking-[0.18em] font-bold",
          ink,
        )}
      >
        {title}
      </div>
      <ul className="mt-1.5 space-y-1">
        {items.map((item, i) => (
          <li
            key={i}
            className="text-sm text-[color:var(--color-ink)] leading-snug flex items-start gap-1.5"
          >
            <span
              className={clsx(
                "mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0",
                tone === "amber" ? "bg-amber-500" : "bg-emerald-500",
              )}
            />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
