import { NextResponse } from "next/server";

export const runtime = "nodejs";

const DEFAULT_VOICE_ID = "Xb7hH8MSUJpSbSDYk0k2"; // Alice — "Clear, Engaging Educator", free-tier premade
const DEFAULT_MODEL = "eleven_multilingual_v2";
const MAX_TEXT = 600;

interface Body {
  text?: string;
  voiceId?: string;
  modelId?: string;
}

export async function POST(request: Request) {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "ElevenLabs is not configured on the server." },
      { status: 503 },
    );
  }

  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body." },
      { status: 400 },
    );
  }

  const text = (body.text ?? "").trim();
  if (!text) {
    return NextResponse.json({ error: "Text is required." }, { status: 400 });
  }
  if (text.length > MAX_TEXT) {
    return NextResponse.json(
      { error: `Text is too long. Keep it under ${MAX_TEXT} chars.` },
      { status: 400 },
    );
  }

  const voiceId =
    body.voiceId || process.env.ELEVENLABS_VOICE_ID || DEFAULT_VOICE_ID;
  const modelId = body.modelId || DEFAULT_MODEL;

  const url = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(
    voiceId,
  )}/stream?optimize_streaming_latency=2&output_format=mp3_44100_128`;

  try {
    const upstream = await fetch(url, {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
        "content-type": "application/json",
        accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text,
        model_id: modelId,
        voice_settings: {
          stability: 0.55,
          similarity_boost: 0.8,
          style: 0.3,
          use_speaker_boost: true,
        },
      }),
    });

    if (!upstream.ok || !upstream.body) {
      const errText = await upstream.text().catch(() => "");
      return NextResponse.json(
        {
          error: `ElevenLabs error ${upstream.status}: ${
            errText.slice(0, 200) || upstream.statusText
          }`,
        },
        { status: upstream.status >= 400 ? upstream.status : 502 },
      );
    }

    return new Response(upstream.body, {
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "no-store",
      },
    });
  } catch (e) {
    console.error("ElevenLabs proxy failed:", e);
    return NextResponse.json(
      { error: "Failed to reach ElevenLabs." },
      { status: 502 },
    );
  }
}

export async function GET() {
  const configured = Boolean(process.env.ELEVENLABS_API_KEY);
  return NextResponse.json({ configured });
}
