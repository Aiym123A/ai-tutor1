import { clsx } from "clsx";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizes = {
  sm: "text-base",
  md: "text-xl",
  lg: "text-3xl md:text-4xl",
};

export function BrandLogo({ size = "md", className }: BrandLogoProps) {
  return (
    <span
      className={clsx(
        "inline-flex items-baseline font-bold tracking-tight select-none",
        sizes[size],
        className,
      )}
      style={{ fontFamily: "var(--font-space-grotesk), system-ui, sans-serif" }}
    >
      <span className="text-[color:var(--color-ink)]">just</span>
      <span className="text-[color:var(--color-cyan-500)] px-[2px]">to</span>
      <span className="text-[color:var(--color-ink)]">study</span>
      <span className="text-[color:var(--color-violet-500)] text-[0.55em] ml-0.5 self-start mt-1">
        ®
      </span>
    </span>
  );
}
