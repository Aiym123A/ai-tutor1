"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Mail, Sparkles, X, Check } from "lucide-react";
import { useSession } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import type { CapturedLead } from "@/types";

interface Props {
  open: boolean;
  onClose: () => void;
  source?: "modal" | "manual";
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+\d][\d\s\-()]{7,}$/;

export function LeadCaptureModal({ open, onClose, source = "modal" }: Props) {
  const { t } = useI18n();
  const level = useSession((s) => s.level);
  const personalization = useSession((s) => s.personalization);
  const setCapturedLead = useSession((s) => s.setCapturedLead);

  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleClose = () => {
    setError(null);
    setSubmitting(false);
    setSuccess(false);
    onClose();
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // handleClose is stable for this lifetime; intentionally not in deps
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const submit = async () => {
    const trimmedName = name.trim();
    const trimmedContact = contact.trim();
    const isValidContact =
      EMAIL_RE.test(trimmedContact) || PHONE_RE.test(trimmedContact);
    if (!trimmedName || !isValidContact) {
      setError(t.leadError);
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          contact: trimmedContact,
          level,
          tutor: personalization?.tutor ?? null,
          goal: personalization?.goal ?? null,
          source,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; lead?: CapturedLead; error?: string };
      if (!res.ok || !data.ok || !data.lead) {
        throw new Error(data.error || "Failed to save lead");
      }
      setCapturedLead(data.lead);
      setSuccess(true);
      window.setTimeout(() => handleClose(), 1800);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Network error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-[color:var(--color-ink)]/30 backdrop-blur-sm"
          onClick={handleClose}
        >
          <motion.div
            initial={{ y: 28, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 20, opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="surface-card shadow-[var(--shadow-pop)] w-full max-w-md p-6 md:p-7 relative overflow-hidden"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div
              aria-hidden
              className="absolute top-0 left-0 right-0 h-1"
              style={{
                background:
                  "linear-gradient(90deg, var(--color-violet-500), var(--color-cyan-500))",
              }}
            />

            <button
              type="button"
              onClick={handleClose}
              aria-label={t.leadDismiss}
              className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center text-[color:var(--color-ink-muted)] hover:bg-[color:var(--color-line)]/40 hover:text-[color:var(--color-ink)] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {!success ? (
              <>
                <div className="flex items-center gap-2">
                  <span className="w-9 h-9 rounded-xl bg-[color:var(--color-violet-50)] border border-[color:var(--color-violet-100)] flex items-center justify-center text-[color:var(--color-violet-600)]">
                    <Sparkles className="w-4 h-4" strokeWidth={2.4} />
                  </span>
                  <div className="eyebrow text-[color:var(--color-violet-600)]">
                    {t.leadOpen}
                  </div>
                </div>

                <h2
                  className="mt-3 text-xl md:text-2xl font-bold tracking-tight text-[color:var(--color-ink)]"
                  style={{
                    fontFamily:
                      "var(--font-space-grotesk), system-ui, sans-serif",
                  }}
                >
                  {t.leadTitle}
                </h2>
                <p className="mt-2 text-sm text-[color:var(--color-ink-soft)] leading-relaxed">
                  {t.leadSubtitle}
                </p>

                <div className="mt-5 space-y-3">
                  <Field
                    label={t.leadNameLabel}
                    value={name}
                    onChange={setName}
                    placeholder={t.leadNamePlaceholder}
                    autoFocus
                  />
                  <Field
                    label={t.leadContactLabel}
                    value={contact}
                    onChange={setContact}
                    placeholder={t.leadContactPlaceholder}
                    icon={<Mail className="w-3.5 h-3.5" />}
                    hint={t.leadContactHint}
                  />
                </div>

                {error && (
                  <div className="mt-3 text-xs text-[color:var(--color-rose-500)]">
                    {error}
                  </div>
                )}

                <div className="mt-5 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="text-sm font-semibold text-[color:var(--color-ink-soft)] hover:text-[color:var(--color-ink)] transition-colors"
                  >
                    {t.leadDismiss}
                  </button>
                  <motion.button
                    type="button"
                    onClick={submit}
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[var(--radius-button)] text-white font-semibold shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-pop)] transition-shadow disabled:opacity-60"
                    style={{
                      background:
                        "linear-gradient(135deg, var(--color-violet-500) 0%, var(--color-violet-600) 60%, var(--color-cyan-500) 140%)",
                    }}
                  >
                    {submitting ? "…" : t.leadSubmit}
                  </motion.button>
                </div>
              </>
            ) : (
              <div className="text-center py-4">
                <motion.div
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 220, damping: 14 }}
                  className="mx-auto w-12 h-12 rounded-full bg-gradient-to-br from-[color:var(--color-violet-500)] to-[color:var(--color-cyan-500)] flex items-center justify-center text-white shadow-[var(--shadow-soft)]"
                >
                  <Check className="w-6 h-6" strokeWidth={3} />
                </motion.div>
                <h2
                  className="mt-4 text-xl font-bold tracking-tight text-[color:var(--color-ink)]"
                  style={{
                    fontFamily:
                      "var(--font-space-grotesk), system-ui, sans-serif",
                  }}
                >
                  {t.leadSuccess}
                </h2>
                <p className="mt-2 text-sm text-[color:var(--color-ink-soft)]">
                  {t.leadSuccessBody}
                </p>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  icon,
  hint,
  autoFocus,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  icon?: React.ReactNode;
  hint?: string;
  autoFocus?: boolean;
}) {
  return (
    <label className="block">
      <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[color:var(--color-ink-muted)]">
        {label}
      </div>
      <div className="mt-1 flex items-center gap-2 rounded-xl border border-[color:var(--color-line)] bg-white focus-within:border-[color:var(--color-violet-400)] focus-within:ring-2 focus-within:ring-[color:var(--color-violet-200)] px-3 py-2 transition-all">
        {icon && (
          <span className="text-[color:var(--color-ink-muted)]">{icon}</span>
        )}
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoFocus={autoFocus}
          className="flex-1 bg-transparent text-sm text-[color:var(--color-ink)] placeholder:text-[color:var(--color-ink-muted)] focus:outline-none"
        />
      </div>
      {hint && (
        <div className="mt-1 text-[11px] text-[color:var(--color-ink-muted)]">
          {hint}
        </div>
      )}
    </label>
  );
}
