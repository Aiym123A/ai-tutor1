import type { Cefr } from "@/types";

export type Tier = "beginner" | "intermediate" | "advanced";

export const TIER_BY_CEFR: Record<Cefr, Tier> = {
  A1: "beginner",
  A2: "beginner",
  B1: "intermediate",
  B2: "intermediate",
  C1: "advanced",
  C2: "advanced",
};

export const TIER_LABEL_EN: Record<Tier, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

export const TIER_LABEL_RU: Record<Tier, string> = {
  beginner: "Новичок",
  intermediate: "Средний",
  advanced: "Продвинутый",
};

export const TIER_ACCENT: Record<Tier, string> = {
  beginner: "var(--color-cyan-500)",
  intermediate: "var(--color-violet-500)",
  advanced: "var(--color-ink)",
};

export function getTier(level: Cefr): Tier {
  return TIER_BY_CEFR[level];
}

export function clampLevelStep(from: Cefr, to: Cefr): Cefr {
  const order: Cefr[] = ["A1", "A2", "B1", "B2", "C1", "C2"];
  const fromIdx = order.indexOf(from);
  const toIdx = order.indexOf(to);
  if (fromIdx === -1 || toIdx === -1) return from;
  const delta = Math.max(-1, Math.min(1, toIdx - fromIdx));
  return order[fromIdx + delta];
}
