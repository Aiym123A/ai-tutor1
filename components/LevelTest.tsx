"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  Check,
  Headphones,
  Play,
  Pause,
  Volume2,
} from "lucide-react";
import { clsx } from "clsx";
import { TEST_TOTAL_QUESTIONS } from "@/data/level-test";
import {
  buildTestResult,
  initialTestState,
  nextQuestion,
  recordAnswer,
  stepBack,
  type AdaptiveTestState,
} from "@/lib/scoring";
import {
  cancelSpeech,
  isElevenLabsAvailable,
  isSpeechSynthesisSupported,
  speak,
  speakWithElevenLabs,
} from "@/lib/voice";
import { useSession } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { StageHint } from "@/components/StageHint";
import type { TestQuestion } from "@/types";

export function LevelTest() {
  const setStage = useSession((s) => s.setStage);
  const setTestResult = useSession((s) => s.setTestResult);
  const setTestAnswers = useSession((s) => s.setTestAnswers);
  const recordActivity = useSession((s) => s.recordActivity);
  const { t } = useI18n();

  const [ctx, setCtx] = useState<{
    state: AdaptiveTestState;
    current: TestQuestion | null;
  }>(() => {
    const s = initialTestState();
    return { state: s, current: nextQuestion(s) };
  });
  const state = ctx.state;
  const current = ctx.current;
  const [selected, setSelected] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const ttsSupported = useMemo(() => isSpeechSynthesisSupported(), []);
  const [elevenLabsReady, setElevenLabsReady] = useState(false);
  const finishedRef = useRef(false);

  useEffect(() => {
    void isElevenLabsAvailable().then(setElevenLabsReady);
  }, []);

  useEffect(() => {
    cancelSpeech({ fade: true });
    if (!current?.spoken) return;
    if (!ttsSupported && !elevenLabsReady) return;
    const spokenText = current.spoken;
    const timer = setTimeout(async () => {
      if (elevenLabsReady) {
        const ok = await speakWithElevenLabs(spokenText, {
          onEnd: () => setPlaying(false),
        });
        if (ok) {
          setPlaying(true);
          return;
        }
      }
      if (ttsSupported) {
        speak(spokenText, { lang: "en-US", rate: 0.95 });
        setPlaying(true);
      }
    }, 350);
    return () => {
      clearTimeout(timer);
      cancelSpeech({ fade: true });
    };
  }, [current, ttsSupported, elevenLabsReady]);

  useEffect(() => {
    if (!ttsSupported) return;
    const synth = window.speechSynthesis;
    const handler = () => setPlaying(false);
    const checker = setInterval(() => {
      if (!synth.speaking) handler();
    }, 250);
    return () => clearInterval(checker);
  }, [ttsSupported]);

  useEffect(() => () => cancelSpeech(), []);

  const playSpoken = async () => {
    if (!current?.spoken) return;
    cancelSpeech({ fade: true });
    if (elevenLabsReady) {
      const ok = await speakWithElevenLabs(current.spoken, {
        onEnd: () => setPlaying(false),
      });
      if (ok) {
        setPlaying(true);
        return;
      }
    }
    if (ttsSupported) {
      speak(current.spoken, { lang: "en-US", rate: 0.95 });
      setPlaying(true);
    }
  };

  const stopSpoken = () => {
    cancelSpeech({ fade: true });
    setPlaying(false);
  };

  const onSelect = (optId: string) => {
    setError(null);
    setSelected(optId);
  };

  const goNext = () => {
    if (!current) return;
    const isOpen = current.format === "open";
    const response = (selected ?? "").trim();
    if (!response) {
      setError(isOpen ? t.testTypeAnswerFirst : t.testPickFirst);
      return;
    }
    const next = recordAnswer(state, current, response);
    setSelected(null);
    setError(null);

    if (next.answers.length >= TEST_TOTAL_QUESTIONS) {
      if (finishedRef.current) return;
      finishedRef.current = true;
      const result = buildTestResult(next);
      setTestResult(result);
      setTestAnswers(next.answers);
      recordActivity(2);
      cancelSpeech({ fade: true });
      setCtx({ state: next, current: null });
      setStage("writing");
      return;
    }

    cancelSpeech({ fade: true });
    setPlaying(false);
    setCtx({ state: next, current: nextQuestion(next) });
  };

  const goBack = () => {
    cancelSpeech({ fade: true });
    setPlaying(false);
    if (state.answers.length === 0) {
      setStage("start");
      return;
    }
    const trimmed = stepBack(state);
    setCtx({ state: trimmed, current: nextQuestion(trimmed) });
    setSelected(null);
    setError(null);
  };

  if (!current) {
    return (
      <div className="max-w-md mx-auto text-center text-[color:var(--color-ink-muted)] py-12">
        {t.testPreparingTest}
      </div>
    );
  }

  const total = TEST_TOTAL_QUESTIONS;
  const index = state.answers.length;
  const progressPct = ((index + 1) / total) * 100;
  const isLastForUI = index === total - 1;
  const isListening = current.skill === "listening";
  const isOpen = current.format === "open";

  return (
    <div className="max-w-2xl mx-auto pb-24 md:pb-0">
      <StageHint stage="test" />
      <div className="mb-6">
        <div className="flex items-center justify-between text-xs font-semibold text-[color:var(--color-ink-muted)] uppercase tracking-[0.18em]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[color:var(--color-violet-500)]" />
            {t.testTitle}
          </span>
          <span>{t.testProgress(index + 1, total)}</span>
        </div>
        <div className="mt-3 h-2 w-full rounded-full bg-[color:var(--color-line)] overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{
              backgroundImage:
                "linear-gradient(90deg, var(--color-violet-500), var(--color-cyan-400))",
            }}
            initial={false}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: 12, scale: 0.99 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.99 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="surface-card shadow-[var(--shadow-card)] p-6 md:p-8 relative overflow-hidden"
        >
          <div className="absolute -top-16 -right-12 w-48 h-48 bg-gradient-to-br from-[color:var(--color-violet-100)] to-transparent rounded-full blur-2xl pointer-events-none" />
          <div className="relative">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[color:var(--color-violet-600)] px-2.5 py-1 rounded-full bg-[color:var(--color-violet-50)] border border-[color:var(--color-violet-100)] uppercase tracking-wider">
                  <span className="w-1 h-1 rounded-full bg-[color:var(--color-violet-500)]" />
                  {current.level}
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full bg-white border border-[color:var(--color-line)] text-[color:var(--color-ink-soft)]">
                  {current.skill}
                </span>
              </div>
              <span className="text-[10px] uppercase tracking-[0.18em] font-bold text-[color:var(--color-ink-muted)]">
                {t.testQuestionOfTotal(index + 1, total)}
              </span>
            </div>

            <h2
              className="mt-4 text-xl md:text-[1.625rem] font-bold leading-snug tracking-tight"
              style={{ fontFamily: "var(--font-space-grotesk), system-ui, sans-serif" }}
            >
              {current.prompt}
            </h2>

            {isListening && current.spoken && (
              <div className="mt-4 rounded-xl border border-[color:var(--color-cyan-200)] bg-gradient-to-br from-[color:var(--color-cyan-100)]/40 to-white p-4">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-xl bg-white border border-[color:var(--color-cyan-200)] flex items-center justify-center text-[color:var(--color-cyan-600)] shadow-[var(--shadow-soft)]">
                    <Headphones className="w-4 h-4" strokeWidth={2.4} />
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[color:var(--color-cyan-600)]">
                      {t.testListening}
                    </div>
                    <div className="text-xs text-[color:var(--color-ink-soft)] mt-0.5">
                      {ttsSupported ? t.testListeningHelp : t.testListeningUnsupported}
                    </div>
                  </div>
                  {ttsSupported || elevenLabsReady ? (
                    <button
                      type="button"
                      onClick={playing ? stopSpoken : playSpoken}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[color:var(--color-cyan-500)] text-white font-semibold shadow-[var(--shadow-soft)] hover:bg-[color:var(--color-cyan-600)] transition-colors"
                    >
                      {playing ? (
                        <Pause className="w-4 h-4" strokeWidth={2.4} />
                      ) : (
                        <Play className="w-4 h-4" strokeWidth={2.4} />
                      )}
                      {playing ? t.testStop : t.testPlay}
                    </button>
                  ) : (
                    <Volume2 className="w-5 h-5 text-[color:var(--color-cyan-600)]" strokeWidth={2.2} />
                  )}
                </div>
                {!ttsSupported && !elevenLabsReady && (
                  <div className="mt-3 text-base font-medium text-[color:var(--color-ink)] bg-white border border-[color:var(--color-line)] rounded-lg px-3 py-2">
                    “{current.spoken}”
                  </div>
                )}
              </div>
            )}

            {current.passage && (
              <div className="mt-4 rounded-xl border border-[color:var(--color-line)] bg-[color:var(--color-paper)]/60 px-4 py-3.5">
                <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[color:var(--color-ink-muted)] mb-1.5">
                  {t.testReadingLabel}
                </div>
                <p className="text-base md:text-lg text-[color:var(--color-ink)] leading-relaxed">
                  {current.passage}
                </p>
              </div>
            )}

            {current.helper && !isListening && (
              <p className="mt-4 text-lg md:text-xl text-[color:var(--color-ink)] font-medium bg-gradient-to-br from-[color:var(--color-violet-50)] to-white border border-[color:var(--color-violet-100)] rounded-xl px-4 py-3.5 leading-snug">
                {current.helper}
              </p>
            )}

            {isOpen ? (
              <div className="mt-6">
                <input
                  type="text"
                  value={selected ?? ""}
                  onChange={(e) => onSelect(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") goNext();
                  }}
                  autoFocus
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  placeholder={t.testOpenPlaceholder}
                  className="w-full rounded-2xl border-2 border-[color:var(--color-line)] focus:border-[color:var(--color-violet-400)] focus:outline-none px-4 py-3.5 text-lg text-[color:var(--color-ink)] bg-white transition-colors"
                />
                <p className="mt-2 text-xs text-[color:var(--color-ink-muted)]">
                  {t.testOpenHint}
                </p>
              </div>
            ) : (
              <div className="mt-6 grid gap-2.5">
                {current.options.map((opt, optIdx) => {
                  const isSelected = selected === opt.id;
                  return (
                    <motion.button
                      key={opt.id}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25, delay: 0.05 + optIdx * 0.04 }}
                      type="button"
                      onClick={() => onSelect(opt.id)}
                      className={clsx(
                        "flex items-center gap-3 text-left rounded-2xl px-4 py-3.5 border-2 transition-all duration-200",
                        isSelected
                          ? "bg-gradient-to-br from-[color:var(--color-violet-500)] to-[color:var(--color-violet-600)] text-white border-[color:var(--color-violet-600)] shadow-[var(--shadow-soft)]"
                          : "bg-white border-[color:var(--color-line)] text-[color:var(--color-ink)] hover:border-[color:var(--color-violet-300)] hover:bg-[color:var(--color-violet-50)]/70 hover:shadow-[var(--shadow-soft)]",
                      )}
                    >
                      <span
                        className={clsx(
                          "flex-shrink-0 w-8 h-8 rounded-xl border-2 flex items-center justify-center text-xs font-bold transition-all",
                          isSelected
                            ? "bg-white text-[color:var(--color-violet-600)] border-white shadow-[var(--shadow-soft)]"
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
                    </motion.button>
                  );
                })}
              </div>
            )}

            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -4, height: 0 }}
                  animate={{ opacity: 1, y: 0, height: "auto" }}
                  exit={{ opacity: 0, y: -4, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="mt-4 flex items-start gap-2 text-sm text-[color:var(--color-rose-500)] bg-rose-50 border border-rose-100 rounded-xl px-3 py-2.5 overflow-hidden"
                >
                  <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span>{error}</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="hidden md:flex mt-6 items-center justify-between">
        <button
          type="button"
          onClick={goBack}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[var(--radius-button)] text-[color:var(--color-ink-soft)] hover:bg-white border border-transparent hover:border-[color:var(--color-line)] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          {state.answers.length === 0 ? t.testBackToStart : t.previous}
        </button>
        <motion.button
          whileHover={{ y: -1 }}
          type="button"
          onClick={goNext}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[var(--radius-button)] text-white font-semibold shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-pop)] transition-shadow"
          style={{
            background:
              "linear-gradient(135deg, var(--color-violet-500) 0%, var(--color-violet-600) 100%)",
          }}
        >
          {isLastForUI ? t.testSeeMyLevel : t.testNextQuestion}
          <ArrowRight className="w-4 h-4" />
        </motion.button>
      </div>

      <div className="md:hidden fixed inset-x-0 bottom-0 z-40 px-4 pb-4 pt-3 bg-white border-t border-[color:var(--color-line)]">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goBack}
            className="inline-flex items-center justify-center w-12 h-12 rounded-xl text-[color:var(--color-ink-soft)] bg-white border border-[color:var(--color-line)]"
            aria-label={t.previous}
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <motion.button
            type="button"
            onClick={goNext}
            className="flex-1 inline-flex items-center justify-center gap-2 h-12 rounded-xl text-white font-semibold shadow-[var(--shadow-soft)]"
            style={{
              background:
                "linear-gradient(135deg, var(--color-violet-500) 0%, var(--color-violet-600) 100%)",
            }}
          >
            {isLastForUI ? t.testSeeMyLevel : t.testNextQuestion}
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </div>
      </div>
    </div>
  );
}
