"use client";

import { ReactNode } from "react";
import { motion } from "framer-motion";
import { BrandLogo } from "@/components/BrandLogo";
import { LangToggle } from "@/components/LangToggle";
import { useSession } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { RotateCcw } from "lucide-react";
import { clsx } from "clsx";

interface Props {
  children: ReactNode;
  fullBleed?: boolean;
}

export function AppShell({ children, fullBleed }: Props) {
  const stage = useSession((s) => s.stage);
  const resetAll = useSession((s) => s.resetAll);
  const { t } = useI18n();

  const STAGES = [
    { key: "start", label: t.stageStart },
    { key: "test", label: t.stageTest },
    { key: "writing", label: t.stageWriting },
    { key: "result", label: t.stageResult },
    { key: "tutor", label: t.stageTutor },
    { key: "personalize", label: t.stagePersonalize },
    { key: "home", label: t.stageHome },
  ] as const;

  const currentIndex = STAGES.findIndex((s) => s.key === stage);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 bg-white/92 border-b border-[color:var(--color-line)]">
        <div className="mx-auto max-w-6xl w-full px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <BrandLogo size="md" />
          </div>

          <nav
            className="hidden lg:flex items-center gap-1 px-1 py-1 rounded-full bg-white/70 border border-[color:var(--color-line)] shadow-[var(--shadow-soft)]"
            aria-label="Progress"
          >
            {STAGES.map((s, i) => {
              const active = s.key === stage;
              const done = i < currentIndex;
              return (
                <span
                  key={s.key}
                  className={clsx(
                    "relative inline-flex items-center gap-1.5 whitespace-nowrap text-[11px] font-semibold px-2.5 py-1.5 rounded-full transition-colors",
                    active && "bg-[color:var(--color-violet-500)] text-white shadow-[var(--shadow-soft)]",
                    !active && done && "text-[color:var(--color-violet-600)]",
                    !active && !done && "text-[color:var(--color-ink-muted)]",
                  )}
                  aria-current={active ? "step" : undefined}
                >
                  <span
                    className={clsx(
                      "inline-flex items-center justify-center w-4 h-4 rounded-full text-[9px] font-bold",
                      active && "bg-white/25 text-white",
                      !active && done && "bg-[color:var(--color-violet-100)] text-[color:var(--color-violet-600)]",
                      !active && !done && "bg-[color:var(--color-line)] text-[color:var(--color-ink-muted)]",
                    )}
                  >
                    {i + 1}
                  </span>
                  {s.label}
                </span>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <LangToggle />
            {stage !== "start" ? (
              <motion.button
                type="button"
                onClick={() => {
                  if (window.confirm(t.resetConfirm)) {
                    resetAll();
                  }
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full text-[color:var(--color-ink-soft)] hover:text-[color:var(--color-violet-600)] hover:bg-[color:var(--color-violet-50)] transition-colors"
                title={t.reset}
              >
                <RotateCcw className="w-3.5 h-3.5" strokeWidth={2.4} />
                <span className="hidden sm:inline">{t.reset}</span>
              </motion.button>
            ) : (
              <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 live-pulse" />
                Demo
              </span>
            )}
          </div>
        </div>

        <div className="lg:hidden border-t border-[color:var(--color-line)] bg-white/40 px-4 py-2 flex items-center gap-1.5 overflow-x-auto scrollbar-soft">
          {STAGES.map((s, i) => {
            const active = s.key === stage;
            const done = i < currentIndex;
            return (
              <span
                key={s.key}
                className={clsx(
                  "shrink-0 inline-flex items-center gap-1.5 whitespace-nowrap text-[10px] font-semibold px-2.5 py-1 rounded-full",
                  active && "bg-[color:var(--color-violet-500)] text-white",
                  !active && done && "bg-[color:var(--color-violet-50)] text-[color:var(--color-violet-600)] border border-[color:var(--color-violet-100)]",
                  !active && !done && "text-[color:var(--color-ink-muted)] border border-[color:var(--color-line)]",
                )}
              >
                <span className="w-3.5 h-3.5 rounded-full bg-white/30 inline-flex items-center justify-center text-[9px] font-bold">
                  {i + 1}
                </span>
                {s.label}
              </span>
            );
          })}
        </div>
      </header>

      <main
        className={
          fullBleed
            ? "flex-1 w-full lg:flex lg:flex-col lg:min-h-0"
            : "flex-1 w-full mx-auto max-w-6xl px-4 sm:px-6 py-8 md:py-14"
        }
      >
        {children}
      </main>

      <footer className="border-t border-[color:var(--color-line)] bg-white/90">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-4 text-[11px] text-[color:var(--color-ink-muted)] flex flex-wrap items-center justify-between gap-2">
          <span>
            CEFR A1–C2 · Adaptive test + voice tutor · Built for the just to
            study AI Developer test
          </span>
          <span className="opacity-70">English is simple · просто учиться</span>
        </div>
      </footer>
    </div>
  );
}
