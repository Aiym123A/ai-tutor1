"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowLeft, Headphones, Volume2, Loader2 } from "lucide-react";
import type { Cefr } from "@/types";
import { listeningBank } from "@/data/listening-bank";
import {
  summarizeListening,
  DIFFICULTY_BY_CEFR,
  type ListeningEvaluation,
  type ListeningItem,
  type ListeningResult,
} from "@/lib/level-test-flow";
import { speak, cancelSpeech, isSpeechSynthesisSupported } from "@/lib/voice";
import { useI18n } from "@/lib/i18n";
import { useSession } from "@/lib/store";

interface Props {
  seed?: Cefr;
  onComplete: (result: ListeningResult) => void;
}

const COUNT = 4;

function pickNear(seed: Cefr, n: number): ListeningItem[] {
  const target = DIFFICULTY_BY_CEFR[seed];
  return [...listeningBank]
    .sort(
      (a, b) =>
        Math.abs(DIFFICULTY_BY_CEFR[a.cefr] - target) -
        Math.abs(DIFFICULTY_BY_CEFR[b.cefr] - target),
    )
    .slice(0, n)
    .sort((a, b) => DIFFICULTY_BY_CEFR[a.cefr] - DIFFICULTY_BY_CEFR[b.cefr]);
}

type Phase = "explain" | "followup" | "loading";

export function ListeningSection({ seed = "B1", onComplete }: Props) {
  const { t } = useI18n();
  const lang = useSession((s) => s.lang);
  const items = useMemo(() => pickNear(seed, COUNT), [seed]);

  const [clipIdx, setClipIdx] = useState(0);
  const [phase, setPhase] = useState<Phase>("explain");
  const [explanation, setExplanation] = useState("");
  const [followUpText, setFollowUpText] = useState("");
  const [pendingEval, setPendingEval] = useState<ListeningEvaluation | null>(null);
  const [evals, setEvals] = useState<ListeningEvaluation[]>([]);
  const [error, setError] = useState<string | null>(null);

  const item = items[clipIdx];

  useEffect(() => {
    if (item) speak(item.script, { lang: "en-US" });
    return () => cancelSpeech();
  }, [item]);

  if (!item) return null;

  const canGoBack = phase !== "loading" && (clipIdx > 0 || phase === "followup");

  const goBack = () => {
    setError(null);
    if (phase === "followup") {
      setPhase("explain");
      setPendingEval(null);
      setFollowUpText("");
      return;
    }
    if (clipIdx === 0) return;
    cancelSpeech();
    setEvals(evals.slice(0, -1));
    setClipIdx(clipIdx - 1);
    setPhase("explain");
    setExplanation("");
    setFollowUpText("");
    setPendingEval(null);
  };

  const finalize = (evaluation: ListeningEvaluation) => {
    const all = [...evals, evaluation];
    cancelSpeech();
    if (clipIdx + 1 >= items.length) {
      onComplete(summarizeListening(all));
      return;
    }
    setEvals(all);
    setClipIdx(clipIdx + 1);
    setPhase("explain");
    setExplanation("");
    setFollowUpText("");
    setPendingEval(null);
    setError(null);
  };

  async function grade(payload: Record<string, unknown>) {
    const res = await fetch("/api/assess-listening", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("grade failed");
    const data = (await res.json()) as { evaluation: ListeningEvaluation };
    return data.evaluation;
  }

  const submitExplanation = async () => {
    const text = explanation.trim();
    if (text.length < 3) {
      setError(t.testTypeAnswerFirst);
      return;
    }
    cancelSpeech();
    setError(null);
    setPhase("loading");
    try {
      const evaluation = await grade({
        script: item.script,
        keyPoints: item.keyPoints,
        clipCefr: item.cefr,
        explanation: text,
        uiLang: lang,
        isFollowUpRound: false,
      });
      if (evaluation.followUps.length > 0) {
        setPendingEval(evaluation);
        setPhase("followup");
      } else {
        finalize(evaluation);
      }
    } catch {
      setError("Could not assess your answer. Please try again.");
      setPhase("explain");
    }
  };

  const submitFollowUp = async () => {
    const text = followUpText.trim();
    if (text.length < 2) {
      setError(t.testTypeAnswerFirst);
      return;
    }
    setError(null);
    setPhase("loading");
    try {
      const evaluation = await grade({
        script: item.script,
        keyPoints: item.keyPoints,
        clipCefr: item.cefr,
        explanation,
        followUpAnswers: `${explanation}\n\nFollow-up answers: ${text}`,
        uiLang: lang,
        isFollowUpRound: true,
      });
      finalize(evaluation);
    } catch {
      // If the follow-up grade fails, keep the first-round evaluation.
      if (pendingEval) finalize({ ...pendingEval, followUps: [] });
      else {
        setError("Could not assess your answer. Please try again.");
        setPhase("followup");
      }
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-3">
        <span className="eyebrow text-[color:var(--color-violet-600)]">
          {t.testTitle} · Listening
        </span>
        <span className="text-xs font-bold text-[color:var(--color-ink-muted)] uppercase tracking-wider">
          {t.testProgress(clipIdx + 1, items.length)}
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
          {/* Audio player */}
          <div className="flex items-center justify-between rounded-xl border border-[color:var(--color-violet-100)] bg-[color:var(--color-violet-50)]/50 px-4 py-3.5 mb-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white border border-[color:var(--color-violet-100)] flex items-center justify-center text-[color:var(--color-violet-500)]">
                <Headphones className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[color:var(--color-violet-700)]">
                  {t.testListening}
                  {item.context ? ` · ${item.context}` : ""}
                </div>
                <div className="text-sm text-[color:var(--color-ink-soft)]">
                  {isSpeechSynthesisSupported()
                    ? "Listen, then explain it in your own words."
                    : t.testListeningUnsupported}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => speak(item.script, { lang: "en-US" })}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[var(--radius-button)] text-white font-semibold"
              style={{
                background:
                  "linear-gradient(135deg, var(--color-violet-500) 0%, var(--color-violet-600) 100%)",
              }}
            >
              <Volume2 className="w-4 h-4" />
              {t.testPlay}
            </button>
          </div>

          {phase === "loading" && (
            <div className="flex items-center gap-3 py-8 justify-center text-[color:var(--color-ink-soft)]">
              <Loader2 className="w-5 h-5 animate-spin" />
              Analysing your explanation…
            </div>
          )}

          {phase === "explain" && (
            <>
              <h2
                className="text-lg md:text-xl font-bold tracking-tight"
                style={{ fontFamily: "var(--font-space-grotesk), system-ui, sans-serif" }}
              >
                What was it about? Explain in your own words.
              </h2>
              <p className="mt-2 text-sm text-[color:var(--color-ink-muted)]">
                Retell the main idea, the key points, and any conclusion. There
                are no options — your understanding is what counts.
              </p>
              <textarea
                value={explanation}
                onChange={(e) => {
                  setError(null);
                  setExplanation(e.target.value);
                }}
                rows={5}
                autoFocus
                placeholder="In English: what was the speaker saying, and what was the point?"
                className="mt-4 w-full rounded-2xl border-2 border-[color:var(--color-line)] focus:border-[color:var(--color-violet-400)] focus:outline-none px-4 py-3 text-base text-[color:var(--color-ink)] bg-white transition-colors resize-none"
              />
              {error && (
                <p className="mt-2 text-sm text-[color:var(--color-rose-600)]">
                  {error}
                </p>
              )}
              <div className="mt-5 flex items-center justify-between">
                {canGoBack ? (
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
                  onClick={submitExplanation}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-[var(--radius-button)] text-white font-semibold shadow-[var(--shadow-soft)]"
                  style={{
                    background:
                      "linear-gradient(135deg, var(--color-violet-500) 0%, var(--color-violet-600) 100%)",
                  }}
                >
                  Submit explanation
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </>
          )}

          {phase === "followup" && pendingEval && (
            <>
              <h2
                className="text-lg md:text-xl font-bold tracking-tight"
                style={{ fontFamily: "var(--font-space-grotesk), system-ui, sans-serif" }}
              >
                A couple of follow-up questions
              </h2>
              <ul className="mt-3 space-y-2">
                {pendingEval.followUps.map((q, i) => (
                  <li
                    key={i}
                    className="text-[color:var(--color-ink)] text-base leading-relaxed"
                  >
                    {q}
                  </li>
                ))}
              </ul>
              <textarea
                value={followUpText}
                onChange={(e) => {
                  setError(null);
                  setFollowUpText(e.target.value);
                }}
                rows={4}
                autoFocus
                placeholder="Answer the question(s) above in English."
                className="mt-4 w-full rounded-2xl border-2 border-[color:var(--color-line)] focus:border-[color:var(--color-violet-400)] focus:outline-none px-4 py-3 text-base text-[color:var(--color-ink)] bg-white transition-colors resize-none"
              />
              {error && (
                <p className="mt-2 text-sm text-[color:var(--color-rose-600)]">
                  {error}
                </p>
              )}
              <div className="mt-5 flex items-center justify-between">
                <button
                  type="button"
                  onClick={goBack}
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-[var(--radius-button)] font-semibold text-[color:var(--color-ink-soft)] hover:text-[color:var(--color-ink)] hover:bg-[color:var(--color-paper)] transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  {t.testPrevious}
                </button>
                <button
                  type="button"
                  onClick={submitFollowUp}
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
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
