import { NextResponse } from "next/server";
import { isDbConfigured } from "@/lib/db/sql";
import { appendVocab, isValidDeviceId } from "@/lib/db/profile";

export const runtime = "nodejs";

interface VocabItem {
  word: string;
  hint?: string | null;
}

export async function POST(request: Request) {
  if (!isDbConfigured()) {
    return NextResponse.json(
      { configured: false, error: "DATABASE_URL is not set." },
      { status: 503 },
    );
  }

  let body: { deviceId?: unknown; items?: unknown } = {};
  try {
    body = (await request.json()) as typeof body;
  } catch {
    /* empty body fine */
  }

  if (!isValidDeviceId(body.deviceId)) {
    return NextResponse.json(
      { configured: true, error: "Invalid deviceId." },
      { status: 400 },
    );
  }
  const items: VocabItem[] = Array.isArray(body.items)
    ? (body.items as unknown[])
        .map((x): VocabItem | null => {
          if (!x || typeof x !== "object") return null;
          const o = x as Record<string, unknown>;
          if (typeof o.word !== "string") return null;
          return {
            word: o.word,
            hint: typeof o.hint === "string" ? o.hint : null,
          };
        })
        .filter((x): x is VocabItem => x !== null)
    : [];
  if (items.length === 0) {
    return NextResponse.json({ configured: true, ok: true, written: 0 });
  }

  try {
    await appendVocab(body.deviceId, items.slice(0, 50));
    return NextResponse.json({ configured: true, ok: true });
  } catch (err) {
    console.error("[profile.vocab] failed", err);
    return NextResponse.json(
      { configured: true, error: "Vocab append failed." },
      { status: 500 },
    );
  }
}
