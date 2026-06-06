"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Mic } from "lucide-react";
import { useSession } from "@/lib/store";
import {
  initFlow,
  advanceSection,
  currentSection,
  sectionSeedLevel,
  isComplete,
  buildProfile,
  profileToTestResult,
  type FlowState,
  type SectionResult,
} from "@/lib/level-test-flow";
import { GrammarSection } from "@/components/sections/GrammarSection";
import { VocabularySection } from "@/components/sections/VocabularySection";
import { ReadingSection } from "@/components/sections/ReadingSection";
import { ListeningSection } from "@/components/sections/ListeningSection";

/**
 * Unified 5-section adaptive test (B3). Walks grammar → vocabulary → reading →
 * listening → speaking, then assembles one LearnerProfile.
 *
 * Speaking is owned by Person A: until SpeakingTest.tsx is wired in, this shows
 * a short hand-off card and finishes the profile without a speaking score.
 */
export function TestFlow() {
  const level = useSession((s) => s.level);
  const setLearnerProfile = useSession((s) => s.setLearnerProfile);
  const setTestResult = useSession((s) => s.setTestResult);
  const setStage = useSession((s) => s.setStage);
  const addBankedWords = useSession((s) => s.addBankedWords);
  const recordActivity = useSession((s) => s.recordActivity);

  const [state, setState] = useState<FlowState>(() => initFlow(level ?? "B1"));

  const section = currentSection(state);
  const seed = sectionSeedLevel(state);

  const finish = (finalState: FlowState) => {
    const profile = buildProfile(finalState);
    if (profile.vocabulary && profile.vocabulary.unknownWords.length > 0) {
      addBankedWords(
        profile.vocabulary.unknownWords.map((word) => ({
          word,
          addedAt: Date.now(),
        })),
      );
    }
    setLearnerProfile(profile);
    setTestResult(profileToTestResult(profile));
    recordActivity(2);
    setStage("result");
  };

  const handle = (result: SectionResult) => {
    const next = advanceSection(state, result);
    if (isComplete(next)) {
      finish(next);
      return;
    }
    setState(next);
  };

  if (!section) return null;

  switch (section) {
    case "grammar":
      return (
        <GrammarSection
          seed={seed}
          onComplete={(data) => handle({ kind: "grammar", data })}
        />
      );
    case "vocabulary":
      return (
        <VocabularySection
          seed={seed}
          onComplete={(data) => handle({ kind: "vocabulary", data })}
        />
      );
    case "reading":
      return (
        <ReadingSection
          seed={seed}
          onComplete={(data) => handle({ kind: "reading", data })}
        />
      );
    case "listening":
      return (
        <ListeningSection
          seed={seed}
          onComplete={(data) => handle({ kind: "listening", data })}
        />
      );
    case "speaking":
      return <SpeakingHandoff onSkip={() => finish(state)} />;
    default:
      return null;
  }
}

/** Placeholder until Person A wires SpeakingTest.tsx into the flow. */
function SpeakingHandoff({ onSkip }: { onSkip: () => void }) {
  return (
    <div className="max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="surface-card shadow-[var(--shadow-card)] p-6 md:p-10 text-center"
      >
        <div className="w-12 h-12 rounded-full bg-[color:var(--color-violet-50)] border border-[color:var(--color-violet-100)] flex items-center justify-center mx-auto mb-4 text-[color:var(--color-violet-500)]">
          <Mic className="w-5 h-5" />
        </div>
        <h2
          className="text-xl font-bold tracking-tight"
          style={{ fontFamily: "var(--font-space-grotesk), system-ui, sans-serif" }}
        >
          Speaking section
        </h2>
        <p className="mt-2 text-sm text-[color:var(--color-ink-soft)]">
          The speaking section is being built (Person A). For now you can finish
          and see your level.
        </p>
        <button
          type="button"
          onClick={onSkip}
          className="mt-5 inline-flex items-center gap-2 px-5 py-3 rounded-[var(--radius-button)] text-white font-semibold shadow-[var(--shadow-soft)]"
          style={{
            background:
              "linear-gradient(135deg, var(--color-violet-500) 0%, var(--color-violet-600) 100%)",
          }}
        >
          See my level
          <ArrowRight className="w-4 h-4" />
        </button>
      </motion.div>
    </div>
  );
}
