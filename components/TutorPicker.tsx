"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Pause,
  Play,
  Sparkles,
} from "lucide-react";
import { clsx } from "clsx";
import { TUTORS, TUTOR_BY_ID } from "@/lib/tutors";
import { useI18n } from "@/lib/i18n";
import {
  isElevenLabsAvailable,
  speakWithElevenLabs,
  stopElevenLabsAudio,
} from "@/lib/voice";
import type { TutorId } from "@/types";

interface Props {
  value: TutorId;
  recommended: TutorId;
  onChange: (id: TutorId) => void;
}

interface TutorCopy {
  name: string;
  tagline: string;
  desc: string;
  tags: string[];
}

export function TutorPicker({ value, recommended, onChange }: Props) {
  const { t } = useI18n();

  const copy: Record<TutorId, TutorCopy> = useMemo(
    () => ({
      bro: {
        name: t.tutorBroName,
        tagline: t.tutorBroTagline,
        desc: t.tutorBroDesc,
        tags: t.tutorBroTags,
      },
      coach: {
        name: t.tutorCoachName,
        tagline: t.tutorCoachTagline,
        desc: t.tutorCoachDesc,
        tags: t.tutorCoachTags,
      },
      professor: {
        name: t.tutorProfessorName,
        tagline: t.tutorProfessorTagline,
        desc: t.tutorProfessorDesc,
        tags: t.tutorProfessorTags,
      },
      sage: {
        name: t.tutorSageName,
        tagline: t.tutorSageTagline,
        desc: t.tutorSageDesc,
        tags: t.tutorSageTags,
      },
      hype: {
        name: t.tutorHypeName,
        tagline: t.tutorHypeTagline,
        desc: t.tutorHypeDesc,
        tags: t.tutorHypeTags,
      },
      snark: {
        name: t.tutorSnarkName,
        tagline: t.tutorSnarkTagline,
        desc: t.tutorSnarkDesc,
        tags: t.tutorSnarkTags,
      },
      gentle: {
        name: t.tutorGentleName,
        tagline: t.tutorGentleTagline,
        desc: t.tutorGentleDesc,
        tags: t.tutorGentleTags,
      },
      edge: {
        name: t.tutorEdgeName,
        tagline: t.tutorEdgeTagline,
        desc: t.tutorEdgeDesc,
        tags: t.tutorEdgeTags,
      },
      velvet: {
        name: t.tutorVelvetName,
        tagline: t.tutorVelvetTagline,
        desc: t.tutorVelvetDesc,
        tags: t.tutorVelvetTags,
      },
    }),
    [t],
  );

  const index = Math.max(
    0,
    TUTORS.findIndex((x) => x.id === value),
  );
  const current = TUTORS[index];

  // Voice preview — one preview at a time across the picker. `previewingId`
  // tracks which tutor's sample is currently fetching or playing; switching
  // to a different tutor (or this one again while playing) stops the audio
  // immediately so the picker stays responsive.
  const [previewingId, setPreviewingId] = useState<TutorId | null>(null);
  const [previewState, setPreviewState] = useState<"idle" | "loading" | "playing">(
    "idle",
  );
  const [ttsConfigured, setTtsConfigured] = useState<boolean>(false);
  useEffect(() => {
    void isElevenLabsAvailable().then(setTtsConfigured);
  }, []);
  // Stop any sample if the user navigates away from this stage.
  useEffect(() => () => stopElevenLabsAudio(), []);
  // Stop the sample whenever the currently shown tutor changes (carousel
  // navigation, dot click) — otherwise the previous voice keeps playing
  // over a new card and feels broken.
  useEffect(() => {
    if (previewingId && previewingId !== current.id) {
      stopElevenLabsAudio();
      setPreviewingId(null);
      setPreviewState("idle");
    }
    // We intentionally only react to `current.id` here; previewingId is
    // mutated within this same effect on purpose.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current.id]);

  const playPreview = useCallback(async (tutor: (typeof TUTORS)[number]) => {
    // Toggle off if the same tutor's sample is already playing/loading.
    if (previewingId === tutor.id) {
      stopElevenLabsAudio();
      setPreviewingId(null);
      setPreviewState("idle");
      return;
    }
    stopElevenLabsAudio();
    setPreviewingId(tutor.id);
    setPreviewState("loading");
    const ok = await speakWithElevenLabs(tutor.voiceSample, {
      voiceId: tutor.elevenLabsVoiceId,
      onEnd: () => {
        setPreviewingId((cur) => (cur === tutor.id ? null : cur));
        setPreviewState("idle");
      },
    });
    if (!ok) {
      setPreviewingId(null);
      setPreviewState("idle");
      return;
    }
    setPreviewState("playing");
  }, [previewingId]);

  const go = useCallback(
    (delta: number) => {
      const n = (index + delta + TUTORS.length) % TUTORS.length;
      onChange(TUTORS[n].id);
    },
    [index, onChange],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  const recommendedDef = TUTOR_BY_ID[recommended];
  const recommendedName = copy[recommended].name;

  return (
    <div className="w-full">
      {/* Header */}
      <div className="text-center">
        <h2
          className="text-2xl md:text-3xl font-bold tracking-tight text-[color:var(--color-ink)]"
          style={{
            fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
          }}
        >
          {t.tutorPickTitle}
        </h2>
        <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-[color:var(--color-ink-soft)]">
          <Sparkles
            className="w-3.5 h-3.5"
            style={{ color: recommendedDef.gradient.from }}
          />
          {t.tutorPickSubtitle(recommendedName)}
        </p>
      </div>

      {/* Carousel stage — 3D coverflow drum */}
      <div className="relative mt-6 md:mt-8 select-none">
        {/* Soft ambient background that takes the current tutor's halo color */}
        <div
          aria-hidden
          className="absolute inset-0 mx-auto max-w-3xl rounded-[40px] pointer-events-none transition-colors duration-700"
          style={{
            background: `radial-gradient(60% 55% at 50% 50%, ${current.haloFrom} 0%, ${current.haloTo} 45%, transparent 78%)`,
            filter: "blur(12px)",
            opacity: 0.7,
          }}
        />

        <div className="relative flex items-center justify-center px-2">
          {/* Left arrow */}
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label={t.tutorPrev}
            className="absolute left-1 md:left-4 z-30 w-10 h-10 md:w-11 md:h-11 rounded-full bg-white/95 border border-[color:var(--color-line)] shadow-[var(--shadow-soft)] flex items-center justify-center text-[color:var(--color-ink-soft)] hover:text-[color:var(--color-violet-600)] hover:border-[color:var(--color-violet-300)] transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* 3D drum container */}
          <div
            className="relative w-full h-[420px] md:h-[460px]"
            style={{
              perspective: "1400px",
              perspectiveOrigin: "50% 55%",
            }}
          >
            <div
              className="absolute inset-0 flex items-center justify-center"
              style={{ transformStyle: "preserve-3d" }}
            >
              {TUTORS.map((tt, i) => {
                const offset = circularOffset(i, index, TUTORS.length);
                const abs = Math.abs(offset);
                // Hide far cards so the drum stays clean.
                if (abs > 2) return null;
                const isCenter = offset === 0;
                // 3D placement on a virtual cylinder.
                const translateX = offset * 160; // px
                const translateZ = -abs * 180; // recede side cards
                const rotateY = offset * -32; // turn toward the viewer at center
                const scale = 1 - abs * 0.05;
                const opacity = isCenter ? 1 : abs === 1 ? 0.65 : 0.25;
                return (
                  <motion.button
                    key={tt.id}
                    type="button"
                    onClick={() => onChange(tt.id)}
                    aria-label={copy[tt.id].name}
                    initial={false}
                    animate={{
                      x: translateX,
                      z: translateZ,
                      rotateY,
                      scale,
                      opacity,
                    }}
                    transition={{
                      duration: 0.55,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    style={{
                      position: "absolute",
                      transformStyle: "preserve-3d",
                      transformOrigin: "50% 50%",
                      cursor: isCenter ? "default" : "pointer",
                      pointerEvents: abs > 1 ? "none" : "auto",
                      zIndex: 20 - abs,
                      filter: isCenter
                        ? "none"
                        : `blur(${abs === 2 ? 1.8 : 0.4}px)`,
                    }}
                  >
                    <Avatar tutor={tt} size={260} float={isCenter} />
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Right arrow */}
          <button
            type="button"
            onClick={() => go(1)}
            aria-label={t.tutorNext}
            className="absolute right-1 md:right-4 z-30 w-10 h-10 md:w-11 md:h-11 rounded-full bg-white/95 border border-[color:var(--color-line)] shadow-[var(--shadow-soft)] flex items-center justify-center text-[color:var(--color-ink-soft)] hover:text-[color:var(--color-violet-600)] hover:border-[color:var(--color-violet-300)] transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Dots */}
      <div className="mt-5 flex items-center justify-center gap-1.5">
        {TUTORS.map((tt, i) => (
          <button
            key={tt.id}
            type="button"
            onClick={() => onChange(tt.id)}
            aria-label={copy[tt.id].name}
            className={clsx(
              "h-1.5 rounded-full transition-all duration-300",
              i === index
                ? "w-6 bg-[color:var(--color-violet-500)]"
                : "w-1.5 bg-[color:var(--color-line-strong)]/60 hover:bg-[color:var(--color-violet-300)]",
            )}
          />
        ))}
      </div>

      {/* Info card */}
      <div className="mt-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="surface-card shadow-[var(--shadow-soft)] p-5 md:p-6 relative overflow-hidden"
          >
            {/* Accent stripe matching tutor gradient */}
            <div
              aria-hidden
              className="absolute top-0 left-0 right-0 h-1"
              style={{
                background: `linear-gradient(90deg, ${current.gradient.from}, ${current.gradient.to})`,
              }}
            />
            <div className="grid md:grid-cols-[1fr_auto] gap-5 md:gap-8">
              <div className="min-w-0">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="text-2xl">{current.emoji}</span>
                  <h3
                    className="text-2xl md:text-3xl font-bold text-[color:var(--color-ink)] leading-none"
                    style={{
                      fontFamily:
                        "var(--font-space-grotesk), system-ui, sans-serif",
                    }}
                  >
                    {copy[current.id].name}
                  </h3>
                  {current.id === recommended && (
                    <span
                      className="ml-1 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.14em] px-2 py-0.5 rounded-full"
                      style={{
                        color: current.gradient.from,
                        background: `${current.gradient.from}1a`,
                      }}
                    >
                      <Sparkles className="w-3 h-3" />
                      {t.tutorRecommendedBadge}
                    </span>
                  )}
                </div>
                <div className="mt-2 flex items-center gap-2 flex-wrap">
                  <span className="eyebrow text-[color:var(--color-ink-muted)]">
                    {copy[current.id].tagline}
                  </span>
                  <span
                    className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.14em] px-2 py-0.5 rounded-full bg-white border border-[color:var(--color-line)] text-[color:var(--color-ink-soft)]"
                    title={`Accent: ${current.accent.label}`}
                  >
                    <span className="text-sm leading-none">
                      {current.accent.flag}
                    </span>
                    {current.accent.label}
                  </span>
                  {ttsConfigured && (
                    <button
                      type="button"
                      onClick={() => void playPreview(current)}
                      aria-label={
                        previewingId === current.id
                          ? t.tutorPreviewStop
                          : t.tutorPreviewPlay
                      }
                      className={clsx(
                        "inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] px-2.5 py-1 rounded-full transition-all border",
                        previewingId === current.id
                          ? "bg-[color:var(--color-violet-500)] text-white border-transparent shadow-[var(--shadow-soft)]"
                          : "bg-white border-[color:var(--color-violet-200)] text-[color:var(--color-violet-700)] hover:border-[color:var(--color-violet-400)] hover:bg-[color:var(--color-violet-50)]",
                      )}
                    >
                      {previewingId === current.id &&
                      previewState === "loading" ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : previewingId === current.id ? (
                        <Pause className="w-3 h-3" />
                      ) : (
                        <Play className="w-3 h-3" />
                      )}
                      {previewingId === current.id
                        ? previewState === "loading"
                          ? t.tutorPreviewLoading
                          : t.tutorPreviewStop
                        : t.tutorPreviewPlay}
                    </button>
                  )}
                </div>
                <p className="mt-3 text-sm md:text-[15px] text-[color:var(--color-ink-soft)] leading-relaxed">
                  {copy[current.id].desc}
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {copy[current.id].tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold"
                      style={{
                        color: current.gradient.from,
                        background: `${current.gradient.from}14`,
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Stats */}
              <div className="md:w-56 flex flex-col gap-3 self-center">
                <StatBar
                  label={t.tutorStatHumor}
                  value={current.stats.humor}
                  from={current.gradient.from}
                  to={current.gradient.to}
                />
                <StatBar
                  label={t.tutorStatDepth}
                  value={current.stats.depth}
                  from={current.gradient.from}
                  to={current.gradient.to}
                />
                <StatBar
                  label={t.tutorStatStrictness}
                  value={current.stats.strictness}
                  from={current.gradient.from}
                  to={current.gradient.to}
                />
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

// Shortest signed distance from `i` to `current` on a circular track of `total`
// items — used to place tutors on the 3D drum without a discontinuity at the
// wrap point.
function circularOffset(i: number, current: number, total: number): number {
  let d = i - current;
  if (d > total / 2) d -= total;
  if (d < -total / 2) d += total;
  return d;
}

function Avatar({
  tutor,
  size,
  float,
}: {
  tutor: (typeof TUTORS)[number];
  size: number;
  float: boolean;
}) {
  // Source renders are ~3:4 portraits — give the container portrait proportions
  // so the figure isn't cropped and floats inside its own halo. For tutors
  // without an image yet, fall back to a circular gradient disc with the emoji.
  const hasImage = tutor.hasImage;
  const width = size;
  const height = hasImage ? Math.round(size * 1.35) : size;

  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width, height }}
    >
      {/* Soft radial halo behind the figure */}
      <div
        aria-hidden
        className="absolute left-1/2 -translate-x-1/2"
        style={{
          width: Math.round(width * 1.15),
          height: Math.round(width * 1.15),
          top: hasImage ? Math.round(height * 0.18) : 0,
          background: `radial-gradient(circle at 50% 50%, ${tutor.haloFrom} 0%, ${tutor.haloTo} 45%, transparent 72%)`,
          filter: "blur(6px)",
        }}
      />
      <motion.div
        animate={float ? { y: [0, -6, 0] } : undefined}
        transition={
          float
            ? { duration: 4.5, repeat: Infinity, ease: "easeInOut" }
            : undefined
        }
        className="relative"
        style={{
          width,
          height,
          filter: "drop-shadow(0 18px 28px rgba(67, 38, 184, 0.22))",
        }}
      >
        {hasImage ? (
          <Image
            src={tutor.image}
            alt=""
            fill
            priority={float}
            sizes={`${width}px`}
            style={{
              objectFit: "contain",
              objectPosition: "center bottom",
            }}
          />
        ) : (
          <div
            className="rounded-full flex items-center justify-center overflow-hidden"
            style={{
              width: size,
              height: size,
              background: `radial-gradient(circle at 30% 28%, rgba(255,255,255,0.6) 0%, transparent 35%), linear-gradient(135deg, ${tutor.gradient.from} 0%, ${tutor.gradient.to} 100%)`,
              boxShadow:
                "0 18px 28px rgba(67, 38, 184, 0.2), inset 0 -8px 24px rgba(0,0,0,0.08)",
            }}
          >
            <span
              style={{
                fontSize: Math.round(size * 0.6),
                lineHeight: 1,
                filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.18))",
              }}
            >
              {tutor.emoji}
            </span>
          </div>
        )}
      </motion.div>
    </div>
  );
}

function StatBar({
  label,
  value,
  from,
  to,
}: {
  label: string;
  value: number;
  from: string;
  to: string;
}) {
  return (
    <div>
      <div className="flex items-center justify-between text-[11px] font-semibold">
        <span className="text-[color:var(--color-ink-soft)]">{label}</span>
        <span className="text-[color:var(--color-ink)] tabular-nums">
          {value}%
        </span>
      </div>
      <div className="mt-1 h-1.5 rounded-full bg-[color:var(--color-line)]/70 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="h-full rounded-full"
          style={{
            background: `linear-gradient(90deg, ${from}, ${to})`,
          }}
        />
      </div>
    </div>
  );
}
