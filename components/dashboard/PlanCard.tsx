"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ClipboardList, Check, ChevronRight, Sparkles } from "lucide-react";
import { useSession } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { clsx } from "clsx";

interface Props {
  onAsk: (text: string) => void;
}

export function PlanCard({ onAsk }: Props) {
  const plan = useSession((s) => s.todayPlan);
  const togglePlanItem = useSession((s) => s.togglePlanItem);
  const recordActivity = useSession((s) => s.recordActivity);
  const { t } = useI18n();

  const KIND_LABEL: Record<string, string> = {
    warmup: t.dashPlanKindWarmup,
    topic: t.dashPlanKindTopic,
    drill: t.dashPlanKindDrill,
    speak: t.dashPlanKindSpeak,
    recap: t.dashPlanKindRecap,
  };

  const doneCount = plan.filter((p) => p.done).length;

  return (
    <div className="surface-card shadow-[var(--shadow-soft)] p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
            <ClipboardList className="w-3.5 h-3.5" strokeWidth={2.4} />
          </span>
          <div className="eyebrow text-[color:var(--color-ink-muted)]">
            {t.dashPlan}
          </div>
        </div>
        <span className="text-[11px] font-bold text-[color:var(--color-ink)] tabular-nums">
          {doneCount}/{plan.length}
        </span>
      </div>

      {plan.length === 0 ? (
        <p className="mt-3 text-xs text-[color:var(--color-ink-muted)] italic">
          {t.dashPlanEmpty}
        </p>
      ) : (
        <>
        <p className="mt-2 text-[10px] text-[color:var(--color-ink-muted)] leading-snug">
          {t.dashPlanLegend}
        </p>
        <ul className="mt-3 space-y-2">
          <AnimatePresence initial={false}>
            {plan.map((item) => (
              <motion.li
                key={item.id}
                layout
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className={clsx(
                  "rounded-xl border p-2.5 transition-colors",
                  item.done
                    ? "bg-emerald-50/60 border-emerald-100"
                    : "bg-white border-[color:var(--color-line)]",
                )}
              >
                <div className="flex items-start gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      togglePlanItem(item.id);
                      if (!item.done) recordActivity(2);
                    }}
                    aria-label={item.done ? "Mark as not done" : "Mark as done"}
                    className={clsx(
                      "flex-shrink-0 w-5 h-5 rounded-md border-2 flex items-center justify-center transition-colors",
                      item.done && item.autoDone
                        ? "bg-[color:var(--color-violet-500)] border-[color:var(--color-violet-500)] text-white"
                        : item.done
                          ? "bg-emerald-500 border-emerald-500 text-white"
                          : "bg-white border-[color:var(--color-line-strong)] hover:border-[color:var(--color-violet-400)]",
                    )}
                  >
                    {item.done && (
                      <Check className="w-3 h-3" strokeWidth={3.5} />
                    )}
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-[color:var(--color-violet-600)]">
                        {KIND_LABEL[item.kind] ?? item.kind}
                      </span>
                      <span
                        className={clsx(
                          "text-xs font-semibold",
                          item.done
                            ? "line-through text-[color:var(--color-ink-muted)]"
                            : "text-[color:var(--color-ink)]",
                        )}
                      >
                        {item.title}
                      </span>
                      {item.autoDone && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-[color:var(--color-violet-50)] border border-[color:var(--color-violet-100)] text-[9px] font-bold uppercase tracking-wider text-[color:var(--color-violet-600)]">
                          <Sparkles className="w-2.5 h-2.5" strokeWidth={2.6} />
                          {t.dashPlanAutoBadge}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[color:var(--color-ink-soft)] leading-snug mt-0.5">
                      {item.body}
                    </p>
                    {item.autoNote && (
                      <p className="mt-1 text-[10px] italic text-[color:var(--color-violet-600)] leading-snug">
                        {item.autoNote}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => onAsk(item.body)}
                      className="mt-1.5 inline-flex items-center gap-0.5 text-[10px] font-bold uppercase tracking-wider text-[color:var(--color-violet-600)] hover:text-[color:var(--color-violet-700)]"
                    >
                      {t.dashPlanAskTutor} <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        </>
      )}
    </div>
  );
}
