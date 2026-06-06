import { NextResponse } from "next/server";
import { isDbConfigured } from "@/lib/db/sql";
import { appendMistakes, isValidDeviceId } from "@/lib/db/profile";

export const runtime = "nodejs";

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
  const items = Array.isArray(body.items)
    ? body.items.filter((x): x is string => typeof x === "string")
    : [];
  if (items.length === 0) {
    return NextResponse.json({ configured: true, ok: true, written: 0 });
  }

  try {
    await appendMistakes(body.deviceId, items.slice(0, 30));
    return NextResponse.json({ configured: true, ok: true });
  } catch (err) {
    console.error("[profile.mistakes] failed", err);
    return NextResponse.json(
      { configured: true, error: "Mistake append failed." },
      { status: 500 },
    );
  }
}
