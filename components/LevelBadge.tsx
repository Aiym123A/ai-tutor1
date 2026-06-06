import { clsx } from "clsx";
import { Sprout, Sparkles, Flame, Rocket, Trophy, Crown } from "lucide-react";
import type { Cefr } from "@/types";

interface Props {
  level: Cefr;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const styles: Record<
  Cefr,
  { label: string; sub: string; bg: string; text: string; ring: string; Icon: typeof Sparkles }
> = {
  A1: {
    label: "A1",
    sub: "Beginner",
    bg: "bg-[color:var(--color-cyan-100)]",
    text: "text-[color:var(--color-cyan-600)]",
    ring: "ring-[color:var(--color-cyan-200)]",
    Icon: Sprout,
  },
  A2: {
    label: "A2",
    sub: "Elementary",
    bg: "bg-emerald-50",
    text: "text-emerald-600",
    ring: "ring-emerald-200",
    Icon: Sparkles,
  },
  B1: {
    label: "B1",
    sub: "Intermediate",
    bg: "bg-[color:var(--color-violet-100)]",
    text: "text-[color:var(--color-violet-600)]",
    ring: "ring-[color:var(--color-violet-200)]",
    Icon: Flame,
  },
  B2: {
    label: "B2",
    sub: "Upper-Intermediate",
    bg: "bg-amber-50",
    text: "text-amber-600",
    ring: "ring-amber-200",
    Icon: Rocket,
  },
  C1: {
    label: "C1",
    sub: "Advanced",
    bg: "bg-[color:var(--color-violet-500)]",
    text: "text-white",
    ring: "ring-[color:var(--color-violet-300)]",
    Icon: Trophy,
  },
  C2: {
    label: "C2",
    sub: "Mastery",
    bg: "bg-[color:var(--color-ink)]",
    text: "text-white",
    ring: "ring-[color:var(--color-ink-soft)]",
    Icon: Crown,
  },
};

const sizing = {
  sm: "px-2.5 py-1 text-xs gap-1.5 [&>svg]:w-3.5 [&>svg]:h-3.5",
  md: "px-3 py-1.5 text-sm gap-2 [&>svg]:w-4 [&>svg]:h-4",
  lg: "px-4 py-2 text-base gap-2.5 [&>svg]:w-5 [&>svg]:h-5",
};

export function LevelBadge({ level, size = "md", className }: Props) {
  const s = styles[level];
  const Icon = s.Icon;
  return (
    <span
      className={clsx(
        "inline-flex items-center font-semibold rounded-full ring-1",
        sizing[size],
        s.bg,
        s.text,
        s.ring,
        className,
      )}
    >
      <Icon strokeWidth={2.2} />
      {s.label}
      <span className="opacity-70 font-medium hidden sm:inline">· {s.sub}</span>
    </span>
  );
}
