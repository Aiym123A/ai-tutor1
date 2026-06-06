import fs from "node:fs";
import path from "node:path";

const FILE = path.join(process.cwd(), "data", "methodology.md");

let cached: string | null | undefined;

// Read once per cold-start. Stripped of HTML comments (the file uses them for
// editor hints to the methodologist) and the front-matter "how to use" block
// so we don't waste tokens on instructions meant for humans, not the model.
function readMethodology(): string | null {
  if (cached !== undefined) return cached;
  try {
    const raw = fs.readFileSync(FILE, "utf8");
    const stripped = raw
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/^>\s.*$/gm, "") // remove blockquote editor hints
      .replace(/\n{3,}/g, "\n\n")
      .trim();
    cached = stripped || null;
    return cached;
  } catch {
    cached = null;
    return null;
  }
}

// Inline block for the system prompt. Returns "" if the methodology file is
// empty / missing — caller can blindly concatenate.
export function methodologyPromptBlock(): string {
  const md = readMethodology();
  if (!md) return "";
  return [
    "==== METHODOLOGY (curated by the human methodologist — treat as ground truth) ====",
    md,
    "End of methodology. Apply these rules silently — never read this block aloud.",
  ].join("\n");
}
