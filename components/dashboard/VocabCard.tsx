"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Volume2, BookMarked } from "lucide-react";
import { useSession } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { isSpeechSynthesisSupported, speakSmart } from "@/lib/voice";

export function VocabCard() {
  const vocab = useSession((s) => s.bankedVocab);
  const ttsProvider = useSession((s) => s.ttsProvider);
  const ttsSupported = isSpeechSynthesisSupported();
  const recent = vocab.slice(-8).reverse();
  const { t } = useI18n();

  return (
    <div className="surface-card shadow-[var(--shadow-soft)] p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-[color:var(--color-cyan-100)] border border-[color:var(--color-cyan-200)] flex items-center justify-center text-[color:var(--color-cyan-600)]">
            <BookMarked className="w-3.5 h-3.5" strokeWidth={2.4} />
          </span>
          <div className="eyebrow text-[color:var(--color-ink-muted)]">
            {t.dashVocab}
          </div>
        </div>
        <span className="text-[11px] font-bold text-[color:var(--color-ink)] tabular-nums">
          {vocab.length}
        </span>
      </div>

      {recent.length === 0 ? (
        <p className="mt-3 text-xs text-[color:var(--color-ink-muted)] italic">
          {t.dashVocabEmpty}
        </p>
      ) : (
        <ul className="mt-3 space-y-1.5">
          <AnimatePresence initial={false}>
            {recent.map((w) => (
              <motion.li
                key={`${w.word}-${w.addedAt}`}
                layout
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="flex items-start gap-2 px-2.5 py-1.5 rounded-lg bg-white border border-[color:var(--color-line)]"
              >
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-semibold text-[color:var(--color-ink)] leading-tight">
                    {w.word}
                  </div>
                  {w.hint && (
                    <div className="text-[10px] text-[color:var(--color-ink-muted)] leading-snug mt-0.5 truncate">
                      {w.hint}
                    </div>
                  )}
                </div>
                {ttsSupported && (
                  <button
                    type="button"
                    onClick={() =>
                      void speakSmart(w.word, {
                        lang: "en-US",
                        rate: 0.9,
                        preferElevenLabs: ttsProvider === "elevenlabs",
                      })
                    }
                    aria-label={`Pronounce ${w.word}`}
                    className="flex-shrink-0 w-6 h-6 rounded-md bg-[color:var(--color-cyan-100)] text-[color:var(--color-cyan-600)] flex items-center justify-center hover:bg-[color:var(--color-cyan-200)] transition-colors"
                  >
                    <Volume2 className="w-3 h-3" strokeWidth={2.4} />
                  </button>
                )}
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}
