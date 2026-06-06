"use client";

import { motion } from "framer-motion";
import { ArrowRight, RotateCcw, BookOpen, PenLine, Target } from "lucide-react";
import { LevelBadge } from "@/components/LevelBadge";
import { StageHint } from "@/components/StageHint";
import { useSession } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { getTier } from "@/lib/tier";
import type { SkillScores } from "@/types";

export function TestResult() {
  const result = useSession((s) => s.testResult);
  const setStage = useSession((s) => s.setStage);
  const retakeTest = useSession((s) => s.retakeTest);
  const personalization = useSession((s) => s.personalization);
  const writingBaseline = useSession((s) => s.writingBaseline);
  const learnerProfile = useSession((s) => s.learnerProfile);
  const { t } = useI18n();

  const tierKey = result ? getTier(result.level) : null;
  const tierLabel = tierKey
    ? tierKey === "beginner"
      ? t.tierBeginner
      : tierKey === "intermediate"
        ? t.tierIntermediate
        : t.tierAdvanced
    : "";

  const SKILL_LABELS: { key: keyof SkillScores; label: string }[] = [
    { key: "grammar", label: t.resultSkillGrammar },
    { key: "vocab", label: t.resultSkillVocab },
    { key: "reading", label: t.resultSkillReading },
    { key: "listening", label: t.resultSkillListening },
    { key: "speak", label: t.resultSkillSpeak },
  ];

  if (!result) {
    return (
      <div className="max-w-md mx-auto text-center surface-card shadow-[var(--shadow-soft)] p-8">
        <div className="w-12 h-12 rounded-full bg-[color:var(--color-violet-50)] border border-[color:var(--color-violet-100)] flex items-center justify-center mx-auto mb-4 text-[color:var(--color-violet-500)]">
          <BookOpen className="w-5 h-5" strokeWidth={2.4} />
        </div>
        <h2
          className="text-xl font-bold tracking-tight"
          style={{ fontFamily: "var(--font-space-grotesk), system-ui, sans-serif" }}
        >
          {t.resultNoYet}
        </h2>
        <p className="mt-2 text-sm text-[color:var(--color-ink-soft)]">
          {t.resultNoYetBody}
        </p>
        <button
          type="button"
          onClick={() => setStage("test")}
          className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 rounded-[var(--radius-button)] text-white font-semibold shadow-[var(--shadow-soft)]"
          style={{
            background:
              "linear-gradient(135deg, var(--color-violet-500) 0%, var(--color-violet-600) 100%)",
          }}
        >
          {t.resultStartTest}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  const correctPct = Math.round((result.correctCount / result.totalCount) * 100);

  return (
    <div className="max-w-3xl mx-auto">
      <StageHint stage="result" />
      <motion.div
        initial={{ opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="surface-card shadow-[var(--shadow-card)] p-6 md:p-10 relative overflow-hidden"
      >
        <div className="absolute -top-24 -right-20 w-72 h-72 bg-gradient-to-br from-[color:var(--color-violet-100)]/60 to-[color:var(--color-cyan-100)]/40 rounded-full blur-2xl pointer-events-none" />

        <div className="relative">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.4 }}
            className="eyebrow text-[color:var(--color-violet-600)]"
          >
            {t.resultTitle}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.18, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 flex items-center gap-4 flex-wrap"
          >
            <LevelBadge level={result.level} size="lg" />
            <div className="text-sm text-[color:var(--color-ink-muted)]">
              <span className="font-bold text-[color:var(--color-ink)] text-base">
                {t.resultOf(result.correctCount, result.totalCount)}
              </span>{" "}
              · {t.resultPctCorrect(correctPct)}
            </div>
            {result.confidence && (
              <span
                className={
                  "inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border " +
                  (result.confidence === "high"
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : result.confidence === "medium"
                      ? "bg-amber-50 text-amber-700 border-amber-200"
                      : "bg-rose-50 text-rose-700 border-rose-200")
                }
              >
                {t.resultConfidence(
                  result.confidence === "high"
                    ? t.resultConfidenceHigh
                    : result.confidence === "medium"
                      ? t.resultConfidenceMedium
                      : t.resultConfidenceLow,
                )}
              </span>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.22, duration: 0.4 }}
            className="mt-3 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] font-bold px-2.5 py-1 rounded-full bg-[color:var(--color-violet-50)] text-[color:var(--color-violet-700)] border border-[color:var(--color-violet-100)]"
          >
            {t.resultProgramLine(tierLabel, result.level)}
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.45 }}
            className="mt-5 text-3xl md:text-4xl font-bold tracking-tight leading-tight"
            style={{ fontFamily: "var(--font-space-grotesk), system-ui, sans-serif" }}
          >
            {result.verdict}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.45 }}
            className="mt-3 text-lg text-[color:var(--color-ink-soft)] leading-relaxed"
          >
            {result.startsWith}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.45 }}
            className="mt-6 grid sm:grid-cols-2 gap-3"
          >
            {SKILL_LABELS.map(({ key, label }) => (
              <Meter
                key={key}
                label={label}
                value={result.skills[key]}
                tone={key === "speak" ? "cyan" : "violet"}
                notMeasuredLabel={t.resultSkillNotMeasured}
              />
            ))}
          </motion.div>

          {learnerProfile && learnerProfile.grammar.weakUnits.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.45 }}
              className="mt-4 rounded-2xl border border-[color:var(--color-line)] bg-[color:var(--color-paper)]/60 p-4"
            >
              <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[color:var(--color-ink-muted)] mb-2">
                Grammar to work on first
              </div>
              <div className="flex flex-wrap gap-2">
                {learnerProfile.grammar.weakUnits.slice(0, 6).map((u) => (
                  <span
                    key={u}
                    className="text-xs font-medium px-2.5 py-1 rounded-full bg-[color:var(--color-violet-50)] text-[color:var(--color-violet-700)] border border-[color:var(--color-violet-100)]"
                  >
                    {u}
                  </span>
                ))}
              </div>
            </motion.div>
          )}

          <WeakSpots
            skills={result.skills}
            labels={SKILL_LABELS}
            title={t.resultWeakSpotsTitle}
            empty={t.resultWeakSpotsEmpty}
          />

          {writingBaseline && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.45 }}
              className="mt-5 rounded-2xl border border-[color:var(--color-cyan-200)] bg-gradient-to-br from-[color:var(--color-cyan-100)]/30 to-white p-4"
            >
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-white border border-[color:var(--color-cyan-200)] flex items-center justify-center text-[color:var(--color-cyan-600)]">
                  <PenLine className="w-3.5 h-3.5" strokeWidth={2.4} />
                </span>
                <div className="text-[10px] uppercase tracking-[0.18em] font-bold text-[color:var(--color-cyan-700)]">
                  {t.resultWritingBaselineTitle}
                </div>
              </div>
              <blockquote className="mt-2 text-sm italic text-[color:var(--color-ink)] leading-relaxed border-l-2 border-[color:var(--color-cyan-300)] pl-3">
                “{writingBaseline.sample.length > 220
                  ? writingBaseline.sample.slice(0, 220) + "…"
                  : writingBaseline.sample}”
              </blockquote>
              <div className="mt-2 flex flex-wrap gap-1.5 text-[10px] font-semibold">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-[color:var(--color-line)] text-[color:var(--color-ink-soft)]">
                  G {writingBaseline.assessment.grammarScore}
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-[color:var(--color-line)] text-[color:var(--color-ink-soft)]">
                  V {writingBaseline.assessment.vocabScore}
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-[color:var(--color-line)] text-[color:var(--color-ink-soft)]">
                  C {writingBaseline.assessment.coherenceScore}
                </span>
              </div>
            </motion.div>
          )}

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.45 }}
            className="mt-7 flex flex-wrap items-center gap-3"
          >
            <motion.button
              whileHover={{ y: -1 }}
              type="button"
              onClick={() =>
                setStage(personalization ? "home" : "tutor")
              }
              className="inline-flex items-center gap-2 px-5 py-3 rounded-[var(--radius-button)] text-white font-semibold shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-pop)] transition-shadow"
              style={{
                background:
                  "linear-gradient(135deg, var(--color-violet-500) 0%, var(--color-violet-600) 60%, var(--color-cyan-500) 140%)",
              }}
            >
              {personalization ? t.resultOpenTutor : t.resultPersonalize}
              <ArrowRight className="w-4 h-4" />
            </motion.button>
            <motion.button
              type="button"
              onClick={retakeTest}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-[var(--radius-button)] bg-white border border-[color:var(--color-line)] text-[color:var(--color-ink)] font-semibold hover:border-[color:var(--color-violet-300)] transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              {t.resultRetake}
            </motion.button>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}

function WeakSpots({
  skills,
  labels,
  title,
  empty,
}: {
  skills: SkillScores;
  labels: { key: keyof SkillScores; label: string }[];
  title: string;
  empty: string;
}) {
  const measured = labels
    .map(({ key, label }) => ({
      key,
      label,
      value: skills[key],
    }))
    .filter(
      (x): x is { key: keyof SkillScores; label: string; value: number } =>
        typeof x.value === "number",
    );
  const weak = measured
    .filter((x) => x.value < 60)
    .sort((a, b) => a.value - b.value)
    .slice(0, 2);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.42, duration: 0.45 }}
      className="mt-4 rounded-2xl border border-[color:var(--color-violet-200)] bg-gradient-to-br from-[color:var(--color-violet-50)]/40 to-white p-4"
    >
      <div className="flex items-center gap-2">
        <span className="w-7 h-7 rounded-lg bg-white border border-[color:var(--color-violet-200)] flex items-center justify-center text-[color:var(--color-violet-600)]">
          <Target className="w-3.5 h-3.5" strokeWidth={2.4} />
        </span>
        <div className="text-[10px] uppercase tracking-[0.18em] font-bold text-[color:var(--color-violet-700)]">
          {title}
        </div>
      </div>
      {weak.length === 0 ? (
        <p className="mt-2 text-sm text-[color:var(--color-ink-soft)]">
          {empty}
        </p>
      ) : (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {weak.map((w) => (
            <span
              key={w.key}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[color:var(--color-violet-100)]/60 text-[color:var(--color-violet-700)] text-xs font-semibold"
            >
              {w.label}
              <span className="tabular-nums opacity-70">{w.value}%</span>
            </span>
          ))}
        </div>
      )}
    </motion.div>
  );
}

function Meter({
  label,
  value,
  tone,
  notMeasuredLabel,
}: {
  label: string;
  value: number | null;
  tone: "violet" | "cyan";
  notMeasuredLabel: string;
}) {
  const gradient =
    tone === "violet"
      ? "linear-gradient(90deg, var(--color-violet-400), var(--color-violet-600))"
      : "linear-gradient(90deg, var(--color-cyan-400), var(--color-violet-500))";
  const measured = value !== null;
  return (
    <div className="bg-white rounded-xl border border-[color:var(--color-line)] px-4 py-3">
      <div className="flex items-center justify-between text-xs font-semibold">
        <span className="uppercase tracking-[0.16em] text-[color:var(--color-ink-muted)]">
          {label}
        </span>
        {measured ? (
          <span className="text-[color:var(--color-ink)] font-bold">
            {value}%
          </span>
        ) : (
          <span className="text-[10px] uppercase tracking-[0.16em] text-[color:var(--color-ink-muted)]">
            {notMeasuredLabel}
          </span>
        )}
      </div>
      <div className="mt-2 h-2 rounded-full bg-[color:var(--color-line)] overflow-hidden">
        {measured && (
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${value}%` }}
            transition={{ duration: 0.9, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="h-full rounded-full"
            style={{ backgroundImage: gradient }}
          />
        )}
      </div>
    </div>
  );
}
