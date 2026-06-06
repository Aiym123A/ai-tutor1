"use client";

import { clsx } from "clsx";
import { Languages } from "lucide-react";
import { useI18n, LANG_LABEL, type Lang } from "@/lib/i18n";

const ORDER: Lang[] = ["en", "ru", "kz"];

export function LangToggle({ compact = true }: { compact?: boolean }) {
  const { lang, setLang } = useI18n();
  const current = ORDER.indexOf(lang);
  const next: Lang = ORDER[(current + 1) % ORDER.length];

  return (
    <button
      type="button"
      onClick={() => setLang(next)}
      aria-label="Toggle UI language"
      title={`Switch to ${LANG_LABEL[next]}`}
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-full bg-white border border-[color:var(--color-line)] hover:border-[color:var(--color-violet-300)] transition-colors font-semibold",
        compact ? "px-2.5 py-1 text-[11px]" : "px-3 py-1.5 text-xs",
      )}
    >
      <Languages
        className={compact ? "w-3 h-3" : "w-3.5 h-3.5"}
        strokeWidth={2.4}
      />
      <span className="text-[color:var(--color-violet-600)]">
        {LANG_LABEL[lang]}
      </span>
      <span className="text-[color:var(--color-ink-muted)]">→</span>
      <span className="text-[color:var(--color-ink-muted)]">
        {LANG_LABEL[next]}
      </span>
    </button>
  );
}
