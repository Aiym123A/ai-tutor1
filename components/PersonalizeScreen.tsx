"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Plane,
  GraduationCap,
  Globe2,
  Zap,
  Coffee,
  Clock,
  Check,
  Plus,
} from "lucide-react";
import { clsx } from "clsx";
import { useSession } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { generatePlan } from "@/lib/plan";
import { TUTOR_BY_ID, getRecommendedTutor } from "@/lib/tutors";
import { StageHint } from "@/components/StageHint";
import type {
  DailyMinutes,
  LearningGoal,
  Personalization,
  TutorId,
} from "@/types";

const GOAL_DEFS: {
  id: LearningGoal;
  Icon: typeof Briefcase;
}[] = [
  { id: "work", Icon: Briefcase },
  { id: "travel", Icon: Plane },
  { id: "exam", Icon: GraduationCap },
  { id: "general", Icon: Globe2 },
];

const MINUTE_DEFS: { id: DailyMinutes }[] = [
  { id: 5 },
  { id: 15 },
  { id: 30 },
];

const INTEREST_SUGGESTIONS: { emoji: string; label: string }[] = [
  { emoji: "💻", label: "Tech" },
  { emoji: "⌨️", label: "Programming" },
  { emoji: "🤖", label: "AI" },
  { emoji: "⚽", label: "Football" },
  { emoji: "🏀", label: "Basketball" },
  { emoji: "✈️", label: "Travel" },
  { emoji: "🍔", label: "Food" },
  { emoji: "👨‍🍳", label: "Cooking" },
  { emoji: "🎬", label: "Movies" },
  { emoji: "🎵", label: "Music" },
  { emoji: "📚", label: "Books" },
  { emoji: "🎮", label: "Gaming" },
  { emoji: "🏋️", label: "Fitness" },
  { emoji: "🔬", label: "Science" },
  { emoji: "💼", label: "Business" },
  { emoji: "🎨", label: "Design" },
  { emoji: "🖌️", label: "Art" },
  { emoji: "🏛️", label: "History" },
  { emoji: "🗳️", label: "Politics" },
  { emoji: "📷", label: "Photography" },
];

const INTEREST_EMOJI: Record<string, string> = INTEREST_SUGGESTIONS.reduce(
  (acc, x) => {
    acc[x.label] = x.emoji;
    return acc;
  },
  {} as Record<string, string>,
);

function todayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function PersonalizeScreen() {
  const setStage = useSession((s) => s.setStage);
  const setPersonalization = useSession((s) => s.setPersonalization);
  const setTodayPlan = useSession((s) => s.setTodayPlan);
  const level = useSession((s) => s.level) ?? "B1";
  const existing = useSession((s) => s.personalization);
  const { t } = useI18n();

  const [goal, setGoal] = useState<LearningGoal>(existing?.goal ?? "general");
  const [interests, setInterests] = useState<string[]>(
    existing?.interests ?? [],
  );
  const [interestInput, setInterestInput] = useState("");
  const [minutes, setMinutes] = useState<DailyMinutes>(
    existing?.minutesPerDay ?? 15,
  );
  const tutor: TutorId =
    existing?.tutor ?? getRecommendedTutor(level, goal);

  const canSave = useMemo(() => true, []);

  const GOAL_LABELS: Record<LearningGoal, { label: string; desc: string }> = {
    work: { label: t.personalizeGoalWork, desc: t.personalizeGoalWorkDesc },
    travel: {
      label: t.personalizeGoalTravel,
      desc: t.personalizeGoalTravelDesc,
    },
    exam: { label: t.personalizeGoalExam, desc: t.personalizeGoalExamDesc },
    general: {
      label: t.personalizeGoalGeneral,
      desc: t.personalizeGoalGeneralDesc,
    },
  };
  const MINUTE_LABELS: Record<DailyMinutes, { label: string; sub: string }> = {
    5: { label: t.personalizeMin5, sub: t.personalizeMin5Sub },
    15: { label: t.personalizeMin15, sub: t.personalizeMin15Sub },
    30: { label: t.personalizeMin30, sub: t.personalizeMin30Sub },
  };
  const addInterest = (raw: string) => {
    const cleaned = raw.trim().slice(0, 28);
    if (!cleaned) return;
    if (interests.includes(cleaned)) return;
    if (interests.length >= 6) return;
    setInterests([...interests, cleaned]);
    setInterestInput("");
  };

  const removeInterest = (val: string) => {
    setInterests(interests.filter((x) => x !== val));
  };

  const save = () => {
    if (!canSave) return;
    const p: Personalization = {
      goal,
      interests,
      minutesPerDay: minutes,
      style: TUTOR_BY_ID[tutor].style,
      tutor,
    };
    setPersonalization(p);
    const dateKey = todayKey();
    setTodayPlan(generatePlan(level, p, dateKey), dateKey);
    setStage("home");
  };

  return (
    <div className="max-w-3xl mx-auto pb-12">
      <StageHint stage="personalize" />
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="text-center mb-8"
      >
        <span className="eyebrow text-[color:var(--color-violet-600)]">
          {t.personalizeBadge}
        </span>
        <h1
          className="mt-3 text-3xl md:text-4xl font-bold tracking-tight"
          style={{ fontFamily: "var(--font-space-grotesk), system-ui, sans-serif" }}
        >
          {t.personalizeTitle}
        </h1>
        <p className="mt-3 text-[color:var(--color-ink-soft)] max-w-xl mx-auto">
          {t.personalizeSubtitle}
        </p>
      </motion.div>

      <div className="space-y-5">
        <Section title={t.personalizeStep1Title} eyebrow={t.personalizeStep1}>
          <div className="grid sm:grid-cols-2 gap-3">
            {GOAL_DEFS.map((g) => (
              <Choice
                key={g.id}
                Icon={g.Icon}
                label={GOAL_LABELS[g.id].label}
                desc={GOAL_LABELS[g.id].desc}
                selected={goal === g.id}
                onClick={() => setGoal(g.id)}
              />
            ))}
          </div>
        </Section>

        <Section
          title={t.personalizeStep2Title}
          eyebrow={t.personalizeStep2}
          help={t.personalizeStep2Help}
        >
          <div className="flex flex-wrap gap-2">
            {interests.map((i) => (
              <button
                key={i}
                type="button"
                onClick={() => removeInterest(i)}
                className="group inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[color:var(--color-violet-500)] text-white text-sm font-semibold shadow-[var(--shadow-soft)]"
              >
                {INTEREST_EMOJI[i] && (
                  <span className="text-base leading-none">
                    {INTEREST_EMOJI[i]}
                  </span>
                )}
                {i}
                <span className="opacity-70 group-hover:opacity-100">×</span>
              </button>
            ))}
            {interests.length < 6 && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  addInterest(interestInput);
                }}
                className="inline-flex items-center gap-1 bg-white border border-[color:var(--color-line)] rounded-full pl-3 pr-1 py-1"
              >
                <Plus className="w-3.5 h-3.5 text-[color:var(--color-ink-muted)]" />
                <input
                  type="text"
                  value={interestInput}
                  onChange={(e) => setInterestInput(e.target.value)}
                  placeholder={t.personalizeAddTopic}
                  maxLength={28}
                  className="bg-transparent text-sm focus:outline-none w-32 placeholder:text-[color:var(--color-ink-muted)]"
                />
                <button
                  type="submit"
                  className="text-xs font-bold px-2 py-1 rounded-full bg-[color:var(--color-violet-50)] text-[color:var(--color-violet-600)]"
                >
                  {t.personalizeAdd}
                </button>
              </form>
            )}
          </div>
          <div className="mt-4">
            <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[color:var(--color-ink-muted)]">
              {t.personalizeQuickPicks}
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {INTEREST_SUGGESTIONS.filter(
                (s) => !interests.includes(s.label),
              )
                .slice(0, 14)
                .map((s) => (
                  <button
                    key={s.label}
                    type="button"
                    onClick={() => addInterest(s.label)}
                    disabled={interests.length >= 6}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[color:var(--color-line)] text-sm text-[color:var(--color-ink-soft)] hover:border-[color:var(--color-violet-300)] hover:bg-[color:var(--color-violet-50)] hover:text-[color:var(--color-violet-600)] transition-all hover:scale-105 disabled:opacity-40 disabled:hover:scale-100"
                  >
                    <span className="text-base leading-none">{s.emoji}</span>
                    {s.label}
                  </button>
                ))}
            </div>
          </div>
        </Section>

        <Section title={t.personalizeStep3Title} eyebrow={t.personalizeStep3}>
          <div className="grid sm:grid-cols-3 gap-3">
            {MINUTE_DEFS.map((m) => (
              <Choice
                key={m.id}
                Icon={m.id <= 5 ? Coffee : m.id <= 15 ? Clock : Zap}
                label={MINUTE_LABELS[m.id].label}
                desc={MINUTE_LABELS[m.id].sub}
                selected={minutes === m.id}
                onClick={() => setMinutes(m.id)}
              />
            ))}
          </div>
        </Section>

      </div>

      <div className="mt-8 flex items-center justify-between flex-wrap gap-3">
        <button
          type="button"
          onClick={() => setStage("tutor")}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[var(--radius-button)] text-[color:var(--color-ink-soft)] bg-white border border-[color:var(--color-line)] hover:border-[color:var(--color-violet-300)] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          {t.personalizeBackToResult}
        </button>
        <motion.button
          whileHover={{ y: -1 }}
          type="button"
          onClick={save}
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

function Section({
  title,
  eyebrow,
  help,
  children,
}: {
  title: string;
  eyebrow: string;
  help?: string;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="surface-card shadow-[var(--shadow-soft)] p-5 md:p-6"
    >
      <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
        <div>
          <div className="eyebrow text-[color:var(--color-violet-600)]">
            {eyebrow}
          </div>
          <div
            className="mt-1 text-base font-semibold text-[color:var(--color-ink)]"
            style={{
              fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
            }}
          >
            {title}
          </div>
        </div>
        {help && (
          <p className="text-xs text-[color:var(--color-ink-muted)] max-w-xs">
            {help}
          </p>
        )}
      </div>
      {children}
    </motion.div>
  );
}

function Choice({
  Icon,
  label,
  desc,
  selected,
  onClick,
}: {
  Icon: typeof Briefcase;
  label: string;
  desc: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      className={clsx(
        "text-left rounded-2xl border-2 p-4 transition-all duration-200",
        selected
          ? "bg-gradient-to-br from-[color:var(--color-violet-500)] to-[color:var(--color-violet-600)] border-[color:var(--color-violet-600)] text-white shadow-[var(--shadow-soft)]"
          : "bg-white border-[color:var(--color-line)] hover:border-[color:var(--color-violet-300)] hover:bg-[color:var(--color-violet-50)]/70",
      )}
    >
      <div className="flex items-center gap-3">
        <span
          className={clsx(
            "w-9 h-9 rounded-xl flex items-center justify-center border-2",
            selected
              ? "bg-white text-[color:var(--color-violet-600)] border-white"
              : "bg-[color:var(--color-violet-50)] text-[color:var(--color-violet-600)] border-[color:var(--color-violet-100)]",
          )}
        >
          {selected ? (
            <Check className="w-4 h-4" strokeWidth={3} />
          ) : (
            <Icon className="w-4 h-4" strokeWidth={2.4} />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <div className="font-semibold leading-tight">{label}</div>
          <div
            className={clsx(
              "text-xs leading-snug mt-0.5",
              selected ? "text-white/80" : "text-[color:var(--color-ink-soft)]",
            )}
          >
            {desc}
          </div>
        </div>
      </div>
    </motion.button>
  );
}
