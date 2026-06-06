"use client";

import { motion } from "framer-motion";
import { Flame, Clock } from "lucide-react";
import { useI18n } from "@/lib/i18n";

interface Props {
  streakDays: number;
  minutesToday: number;
  minutesTarget: number;
}

export function StreakCard({ streakDays, minutesToday, minutesTarget }: Props) {
  const { t } = useI18n();
  const pct = Math.min(
    100,
    Math.round((minutesToday / Math.max(1, minutesTarget)) * 100),
  );
  return (
    <div className="surface-card shadow-[var(--shadow-soft)] p-4">
      <div className="flex items-center gap-2">
        <span className="w-7 h-7 rounded-lg bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600">
          <Flame className="w-3.5 h-3.5" strokeWidth={2.4} />
        </span>
        <div className="eyebrow text-[color:var(--color-ink-muted)]">
          {t.dashStreak}
        </div>
      </div>
      <div className="mt-3 flex items-baseline gap-2">
        <span
          className="text-3xl font-bold tracking-tight"
          style={{ fontFamily: "var(--font-space-grotesk), system-ui, sans-serif" }}
        >
          {streakDays}
        </span>
        <span className="text-xs text-[color:var(--color-ink-muted)] font-semibold">
          {t.dashStreakDay(streakDays)}
        </span>
      </div>
      <div className="mt-3 flex items-center justify-between text-[11px] text-[color:var(--color-ink-muted)] font-semibold">
        <span className="inline-flex items-center gap-1">
          <Clock className="w-3 h-3" />
          {t.dashToday}
        </span>
        <span className="text-[color:var(--color-ink)] font-bold">
          {t.dashTodayMin(minutesToday, minutesTarget)}
        </span>
      </div>
      <div className="mt-1.5 h-1.5 rounded-full bg-[color:var(--color-line)] overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="h-full rounded-full"
          style={{
            backgroundImage:
              "linear-gradient(90deg, var(--color-amber-500), var(--color-rose-500))",
          }}
        />
      </div>
    </div>
  );
}
