"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AppShell } from "@/components/AppShell";
import { StartScreen } from "@/components/StartScreen";
import { TestFlow } from "@/components/sections/TestFlow";
import { WritingCheck } from "@/components/WritingCheck";
import { TestResult } from "@/components/TestResult";
import { PersonalizeScreen } from "@/components/PersonalizeScreen";
import { TutorStage } from "@/components/TutorStage";
import { HomeStage } from "@/components/HomeStage";
import { useSession } from "@/lib/store";
import { useI18n } from "@/lib/i18n";

export default function Home() {
  const stage = useSession((s) => s.stage);
  const hydrated = useSession((s) => s.hydrated);
  const { t } = useI18n();

  if (!hydrated) {
    return (
      <AppShell>
        <div className="flex flex-col items-center justify-center py-24 md:py-32">
          <div className="relative w-12 h-12">
            <div
              className="absolute inset-0 rounded-full"
              style={{
                background:
                  "conic-gradient(from 0deg, var(--color-violet-500), var(--color-cyan-400), var(--color-violet-500))",
                animation: "spin 1.2s linear infinite",
                WebkitMaskImage:
                  "radial-gradient(circle, transparent 60%, #000 62%)",
                maskImage: "radial-gradient(circle, transparent 60%, #000 62%)",
              }}
            />
            <style jsx>{`
              @keyframes spin {
                to {
                  transform: rotate(360deg);
                }
              }
            `}</style>
          </div>
          <div className="mt-4 text-xs uppercase tracking-[0.18em] font-bold text-[color:var(--color-ink-muted)]">
            {t.loadingSession}
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell fullBleed={stage === "home"}>
      <AnimatePresence mode="wait">
        <motion.div
          key={stage}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          className={
            stage === "home"
              ? "w-full mx-auto max-w-6xl px-4 sm:px-6 py-6 lg:flex-1 lg:flex lg:flex-col lg:min-h-0"
              : ""
          }
        >
          {stage === "start" && <StartScreen />}
          {stage === "test" && <TestFlow />}
          {stage === "writing" && <WritingCheck />}
          {stage === "result" && <TestResult />}
          {stage === "tutor" && <TutorStage />}
          {stage === "personalize" && <PersonalizeScreen />}
          {stage === "home" && <HomeStage />}
        </motion.div>
      </AnimatePresence>
    </AppShell>
  );
}
