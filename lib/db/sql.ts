import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

// Single shared tagged-template client. We deliberately do NOT throw at import
// time — Neon may not be provisioned yet (dev, preview, demo) and the rest of
// the app must keep working off localStorage in that case. Callers check
// `getSql()` for null and fall back gracefully.
let cached: NeonQueryFunction<false, false> | null | undefined;

export function getSql(): NeonQueryFunction<false, false> | null {
  if (cached !== undefined) return cached;
  const url = process.env.DATABASE_URL;
  if (!url) {
    cached = null;
    return null;
  }
  cached = neon(url);
  return cached;
}

export function isDbConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}
