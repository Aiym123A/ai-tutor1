"use client";

import { memo } from "react";
import { motion } from "framer-motion";
import { GraduationCap, User } from "lucide-react";
import { clsx } from "clsx";
import type { ChatMessage } from "@/types";

interface Props {
  message: ChatMessage;
}

function MessageBubbleInner({ message }: Props) {
  const isTutor = message.role === "tutor";
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className={clsx(
        "flex gap-2.5 sm:gap-3 items-end",
        isTutor ? "justify-start" : "justify-end",
      )}
    >
      {isTutor && <Avatar role="tutor" />}
      <div
        className={clsx(
          "max-w-[82%] sm:max-w-[78%] rounded-2xl px-4 py-3 text-[15px] leading-relaxed whitespace-pre-wrap break-words",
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
        {message.content}
      </div>
      {!isTutor && <Avatar role="user" />}
    </motion.div>
  );
}

export const MessageBubble = memo(
  MessageBubbleInner,
  (prev, next) =>
    prev.message.id === next.message.id &&
    prev.message.content === next.message.content,
);

function Avatar({ role }: { role: "tutor" | "user" }) {
  const tutor = role === "tutor";
  return (
    <div
      className={clsx(
        "flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-white",
        tutor ? "shadow-[var(--shadow-soft)]" : "",
      )}
      style={{
        background: tutor
          ? "linear-gradient(135deg, var(--color-violet-500), var(--color-cyan-400))"
          : "linear-gradient(135deg, var(--color-ink), #2a2354)",
      }}
    >
      {tutor ? (
        <GraduationCap className="w-4.5 h-4.5" strokeWidth={2.2} />
      ) : (
        <User className="w-4 h-4" strokeWidth={2.4} />
      )}
    </div>
  );
}

export function TypingBubble() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 6 }}
      transition={{ duration: 0.2 }}
      className="flex gap-2.5 sm:gap-3 items-end justify-start"
    >
      <Avatar role="tutor" />
      <div className="bg-white border border-[color:var(--color-line)] shadow-[var(--shadow-soft)] rounded-2xl rounded-bl-md px-4 py-3 flex items-center gap-1.5">
        <span className="typing-dot" />
        <span className="typing-dot" />
        <span className="typing-dot" />
        <span className="sr-only">Tutor is thinking…</span>
      </div>
    </motion.div>
  );
}
