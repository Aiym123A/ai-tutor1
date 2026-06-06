"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, GraduationCap } from "lucide-react";
import { clsx } from "clsx";
import { TUTORS, TUTOR_BY_ID } from "@/lib/tutors";
import { useSession } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import type { TutorId } from "@/types";

interface Props {
  tutorSpeaking?: boolean;
}

export function TutorSwitcher({ tutorSpeaking }: Props) {
  const personalization = useSession((s) => s.personalization);
  const patchPersonalization = useSession((s) => s.patchPersonalization);
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const currentId: TutorId | undefined = personalization?.tutor;
  const current = currentId ? TUTOR_BY_ID[currentId] : undefined;

  // Per-tutor copy for the names — keeps i18n in one place.
  const nameById: Record<TutorId, string> = useMemo(
    () => ({
      bro: t.tutorBroName,
      coach: t.tutorCoachName,
      professor: t.tutorProfessorName,
      sage: t.tutorSageName,
      hype: t.tutorHypeName,
      snark: t.tutorSnarkName,
      gentle: t.tutorGentleName,
      edge: t.tutorEdgeName,
      velvet: t.tutorVelvetName,
    }),
    [t],
  );

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const switchTo = (id: TutorId) => {
    if (id === currentId) {
      setOpen(false);
      return;
    }
    patchPersonalization({
      tutor: id,
      style: TUTOR_BY_ID[id].style,
    });
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative min-w-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-3 min-w-0 rounded-2xl px-1 py-1 -ml-1 hover:bg-white/60 transition-colors group"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        {/* Active tutor avatar */}
        <div className="relative flex-shrink-0">
          {current?.hasImage ? (
            <div
              className="w-11 h-11 rounded-2xl overflow-hidden shadow-[var(--shadow-soft)]"
              style={{
                background: `linear-gradient(135deg, ${current.gradient.from}, ${current.gradient.to})`,
              }}
            >
              <Image
                src={current.image}
                alt=""
                width={44}
                height={60}
                sizes="44px"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: "center top",
                }}
              />
            </div>
          ) : (
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center text-white shadow-[var(--shadow-soft)]"
              style={{
                background: current
                  ? `linear-gradient(135deg, ${current.gradient.from}, ${current.gradient.to})`
                  : "linear-gradient(135deg, var(--color-violet-500), var(--color-cyan-400))",
              }}
            >
              {current?.emoji ? (
                <span className="text-lg leading-none">{current.emoji}</span>
              ) : (
                <GraduationCap className="w-5 h-5" strokeWidth={2.2} />
              )}
            </div>
          )}
          <span
            className={clsx(
              "absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white",
              tutorSpeaking
                ? "bg-[color:var(--color-violet-500)] live-pulse"
                : "bg-emerald-500",
            )}
          />
        </div>

        {/* Tutor name + chevron */}
        <div className="min-w-0 text-left">
          <div className="flex items-center gap-1">
            <div
              className="font-bold text-sm tracking-tight truncate"
              style={{
                fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
              }}
            >
              {current ? nameById[current.id] : t.chatTutor}
            </div>
            <ChevronDown
              className={clsx(
                "w-3.5 h-3.5 text-[color:var(--color-ink-muted)] transition-transform group-hover:text-[color:var(--color-ink-soft)]",
                open && "rotate-180",
              )}
              strokeWidth={2.4}
            />
          </div>
          {current && (
            <div className="text-[11px] text-[color:var(--color-ink-muted)] flex items-center gap-1.5 mt-0.5">
              <span>{current.accent.flag}</span>
              <span className="truncate">{current.accent.label}</span>
            </div>
          )}
        </div>
      </button>

      {/* Dropdown */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="absolute z-30 left-0 top-full mt-2 w-72 surface-card shadow-[var(--shadow-pop)] p-2 overflow-hidden"
            role="menu"
          >
            <div className="text-[10px] uppercase tracking-[0.16em] font-bold text-[color:var(--color-ink-muted)] px-2 py-1.5">
              {t.tutorSwitchHeader}
            </div>
            <div className="max-h-[60vh] overflow-y-auto scrollbar-soft">
              {TUTORS.map((tt) => {
                const active = tt.id === currentId;
                return (
                  <button
                    key={tt.id}
                    type="button"
                    onClick={() => switchTo(tt.id)}
                    role="menuitem"
                    className={clsx(
                      "w-full flex items-center gap-3 px-2 py-2 rounded-xl text-left transition-colors",
                      active
                        ? "bg-[color:var(--color-violet-50)]"
                        : "hover:bg-[color:var(--color-line)]/30",
                    )}
                  >
                    {tt.hasImage ? (
                      <div
                        className="w-9 h-9 rounded-xl overflow-hidden flex-shrink-0"
                        style={{
                          background: `linear-gradient(135deg, ${tt.gradient.from}, ${tt.gradient.to})`,
                        }}
                      >
                        <Image
                          src={tt.image}
                          alt=""
                          width={36}
                          height={50}
                          sizes="36px"
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            objectPosition: "center top",
                          }}
                        />
                      </div>
                    ) : (
                      <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center text-white flex-shrink-0"
                        style={{
                          background: `linear-gradient(135deg, ${tt.gradient.from}, ${tt.gradient.to})`,
                        }}
                      >
                        <span className="text-base leading-none">
                          {tt.emoji}
                        </span>
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-[color:var(--color-ink)] truncate">
                        {nameById[tt.id]}
                      </div>
                      <div className="text-[11px] text-[color:var(--color-ink-muted)] flex items-center gap-1.5">
                        <span>{tt.accent.flag}</span>
                        <span className="truncate">{tt.accent.label}</span>
                      </div>
                    </div>
                    {active && (
                      <Check
                        className="w-4 h-4 text-[color:var(--color-violet-600)] flex-shrink-0"
                        strokeWidth={2.8}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
