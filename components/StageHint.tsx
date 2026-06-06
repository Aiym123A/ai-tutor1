"use client";

import { motion } from "framer-motion";
import { ArrowRight, MapPin } from "lucide-react";
import { useI18n } from "@/lib/i18n";

type HintStage = "test" | "writing" | "result" | "tutor" | "personalize";

const ORDER: HintStage[] = ["test", "writing", "result", "tutor", "personalize"];
const TOTAL_STEPS = 7; // start + 5 intermediate + home

const STEP_NUMBER: Record<HintStage, number> = {
  test: 2,
  writing: 3,
  result: 4,
  tutor: 5,
  personalize: 6,
};

/**
 * Short banner shown at the top of intermediate stages so the learner always
 * knows where they are and what's coming next. Pairs with the global stepper
 * in AppShell.
 */
export function StageHint({ stage }: { stage: HintStage }) {
  const { t } = useI18n();

  const stepN = STEP_NUMBER[stage];
  const nextStage = ORDER[ORDER.indexOf(stage) + 1];
  const isFinal = !nextStage;

  const titleMap: Record<HintStage, string> = {
    test: t.stageHintTestTitle,
    writing: t.stageHintWritingTitle,
    result: t.stageHintResultTitle,
    tutor: t.stageHintTutorTitle,
    personalize: t.stageHintPersonalizeTitle,
  };
  const bodyMap: Record<HintStage, string> = {
    test: t.stageHintTestBody,
    writing: t.stageHintWritingBody,
    result: t.stageHintResultBody,
    tutor: t.stageHintTutorBody,
    personalize: t.stageHintPersonalizeBody,
  };
  const nextLabelMap: Record<HintStage, string> = {
    test: t.stageWriting,
    writing: t.stageResult,
    result: t.stageTutor,
    tutor: t.stagePersonalize,
    personalize: t.stageHome,
  };

  return (
    <motion.aside
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      aria-label={titleMap[stage]}
      className="mb-6 md:mb-8 rounded-2xl border border-[color:var(--color-line)] bg-white/85 backdrop-blur p-3 sm:p-4 shadow-[var(--shadow-soft)]"
    >
      <div className="flex items-start gap-3 flex-wrap">
        <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-[color:var(--color-violet-50)] border border-[color:var(--color-violet-100)] text-[10px] font-bold uppercase tracking-[0.18em] text-[color:var(--color-violet-600)] whitespace-nowrap">
          <MapPin className="w-3 h-3" strokeWidth={2.6} />
          {isFinal
            ? t.stageHintFinal
            : t.stageHintStep(stepN, TOTAL_STEPS)}
        </span>

        <div className="flex-1 min-w-0">
          <div
            className="text-sm md:text-base font-bold text-[color:var(--color-ink)] leading-tight"
            style={{ fontFamily: "var(--font-space-grotesk), system-ui, sans-serif" }}
          >
            {titleMap[stage]}
          </div>
          <p className="mt-0.5 text-xs md:text-[13px] text-[color:var(--color-ink-soft)] leading-snug">
            {bodyMap[stage]}
          </p>
        </div>

        {nextStage && (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[color:var(--color-ink-soft)] bg-white border border-[color:var(--color-line)] px-2.5 py-1 rounded-full whitespace-nowrap">
            <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-[color:var(--color-ink-muted)]">
              {t.stageHintNext}
            </span>
            <ArrowRight className="w-3 h-3 text-[color:var(--color-violet-500)]" strokeWidth={2.6} />
            <span className="text-[color:var(--color-violet-700)]">
              {nextLabelMap[stage]}
            </span>
          </span>
        )}
      </div>
    </motion.aside>
  );
}
