import { NextResponse } from "next/server";
import type { CapturedLead } from "@/types";

export const runtime = "nodejs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+\d][\d\s\-()]{7,}$/;

interface LeadPayload {
  name?: string;
  contact?: string;
  level?: string | null;
  tutor?: string | null;
  goal?: string | null;
  source?: "modal" | "manual";
}

export async function POST(request: Request) {
  let body: LeadPayload;
  try {
    body = (await request.json()) as LeadPayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const name = (body.name ?? "").trim().slice(0, 80);
  const contact = (body.contact ?? "").trim().slice(0, 120);

  if (!name) {
    return NextResponse.json({ error: "Name is required." }, { status: 400 });
  }
  if (!contact || (!EMAIL_RE.test(contact) && !PHONE_RE.test(contact))) {
    return NextResponse.json(
      { error: "Provide a valid email or phone." },
      { status: 400 },
    );
  }

  const lead: CapturedLead = {
    name,
    contact,
    level: (body.level as CapturedLead["level"]) ?? null,
    tutor: (body.tutor as CapturedLead["tutor"]) ?? null,
    goal: (body.goal as CapturedLead["goal"]) ?? null,
    capturedAt: Date.now(),
    source: body.source === "manual" ? "manual" : "modal",
  };

  // Server-side trail — visible in Vercel logs. Wire to a real CRM/sheet later.
  console.log("[lead-capture]", JSON.stringify(lead));

  return NextResponse.json({ ok: true, lead });
}
