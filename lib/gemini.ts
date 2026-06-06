import type { ChatRole } from "@/types";

export function hasGeminiKey(): boolean {
  return Boolean(process.env.GEMINI_API_KEY);
}

export interface LiveChatArgs {
  systemPrompt: string;
  history: { role: ChatRole; content: string }[];
  userMessage: string;
  // Optional persona-derived override. Higher = more expressive (Hype/Bro/
  // Snark), lower = more disciplined (Professor/Mira). Defaults to 0.5.
  temperature?: number;
}

interface GeminiContent {
  role: "user" | "model";
  parts: { text: string }[];
}

interface GeminiResponse {
  candidates?: {
    content?: {
      parts?: { text?: string }[];
    };
  }[];
  promptFeedback?: { blockReason?: string };
  error?: { message?: string };
}

export async function generateLiveReplyGemini({
  systemPrompt,
  history,
  userMessage,
  temperature,
}: LiveChatArgs): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set");
  }

  const model = process.env.GEMINI_MODEL || "gemini-flash-latest";
  const baseUrl =
    process.env.GEMINI_BASE_URL ||
    "https://generativelanguage.googleapis.com/v1beta";
  const url = `${baseUrl}/models/${encodeURIComponent(model)}:generateContent`;

  const contents: GeminiContent[] = [];
  for (const m of history.slice(-12)) {
    contents.push({
      role: m.role === "tutor" ? "model" : "user",
      parts: [{ text: m.content }],
    });
  }
  contents.push({ role: "user", parts: [{ text: userMessage }] });

  const body = {
    contents,
    systemInstruction: {
      parts: [{ text: systemPrompt }],
    },
    generationConfig: {
      temperature: temperature ?? 0.5,
      // 600 was too low for Russian/Kazakh — Cyrillic uses ~2x more tokens
      // per word vs English, so longer explanations were getting truncated
      // mid-sentence. 1500 gives comfortable headroom without runaway cost.
      maxOutputTokens: 1500,
      topP: 0.9,
    },
  };

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-goog-api-key": apiKey,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(
      `Gemini error ${res.status}: ${errText.slice(0, 240) || res.statusText}`,
    );
  }

  const data = (await res.json()) as GeminiResponse;
  if (data.error?.message) {
    throw new Error(`Gemini error: ${data.error.message}`);
  }
  if (data.promptFeedback?.blockReason) {
    throw new Error(`Gemini blocked: ${data.promptFeedback.blockReason}`);
  }

  const text = data.candidates?.[0]?.content?.parts
    ?.map((p) => p.text ?? "")
    .join("")
    .trim();

  if (!text) {
    throw new Error("Empty response from Gemini");
  }
  return text;
}

/**
 * Streaming variant of generateLiveReplyGemini. Yields text deltas as Gemini
 * produces them via the streamGenerateContent SSE endpoint, so the UI can
 * paint partial responses instead of staring at a spinner for 5+ seconds.
 *
 * Yields raw text deltas. The caller is responsible for buffering the tail to
 * strip [[VOCAB:]] / [[MISTAKES:]] blocks before showing to the learner.
 */
export async function* streamLiveReplyGemini(
  { systemPrompt, history, userMessage, temperature }: LiveChatArgs,
): AsyncGenerator<string, void, unknown> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set");
  }

  const model = process.env.GEMINI_MODEL || "gemini-flash-latest";
  const baseUrl =
    process.env.GEMINI_BASE_URL ||
    "https://generativelanguage.googleapis.com/v1beta";
  // ?alt=sse asks Gemini to return Server-Sent Events (one JSON candidate per
  // `data:` line) rather than a single JSON array that only resolves at the
  // end. Without ?alt=sse the streaming endpoint returns a normal array.
  const url = `${baseUrl}/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`;

  const contents: GeminiContent[] = [];
  for (const m of history.slice(-12)) {
    contents.push({
      role: m.role === "tutor" ? "model" : "user",
      parts: [{ text: m.content }],
    });
  }
  contents.push({ role: "user", parts: [{ text: userMessage }] });

  const body = {
    contents,
    systemInstruction: { parts: [{ text: systemPrompt }] },
    generationConfig: {
      temperature: temperature ?? 0.5,
      maxOutputTokens: 1500,
      topP: 0.9,
    },
  };

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-goog-api-key": apiKey,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok || !res.body) {
    const errText = await res.text().catch(() => "");
    throw new Error(
      `Gemini stream error ${res.status}: ${errText.slice(0, 240) || res.statusText}`,
    );
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    // SSE messages are separated by a blank line. Parse one event at a time.
    let sep = buffer.indexOf("\n\n");
    while (sep !== -1) {
      const rawEvent = buffer.slice(0, sep);
      buffer = buffer.slice(sep + 2);
      sep = buffer.indexOf("\n\n");
      // An event can have multiple "data: ..." lines; concatenate them.
      const dataLines = rawEvent
        .split("\n")
        .filter((l) => l.startsWith("data:"))
        .map((l) => l.slice(5).trim())
        .filter(Boolean);
      if (dataLines.length === 0) continue;
      const payload = dataLines.join("\n");
      if (payload === "[DONE]") return;
      try {
        const json = JSON.parse(payload) as GeminiResponse;
        if (json.error?.message) {
          throw new Error(`Gemini error: ${json.error.message}`);
        }
        if (json.promptFeedback?.blockReason) {
          throw new Error(`Gemini blocked: ${json.promptFeedback.blockReason}`);
        }
        const parts = json.candidates?.[0]?.content?.parts ?? [];
        for (const p of parts) {
          if (p.text) yield p.text;
        }
      } catch (err) {
        // Most likely a partial JSON or a heartbeat line; skip silently. If
        // Gemini emitted a structured error, it would have come on the first
        // event before any text, so re-throw on the first chunk to be safe.
        if ((err as Error).message?.startsWith("Gemini")) throw err;
      }
    }
  }
}

export interface StructuredJsonArgs {
  systemPrompt: string;
  userMessage: string;
  // Gemini-compatible OpenAPI subset. Keys: type ("OBJECT"|"ARRAY"|"STRING"|"NUMBER"|"INTEGER"|"BOOLEAN"), properties, required, enum, items.
  schema: Record<string, unknown>;
  temperature?: number;
  maxOutputTokens?: number;
}

export async function generateStructuredJson<T>({
  systemPrompt,
  userMessage,
  schema,
  temperature = 0.2,
  maxOutputTokens = 700,
}: StructuredJsonArgs): Promise<T> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set");
  }

  const model = process.env.GEMINI_MODEL || "gemini-flash-latest";
  const baseUrl =
    process.env.GEMINI_BASE_URL ||
    "https://generativelanguage.googleapis.com/v1beta";
  const url = `${baseUrl}/models/${encodeURIComponent(model)}:generateContent`;

  const body = {
    contents: [{ role: "user", parts: [{ text: userMessage }] }],
    systemInstruction: { parts: [{ text: systemPrompt }] },
    generationConfig: {
      temperature,
      maxOutputTokens,
      topP: 0.9,
      responseMimeType: "application/json",
      responseSchema: schema,
    },
  };

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-goog-api-key": apiKey,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(
      `Gemini structured error ${res.status}: ${errText.slice(0, 240) || res.statusText}`,
    );
  }

  const data = (await res.json()) as GeminiResponse;
  if (data.error?.message) {
    throw new Error(`Gemini error: ${data.error.message}`);
  }
  if (data.promptFeedback?.blockReason) {
    throw new Error(`Gemini blocked: ${data.promptFeedback.blockReason}`);
  }

  const text = data.candidates?.[0]?.content?.parts
    ?.map((p) => p.text ?? "")
    .join("")
    .trim();

  if (!text) {
    throw new Error("Empty structured response from Gemini");
  }

  try {
    return JSON.parse(text) as T;
  } catch (err) {
    throw new Error(
      `Gemini returned non-JSON despite responseMimeType. First 200 chars: ${text.slice(0, 200)} (${(err as Error).message})`,
    );
  }
}
