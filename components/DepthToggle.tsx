"use client";

import { clsx } from "clsx";
import { Zap, Telescope } from "lucide-react";
import type { LearningDepth } from "@/types";

interface Props {
  value: LearningDepth;
  onChange: (v: LearningDepth) => void;
  compact?: boolean;
}

export function DepthToggle({ value, onChange, compact }: Props) {
  return (
    <div
      className={clsx(
        "inline-flex bg-white border border-[color:var(--color-line)] rounded-full p-0.5 shadow-[var(--shadow-soft)]",
        compact ? "text-xs" : "text-sm",
      )}
      role="tablist"
      aria-label="Answer depth"
    >
      <Option
        active={value === "quick"}
        onClick={() => onChange("quick")}
        Icon={Zap}
        label="Quick"
        title="Short, get-to-the-point replies"
      />
      <Option
        active={value === "deep"}
        onClick={() => onChange("deep")}
        Icon={Telescope}
        label="Deep"
        title="Longer answers — explain the WHY"
      />
    </div>
  );
}

function Option({
  active,
  onClick,
  Icon,
  label,
  title,
}: {
  active: boolean;
  onClick: () => void;
  Icon: typeof Zap;
  label: string;
  title: string;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      title={title}
      onClick={onClick}
      className={clsx(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-semibold transition-colors",
        active
          ? "bg-[color:var(--color-violet-500)] text-white shadow-[var(--shadow-soft)]"
          : "text-[color:var(--color-ink-soft)] hover:text-[color:var(--color-violet-600)]",
      )}
    >
      <Icon className="w-3 h-3" strokeWidth={2.4} />
      {label}
    </button>
  );
}
