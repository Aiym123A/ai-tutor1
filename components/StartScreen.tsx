"use client";

import { motion, type Variants } from "framer-motion";
import {
  ArrowRight,
  Target,
  Mic,
  Sparkles,
  ShieldCheck,
  Brain,
  Headphones,
  Gauge,
  Sprout,
  Flame,
  Rocket,
  Trophy,
  Crown,
  BookOpen,
  History,
  KeyRound,
  ShieldQuestion,
  Clock,
  ChevronRight,
  ChevronDown,
} from "lucide-react";
import { useSession } from "@/lib/store";
import { useI18n, type Dict } from "@/lib/i18n";
import { sourceMaterial } from "@/data/source-material";
import { TEST_TOTAL_QUESTIONS } from "@/data/level-test";
import type { Cefr } from "@/types";
import { ChatShowcase } from "@/components/ChatShowcase";

const EASE = [0.22, 1, 0.36, 1] as const;

const container: Variants = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.05 },
  },
};

const item: Variants = {
  initial: { opacity: 0, y: 14 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: EASE },
  },
};

export function StartScreen() {
  const setStage = useSession((s) => s.setStage);
  const previousLevel = useSession((s) => s.level);
  const previousResult = useSession((s) => s.testResult);
  const personalization = useSession((s) => s.personalization);
  const { t } = useI18n();

  const continueLabel =
    previousResult && personalization
      ? t.welcomeContinue
      : previousResult
        ? t.resultPersonalize
        : t.welcomeStart;
  const continueTarget: () => void =
    previousResult && personalization
      ? () => setStage("home")
      : previousResult
        ? () => setStage("tutor")
        : () => setStage("test");

  const journeyIndex = personalization
    ? 3
    : previousResult
      ? 2
      : 0;

  return (
    <div className="space-y-12 md:space-y-16">
      <JourneyStrip t={t} activeIndex={journeyIndex} />

      <motion.section
        variants={container}
        initial="initial"
        animate="animate"
        className="text-center max-w-2xl mx-auto pt-2"
      >
        <motion.h1
          variants={item}
          className="text-3xl md:text-5xl font-bold leading-[1.08] tracking-tight"
          style={{ fontFamily: "var(--font-space-grotesk), system-ui, sans-serif" }}
        >
          {t.heroTagline}
        </motion.h1>

        <motion.p
          variants={item}
          className="mt-4 text-base md:text-lg text-[color:var(--color-ink-soft)] leading-relaxed"
        >
          {t.heroSubline(TEST_TOTAL_QUESTIONS)}
        </motion.p>

        <motion.div
          variants={item}
          className="mt-7 flex flex-wrap items-center justify-center gap-3"
        >
          <motion.button
            whileHover={{ y: -2 }}
            type="button"
            onClick={continueTarget}
            className="group inline-flex items-center gap-2 px-7 py-3.5 rounded-[var(--radius-button)] text-white font-semibold shadow-[var(--shadow-soft)] transition-shadow hover:shadow-[var(--shadow-pop)]"
            style={{
              background:
                "linear-gradient(135deg, var(--color-violet-500) 0%, var(--color-violet-600) 60%, var(--color-cyan-500) 140%)",
            }}
          >
            {continueLabel}
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </motion.button>

          {previousResult && (
            <motion.button
              whileHover={{ y: -1 }}
              type="button"
              onClick={() => setStage("test")}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-[var(--radius-button)] bg-white border border-[color:var(--color-line)] text-[color:var(--color-ink)] font-semibold hover:border-[color:var(--color-violet-300)] transition-colors"
            >
              {t.welcomeRetake}
            </motion.button>
          )}
        </motion.div>

        {previousLevel && (
          <motion.p
            variants={item}
            className="mt-3 text-sm text-[color:var(--color-ink-muted)]"
          >
            {t.welcomeSavedLevel(previousLevel)}
          </motion.p>
        )}
      </motion.section>

      <ChatShowcase />

      <LearnMore t={t} />
    </div>
  );
}

function SectionHeader({
  kicker,
  title,
  subtitle,
}: {
  kicker: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="text-center max-w-2xl mx-auto">
      <div className="eyebrow text-[color:var(--color-violet-600)]">
        {kicker}
      </div>
      <h2
        className="mt-3 text-2xl md:text-3xl lg:text-4xl font-bold tracking-tight leading-tight"
        style={{ fontFamily: "var(--font-space-grotesk), system-ui, sans-serif" }}
      >
        {title}
      </h2>
      {subtitle && (
        <p className="mt-3 text-base md:text-lg text-[color:var(--color-ink-soft)] leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
}

const LEVEL_ICONS: Record<Cefr, typeof Sprout> = {
  A1: Sprout,
  A2: Sparkles,
  B1: Flame,
  B2: Rocket,
  C1: Trophy,
  C2: Crown,
};
const LEVEL_TONE: Record<Cefr, string> = {
  A1: "from-[color:var(--color-cyan-100)] to-white border-[color:var(--color-cyan-200)] text-[color:var(--color-cyan-600)]",
  A2: "from-emerald-50 to-white border-emerald-200 text-emerald-600",
  B1: "from-[color:var(--color-violet-100)] to-white border-[color:var(--color-violet-200)] text-[color:var(--color-violet-600)]",
  B2: "from-amber-50 to-white border-amber-200 text-amber-600",
  C1: "from-[color:var(--color-violet-200)] to-white border-[color:var(--color-violet-300)] text-[color:var(--color-violet-700)]",
  C2: "from-[color:var(--color-ink)]/10 to-white border-[color:var(--color-ink-soft)]/30 text-[color:var(--color-ink)]",
};

function LevelsSection({ t }: { t: Dict }) {
  const levels: { cefr: Cefr; desc: string }[] = [
    { cefr: "A1", desc: t.levelA1Desc },
    { cefr: "A2", desc: t.levelA2Desc },
    { cefr: "B1", desc: t.levelB1Desc },
    { cefr: "B2", desc: t.levelB2Desc },
    { cefr: "C1", desc: t.levelC1Desc },
    { cefr: "C2", desc: t.levelC2Desc },
  ];
  return (
    <section className="space-y-8">
      <SectionHeader
        kicker={t.levelsKicker}
        title={t.levelsTitle}
        subtitle={t.levelsSubtitle}
      />
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {levels.map((lvl, i) => {
          const Icon = LEVEL_ICONS[lvl.cefr];
          const book = sourceMaterial.byLevel[lvl.cefr].source.book;
          return (
            <motion.div
              key={lvl.cefr}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, ease: EASE, delay: i * 0.05 }}
              className={`rounded-2xl border bg-gradient-to-br ${LEVEL_TONE[lvl.cefr]} p-5 shadow-[var(--shadow-soft)]`}
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-current text-sm font-bold">
                  <Icon className="w-3.5 h-3.5" strokeWidth={2.4} />
                  {lvl.cefr}
                </span>
                <BookOpen
                  className="w-4 h-4 opacity-60"
                  strokeWidth={2.2}
                />
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[color:var(--color-ink)]">
                {lvl.desc}
              </p>
              <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.14em] opacity-70">
                {t.levelsBook(book)}
              </p>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}

const FEATURE_ICON = [Gauge, Mic, ShieldCheck, History, ShieldQuestion, KeyRound];
const FEATURE_ACCENT = [
  "bg-[color:var(--color-violet-50)] text-[color:var(--color-violet-600)] border-[color:var(--color-violet-100)]",
  "bg-[color:var(--color-cyan-100)] text-[color:var(--color-cyan-600)] border-[color:var(--color-cyan-200)]",
  "bg-emerald-50 text-emerald-600 border-emerald-100",
  "bg-amber-50 text-amber-600 border-amber-100",
  "bg-rose-50 text-[color:var(--color-rose-500)] border-rose-100",
  "bg-[color:var(--color-violet-50)] text-[color:var(--color-violet-700)] border-[color:var(--color-violet-100)]",
];

function FeaturesGrid({ t }: { t: Dict }) {
  const feats = [
    { title: t.feat1Title, body: t.feat1Body },
    { title: t.feat2Title, body: t.feat2Body },
    { title: t.feat3Title, body: t.feat3Body },
    { title: t.feat4Title, body: t.feat4Body },
    { title: t.feat5Title, body: t.feat5Body },
    { title: t.feat6Title, body: t.feat6Body },
  ];
  return (
    <section className="space-y-8">
      <SectionHeader
        kicker={t.featuresKicker}
        title={t.featuresTitle}
        subtitle={t.featuresSubtitle}
      />
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {feats.map((f, i) => {
          const Icon = FEATURE_ICON[i];
          return (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, ease: EASE, delay: i * 0.04 }}
              className="rounded-2xl bg-white border border-[color:var(--color-line)] p-5 shadow-[var(--shadow-soft)]"
            >
              <span
                className={`inline-flex items-center justify-center w-10 h-10 rounded-xl border ${FEATURE_ACCENT[i]}`}
              >
                <Icon className="w-4 h-4" strokeWidth={2.4} />
              </span>
              <h3
                className="mt-3 text-base font-bold tracking-tight"
                style={{
                  fontFamily:
                    "var(--font-space-grotesk), system-ui, sans-serif",
                }}
              >
                {f.title}
              </h3>
              <p className="mt-1.5 text-sm text-[color:var(--color-ink-soft)] leading-relaxed">
                {f.body}
              </p>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}

function LearnMore({ t }: { t: Dict }) {
  return (
    <details className="group rounded-2xl border border-[color:var(--color-line)] bg-white/70 backdrop-blur overflow-hidden">
      <summary className="cursor-pointer list-none px-5 py-4 flex items-center justify-between gap-3 select-none">
        <div className="min-w-0">
          <div className="text-sm font-semibold text-[color:var(--color-ink)]">
            {t.learnMoreOpen}
          </div>
          <div className="text-[11px] text-[color:var(--color-ink-muted)] mt-0.5">
            {t.learnMoreHint}
          </div>
        </div>
        <ChevronDown
          className="w-5 h-5 text-[color:var(--color-ink-muted)] transition-transform duration-300 group-open:rotate-180 shrink-0"
          strokeWidth={2.4}
        />
      </summary>
      <div className="px-5 pb-8 pt-4 border-t border-[color:var(--color-line)] space-y-12">
        <LevelsSection t={t} />
        <FeaturesGrid t={t} />
      </div>
    </details>
  );
}

function JourneyStrip({
  t,
  activeIndex,
}: {
  t: Dict;
  activeIndex: number;
}) {
  const steps = [
    { title: t.journeyStep1Title, eta: t.journeyStep1Eta, Icon: Target },
    { title: t.journeyStep2Title, eta: t.journeyStep2Eta, Icon: Brain },
    { title: t.journeyStep3Title, eta: t.journeyStep3Eta, Icon: Sparkles },
    { title: t.journeyStep4Title, eta: t.journeyStep4Eta, Icon: Headphones },
  ];
  return (
    <motion.aside
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE }}
      aria-label={t.journeyKicker}
      className="relative rounded-2xl border border-[color:var(--color-line)] bg-white/85 backdrop-blur p-4 sm:p-5 shadow-[var(--shadow-soft)]"
    >
      <div className="flex items-center justify-between gap-3 mb-3 sm:mb-4">
        <div className="flex items-center gap-2">
          <span className="eyebrow text-[color:var(--color-violet-600)]">
            {t.journeyKicker}
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[color:var(--color-ink-soft)] bg-[color:var(--color-violet-50)] border border-[color:var(--color-violet-100)] px-2.5 py-1 rounded-full">
          <Clock className="w-3 h-3" strokeWidth={2.4} />
          {t.journeyEta}
        </span>
      </div>
      <ol className="grid grid-cols-1 sm:grid-cols-4 gap-2 sm:gap-3">
        {steps.map((s, i) => {
          const active = i === activeIndex;
          const done = i < activeIndex;
          const upcoming = i > activeIndex;
          return (
            <li
              key={s.title}
              aria-current={active ? "step" : undefined}
              className={`relative rounded-xl border px-3 py-2.5 transition-colors ${
                active
                  ? "border-[color:var(--color-violet-300)] bg-[color:var(--color-violet-50)]"
                  : done
                    ? "border-emerald-100 bg-emerald-50/60"
                    : "border-[color:var(--color-line)] bg-white"
              }`}
            >
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center justify-center w-7 h-7 rounded-lg text-[10px] font-bold ${
                    active
                      ? "bg-[color:var(--color-violet-500)] text-white"
                      : done
                        ? "bg-emerald-500 text-white"
                        : "bg-[color:var(--color-line)] text-[color:var(--color-ink-muted)]"
                  }`}
                >
                  <s.Icon className="w-3.5 h-3.5" strokeWidth={2.4} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.16em] text-[color:var(--color-ink-muted)]">
                    <span>{`0${i + 1}`}</span>
                    {active && (
                      <span className="text-[color:var(--color-violet-600)]">
                        · {t.journeyNextHere}
                      </span>
                    )}
                  </div>
                  <div className="text-sm font-semibold text-[color:var(--color-ink)] truncate">
                    {s.title}
                  </div>
                  <div className="text-[11px] text-[color:var(--color-ink-muted)]">
                    {s.eta}
                  </div>
                </div>
              </div>
              {upcoming && i === activeIndex + 1 && (
                <span className="hidden sm:inline-flex absolute -left-2.5 top-1/2 -translate-y-1/2 items-center justify-center w-5 h-5 rounded-full bg-white border border-[color:var(--color-violet-200)] text-[color:var(--color-violet-500)] shadow-[var(--shadow-soft)]">
                  <ChevronRight className="w-3 h-3" strokeWidth={2.6} />
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </motion.aside>
  );
}

