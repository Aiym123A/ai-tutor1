"use client";

import { useState, KeyboardEvent, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Sparkles, Loader2 } from "lucide-react";
import { clsx } from "clsx";

interface Props {
  onSend: (text: string) => void;
  disabled?: boolean;
  placeholder?: string;
  suggestions?: string[];
}

export function ChatInput({ onSend, disabled, placeholder, suggestions }: Props) {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 160)}px`;
    }
  }, [value]);

  const submit = () => {
    const trimmed = value.trim();
    if (!trimmed) {
      setError("Type a question first.");
      return;
    }
    if (trimmed.length < 2) {
      setError("That's too short — give the tutor something to work with.");
      return;
    }
    setError(null);
    onSend(trimmed);
    setValue("");
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  const isEmpty = !value.trim();

  return (
    <div className="space-y-2.5">
      <AnimatePresence>
        {suggestions && suggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            className="flex flex-wrap gap-2"
          >
            {suggestions.map((s, i) => (
              <motion.button
                key={s}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 + i * 0.05 }}
                whileHover={{ y: -1 }}
                type="button"
                onClick={() => {
                  if (disabled) return;
                  onSend(s);
                }}
                disabled={disabled}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[color:var(--color-line)] text-xs font-medium text-[color:var(--color-ink-soft)] hover:border-[color:var(--color-violet-300)] hover:bg-[color:var(--color-violet-50)] hover:text-[color:var(--color-violet-600)] transition-colors disabled:opacity-50 shadow-[var(--shadow-soft)]"
              >
                <Sparkles className="w-3 h-3 text-[color:var(--color-cyan-500)]" />
                {s}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        layout
        className={clsx(
          "bg-white rounded-2xl border-2 flex items-end gap-2 p-2 transition-all duration-200",
          error
            ? "border-rose-200 shadow-[0_0_0_4px_rgba(244,63,94,0.08)]"
            : "border-[color:var(--color-line)] focus-within:border-[color:var(--color-violet-300)] focus-within:shadow-[var(--shadow-glow)]",
        )}
      >
        <textarea
          ref={textareaRef}
          rows={1}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            if (error) setError(null);
          }}
          onKeyDown={onKeyDown}
          placeholder={
            placeholder ?? "Ask anything about Present Perfect or Past Simple…"
          }
          disabled={disabled}
          className="flex-1 resize-none bg-transparent px-3 py-2.5 text-[15px] placeholder:text-[color:var(--color-ink-muted)] focus:outline-none disabled:opacity-50 max-h-40 leading-relaxed [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        />
        <motion.button
          whileHover={{ scale: disabled || isEmpty ? 1 : 1.05 }}
          type="button"
          onClick={submit}
          disabled={disabled || isEmpty}
          aria-label="Send message"
          className={clsx(
            "flex-shrink-0 w-11 h-11 rounded-xl flex items-center justify-center font-semibold transition-all",
            disabled || isEmpty
              ? "bg-[color:var(--color-line)] text-[color:var(--color-ink-muted)]"
              : "text-white shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-pop)]",
          )}
          style={
            !disabled && !isEmpty
              ? {
                  background:
                    "linear-gradient(135deg, var(--color-violet-500) 0%, var(--color-violet-600) 100%)",
                }
              : undefined
          }
        >
          {disabled ? (
            <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2.4} />
          ) : (
            <Send className="w-4 h-4" strokeWidth={2.4} />
          )}
        </motion.button>
      </motion.div>

      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="text-xs text-[color:var(--color-rose-500)] px-1"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>

      <p className="text-[11px] text-[color:var(--color-ink-muted)] px-1">
        <kbd className="font-mono text-[10px] bg-[color:var(--color-violet-50)] text-[color:var(--color-violet-700)] px-1.5 py-0.5 rounded border border-[color:var(--color-violet-100)]">
          Enter
        </kbd>{" "}
        to send ·{" "}
        <kbd className="font-mono text-[10px] bg-[color:var(--color-violet-50)] text-[color:var(--color-violet-700)] px-1.5 py-0.5 rounded border border-[color:var(--color-violet-100)]">
          Shift + Enter
        </kbd>{" "}
        for newline
      </p>
    </div>
  );
}
