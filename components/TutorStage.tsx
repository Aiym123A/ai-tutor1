"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useSession } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { TutorPicker } from "@/components/TutorPicker";
import { StageHint } from "@/components/StageHint";
import { TUTOR_BY_ID, getRecommendedTutor } from "@/lib/tutors";
import type { TutorId } from "@/types";

export function TutorStage() {
  const setStage = useSession((s) => s.setStage);
  const patchPersonalization = useSession((s) => s.patchPersonalization);
  const level = useSession((s) => s.level) ?? "B1";
  const existing = useSession((s) => s.personalization);
  const { t } = useI18n();

  const recommended = useMemo(
    () => getRecommendedTutor(level, existing?.goal ?? "general"),
    [level, existing?.goal],
  );
  const [tutor, setTutor] = useState<TutorId>(existing?.tutor ?? recommended);

  const confirm = () => {
    patchPersonalization({
      tutor,
      style: TUTOR_BY_ID[tutor].style,
    });
    setStage("personalize");
  };

  return (
    <div className="max-w-4xl mx-auto pb-12">
      <StageHint stage="tutor" />
      <TutorPicker
        value={tutor}
        recommended={recommended}
        onChange={setTutor}
      />

      <div className="mt-8 flex items-center justify-between flex-wrap gap-3">
        <button
          type="button"
          onClick={() => setStage("result")}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[var(--radius-button)] text-[color:var(--color-ink-soft)] bg-white border border-[color:var(--color-line)] hover:border-[color:var(--color-violet-300)] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          {t.personalizeBackToResult}
        </button>
        <motion.button
          whileHover={{ y: -1 }}
          type="button"
          onClick={confirm}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-[var(--radius-button)] text-white font-semibold shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-pop)] transition-shadow"
          style={{
            background:
              "linear-gradient(135deg, var(--color-violet-500) 0%, var(--color-violet-600) 60%, var(--color-cyan-500) 140%)",
          }}
        >
          {t.personalizeSave}
          <ArrowRight className="w-4 h-4" />
        </motion.button>
      </div>
    </div>
  );
}
