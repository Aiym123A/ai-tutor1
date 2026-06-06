"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GraduationCap, User } from "lucide-react";
import { clsx } from "clsx";
import { useI18n } from "@/lib/i18n";

// Per-character typing speed in ms; capped overall by MIN/MAX.
const CHARS_PER_SECOND = 55;
const MIN_TYPING_MS = 900;
const MAX_TYPING_MS = 3500;
const TUTOR_PAUSE_MS = 700;
const USER_PAUSE_MS = 900;
const LOOP_PAUSE_MS = 2800;

type Msg = { role: "user" | "tutor"; text: string };

function typingDuration(text: string): number {
  const ms = (text.length / CHARS_PER_SECOND) * 1000;
  return Math.min(MAX_TYPING_MS, Math.max(MIN_TYPING_MS, ms));
}

export function ChatShowcase() {
  const { t } = useI18n();
  const script = t.showcaseScript;

  const [step, setStep] = useState(0);
  const [typing, setTyping] = useState<"tutor" | "user" | null>(null);
  const scrollerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    let nextTimer: number | undefined;
    let typingTimer: number | undefined;

    function advance() {
      if (cancelled) return;
      if (step >= script.length) {
        // Loop back to start after a pause
        nextTimer = window.setTimeout(() => {
          if (cancelled) return;
          setStep(0);
          setTyping(null);
        }, LOOP_PAUSE_MS);
        return;
      }
      const upcoming = script[step];
      const pause =
        upcoming.role === "tutor" ? TUTOR_PAUSE_MS : USER_PAUSE_MS;

      nextTimer = window.setTimeout(() => {
        if (cancelled) return;
        setTyping(upcoming.role);
        typingTimer = window.setTimeout(() => {
          if (cancelled) return;
          setTyping(null);
          setStep((s) => s + 1);
        }, typingDuration(upcoming.text));
      }, pause);
    }

    advance();
    return () => {
      cancelled = true;
      if (nextTimer) window.clearTimeout(nextTimer);
      if (typingTimer) window.clearTimeout(typingTimer);
    };
  }, [step, script]);

  useEffect(() => {
    if (scrollerRef.current) {
      scrollerRef.current.scrollTop = scrollerRef.current.scrollHeight;
    }
  }, [step, typing]);

  const visible = script.slice(0, step);

  return (
    <section className="grid lg:grid-cols-[1fr_1.05fr] gap-8 lg:gap-12 items-center">
      <motion.div
        initial={{ opacity: 0, x: -12 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="space-y-4"
      >
        <div className="eyebrow text-[color:var(--color-violet-600)]">
          {t.showcaseKicker}
        </div>
        <h2
          className="text-2xl md:text-3xl lg:text-4xl font-bold tracking-tight leading-tight"
          style={{
            fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
          }}
        >
          {t.showcaseTitle}
        </h2>
        <p className="text-base md:text-lg text-[color:var(--color-ink-soft)] leading-relaxed max-w-md">
          {t.showcaseSubtitle}
        </p>
        <div className="flex flex-wrap gap-1.5 pt-1">
          <Chip text="Explain → Example → Check" />
          <Chip text={t.showcaseLive} />
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="relative"
      >
        <div className="surface-card shadow-[var(--shadow-card)] overflow-hidden">
          <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[color:var(--color-line)] bg-gradient-to-r from-white via-[color:var(--color-violet-50)] to-white">
            <div className="flex items-center gap-2.5">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-[var(--shadow-soft)]"
                style={{
                  background:
                    "linear-gradient(135deg, var(--color-violet-500), var(--color-violet-300))",
                }}
              >
                <GraduationCap className="w-4 h-4" strokeWidth={2.2} />
              </div>
              <div>
                <div
                  className="font-bold text-xs tracking-tight"
                  style={{
                    fontFamily:
                      "var(--font-space-grotesk), system-ui, sans-serif",
                  }}
                >
                  AI Tutor
                </div>
                <div className="text-[10px] text-[color:var(--color-ink-muted)] mt-0.5 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 live-pulse" />
                  Live demo
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-rose-300" />
              <span className="w-2 h-2 rounded-full bg-amber-300" />
              <span className="w-2 h-2 rounded-full bg-emerald-300" />
            </div>
          </div>

          <div
            ref={scrollerRef}
            className="h-[320px] sm:h-[360px] overflow-y-auto scrollbar-soft p-4 space-y-3 bg-white"
          >
            <AnimatePresence initial={false}>
              {visible.map((m, i) => (
                <Bubble key={`m-${i}`} msg={m} />
              ))}
              {typing && <TypingBubble key="typing" role={typing} />}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

function Chip({ text }: { text: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[color:var(--color-violet-50)] border border-[color:var(--color-violet-100)] text-[10px] font-bold uppercase tracking-wider text-[color:var(--color-violet-600)]">
      {text}
    </span>
  );
}

function Bubble({ msg }: { msg: Msg }) {
  const isTutor = msg.role === "tutor";
  return (
    <motion.div
      initial={{ opacity: 0, y: 6, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className={clsx(
        "flex gap-2 items-end",
        isTutor ? "justify-start" : "justify-end",
      )}
    >
      {isTutor && <Avatar role="tutor" />}
      <div
        className={clsx(
          "max-w-[78%] rounded-2xl px-3 py-2 text-[13px] leading-relaxed whitespace-pre-wrap break-words",
          isTutor
            ? "bg-white border border-[color:var(--color-line)] text-[color:var(--color-ink)] shadow-[var(--shadow-soft)] rounded-bl-md"
            : "text-white rounded-br-md shadow-[var(--shadow-soft)]",
        )}
        style={
          !isTutor
            ? {
                background:
                  "linear-gradient(135deg, var(--color-violet-500) 0%, var(--color-violet-600) 100%)",
              }
            : undefined
        }
      >
        {msg.text}
      </div>
      {!isTutor && <Avatar role="user" />}
    </motion.div>
  );
}

function TypingBubble({ role }: { role: "tutor" | "user" }) {
  const isTutor = role === "tutor";
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 6 }}
      transition={{ duration: 0.2 }}
      className={clsx(
        "flex gap-2 items-end",
        isTutor ? "justify-start" : "justify-end",
      )}
    >
      {isTutor && <Avatar role="tutor" />}
      <div
        className={clsx(
          "rounded-2xl px-3 py-2.5 flex items-center gap-1.5 shadow-[var(--shadow-soft)]",
          isTutor
            ? "bg-white border border-[color:var(--color-line)] rounded-bl-md"
            : "rounded-br-md",
        )}
        style={
          !isTutor
            ? {
                background:
                  "linear-gradient(135deg, var(--color-violet-500) 0%, var(--color-violet-600) 100%)",
              }
            : undefined
        }
      >
        <span
          className={clsx(
            "typing-dot",
            !isTutor && "!bg-white/70",
          )}
        />
        <span
          className={clsx(
            "typing-dot",
            !isTutor && "!bg-white/70",
          )}
        />
        <span
          className={clsx(
            "typing-dot",
            !isTutor && "!bg-white/70",
          )}
        />
      </div>
      {!isTutor && <Avatar role="user" />}
    </motion.div>
  );
}

function Avatar({ role }: { role: "tutor" | "user" }) {
  const tutor = role === "tutor";
  return (
    <div
      className="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-white"
      style={{
        background: tutor
          ? "linear-gradient(135deg, var(--color-violet-500), var(--color-violet-300))"
          : "linear-gradient(135deg, var(--color-ink), #2a2354)",
      }}
    >
      {tutor ? (
        <GraduationCap className="w-3.5 h-3.5" strokeWidth={2.2} />
      ) : (
        <User className="w-3 h-3" strokeWidth={2.4} />
      )}
    </div>
  );
}
