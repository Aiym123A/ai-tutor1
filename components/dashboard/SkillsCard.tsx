"use client";

import { motion } from "framer-motion";
import { Activity } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import type { SkillScores } from "@/types";

interface Props {
  skills: SkillScores;
}

export function SkillsCard({ skills }: Props) {
  const { t } = useI18n();
  const ROWS: { key: keyof SkillScores; label: string }[] = [
    { key: "grammar", label: t.resultSkillGrammar },
    { key: "vocab", label: t.resultSkillVocab },
    { key: "reading", label: t.resultSkillReading },
    { key: "listening", label: t.resultSkillListening },
    { key: "speak", label: t.resultSkillSpeak },
  ];

  return (
    <div className="surface-card shadow-[var(--shadow-soft)] p-4">
      <div className="flex items-center gap-2">
        <span className="w-7 h-7 rounded-lg bg-[color:var(--color-violet-50)] border border-[color:var(--color-violet-100)] flex items-center justify-center text-[color:var(--color-violet-600)]">
          <Activity className="w-3.5 h-3.5" strokeWidth={2.4} />
        </span>
        <div className="eyebrow text-[color:var(--color-ink-muted)]">
          {t.dashSkills}
        </div>
      </div>
      <ul className="mt-3 space-y-2.5">
        {ROWS.map((r, i) => {
          const value = skills[r.key];
          const measured = value !== null;
          return (
            <li key={r.key}>
              <div className="flex items-center justify-between text-[11px] font-semibold">
                <span className="text-[color:var(--color-ink-soft)]">
                  {r.label}
                </span>
                {measured ? (
                  <span className="text-[color:var(--color-ink)]">
                    {value}%
                  </span>
                ) : (
                  <span className="text-[10px] uppercase tracking-[0.12em] text-[color:var(--color-ink-muted)]">
                    {t.resultSkillNotMeasured}
                  </span>
                )}
              </div>
              <div className="mt-1 h-1.5 rounded-full bg-[color:var(--color-line)] overflow-hidden">
                {measured && (
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${value}%` }}
                    transition={{
                      duration: 0.7,
                      delay: 0.05 * i,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="h-full rounded-full"
                    style={{
                      backgroundImage:
                        r.key === "speak"
                          ? "linear-gradient(90deg, var(--color-cyan-400), var(--color-violet-500))"
                          : "linear-gradient(90deg, var(--color-violet-400), var(--color-violet-600))",
                    }}
                  />
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
