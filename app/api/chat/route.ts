import { NextResponse } from "next/server";
import {
  hasGeminiKey,
  generateLiveReplyGemini,
  streamLiveReplyGemini,
} from "@/lib/gemini";
import {
  buildSystemPrompt,
  getPersonaTemperature,
  isLikelyOnTopic,
  parseMistakeBlock,
  parseVocabBlock,
} from "@/lib/prompts";
import { mockTutorReply } from "@/lib/mock-tutor";
import type {
  Cefr,
  ChatApiRequestBody,
  ChatApiResponseBody,
  ChatChannel,
  LearningDepth,
  LlmProvider,
  Personalization,
} from "@/types";

export const runtime = "nodejs";

const VALID_LEVELS: Cefr[] = ["A1", "A2", "B1", "B2", "C1", "C2"];
const VALID_GOALS: Personalization["goal"][] = [
  "work",
  "travel",
  "exam",
  "general",
];
const VALID_STYLES: Personalization["style"][] = [
  "friendly",
  "strict",
  "socratic",
];
const VALID_MINUTES: Personalization["minutesPerDay"][] = [5, 15, 30];
const VALID_CHANNELS: ChatChannel[] = ["text", "voice"];
const VALID_DEPTHS: LearningDepth[] = ["quick", "deep"];

const VALID_TUTORS: NonNullable<Personalization["tutor"]>[] = [
  "bro",
  "coach",
  "professor",
  "sage",
  "hype",
  "snark",
  "gentle",
  "edge",
  "velvet",
];

function safePersonalization(p: unknown): Personalization {
  const raw = (p ?? {}) as Partial<Personalization>;
  return {
    goal: VALID_GOALS.includes(raw.goal as Personalization["goal"])
      ? (raw.goal as Personalization["goal"])
      : "general",
    style: VALID_STYLES.includes(raw.style as Personalization["style"])
      ? (raw.style as Personalization["style"])
      : "friendly",
    minutesPerDay: VALID_MINUTES.includes(
      raw.minutesPerDay as Personalization["minutesPerDay"],
    )
      ? (raw.minutesPerDay as Personalization["minutesPerDay"])
      : 15,
    interests: Array.isArray(raw.interests)
      ? raw.interests.filter((x): x is string => typeof x === "string").slice(0, 6)
      : [],
    // Preserve the chosen tutor — drives per-persona temperature override and
    // is referenced by buildSystemPrompt to inject persona-specific examples.
    tutor: VALID_TUTORS.includes(raw.tutor as NonNullable<Personalization["tutor"]>)
      ? (raw.tutor as Personalization["tutor"])
      : undefined,
  };
}

export async function POST(request: Request) {
  let body: ChatApiRequestBody;
  try {
    body = (await request.json()) as ChatApiRequestBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON in request body." },
      { status: 400 },
    );
  }

  const message = (body.message ?? "").trim();
  if (!message) {
    return NextResponse.json(
      { error: "Please type or speak a question before sending." },
      { status: 400 },
    );
  }
  if (message.length > 1500) {
    return NextResponse.json(
      { error: "Message is too long. Keep it under 1500 characters." },
      { status: 400 },
    );
  }

  const level: Cefr = VALID_LEVELS.includes(body.level) ? body.level : "B1";
  const personalization = safePersonalization(body.personalization);
  const discussedTopics = Array.isArray(body.discussedTopics)
    ? body.discussedTopics.slice(-16)
    : [];
  const userMistakes = Array.isArray(body.userMistakes)
    ? body.userMistakes.slice(-10)
    : [];
  const history = Array.isArray(body.history) ? body.history : [];
  const channel: ChatChannel = VALID_CHANNELS.includes(
    body.channel as ChatChannel,
  )
    ? (body.channel as ChatChannel)
    : "text";
  const depth: LearningDepth = VALID_DEPTHS.includes(body.depth as LearningDepth)
    ? (body.depth as LearningDepth)
    : "deep";
  const uiLang: "en" | "ru" | "kz" =
    body.uiLang === "ru" || body.uiLang === "en" || body.uiLang === "kz"
      ? body.uiLang
      : "en";

  const offTopic = !isLikelyOnTopic(message);
  const mockProvider: LlmProvider = "mock";

  if (!hasGeminiKey()) {
    const mock = mockTutorReply({
      message,
      level,
      personalization,
      depth,
      uiLang,
      discussedTopics,
      channel,
    });
    const response: ChatApiResponseBody = {
      reply: mock.reply,
      mode: "mock",
      provider: mockProvider,
      offTopic: mock.offTopic,
      vocab: mock.vocab,
    };
    return NextResponse.json(response);
  }

  const writingBaseline =
    body.writingBaseline && typeof body.writingBaseline === "object"
      ? body.writingBaseline
      : null;
  const skills =
    body.skills && typeof body.skills === "object" ? body.skills : null;
  const weakUnits = Array.isArray(body.weakUnits) ? body.weakUnits : undefined;

  const systemPrompt = buildSystemPrompt(
    level,
    personalization,
    depth,
    uiLang,
    discussedTopics,
    userMistakes,
    channel,
    writingBaseline,
    skills,
    weakUnits,
  );
  const temperature = getPersonaTemperature(personalization.tutor);

  // Streaming branch — client opts in with `Accept: application/x-ndjson`.
  // The non-streaming JSON branch below is kept for backward compatibility
  // (other clients, curl, integration tests).
  const wantsStream = (request.headers.get("accept") || "").includes(
    "application/x-ndjson",
  );

  if (wantsStream) {
    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        const encoder = new TextEncoder();
        const write = (obj: Record<string, unknown>) => {
          controller.enqueue(encoder.encode(JSON.stringify(obj) + "\n"));
        };
        try {
          let raw = "";
          for await (const delta of streamLiveReplyGemini({
            systemPrompt,
            history,
            userMessage: message,
            temperature,
          })) {
            raw += delta;
            write({ type: "delta", text: delta });
          }
          // Gemini sometimes returns 200 with an empty stream (model unavailable,
          // safety filter blocked silently, internal hiccup). Treat that as a
          // failure too — otherwise the UI shows an empty tutor bubble forever.
          if (!raw.trim()) {
            throw new Error("Gemini returned empty stream");
          }
          const afterVocab = parseVocabBlock(raw);
          const afterMistakes = parseMistakeBlock(afterVocab.cleaned);
          write({
            type: "done",
            reply: afterMistakes.cleaned,
            mode: "live",
            provider: "gemini",
            offTopic,
            vocab: afterVocab.vocab,
            mistakes: afterMistakes.mistakes,
          });
        } catch (error) {
          console.error("Gemini stream error, falling back to mock:", error);
          const mock = mockTutorReply({
            message,
            level,
            personalization,
            depth,
            uiLang,
            discussedTopics,
            channel,
          });
          write({
            type: "done",
            reply:
              `(The live tutor is temporarily unavailable, so here's an offline-mode answer.)\n\n` +
              mock.reply,
            mode: "mock",
            provider: mockProvider,
            offTopic: mock.offTopic,
            vocab: mock.vocab,
            mistakes: [],
          });
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "content-type": "application/x-ndjson",
        "cache-control": "no-store",
      },
    });
  }

  // Legacy non-streaming branch.
  try {
    const raw = await generateLiveReplyGemini({
      systemPrompt,
      history,
      userMessage: message,
      temperature,
    });
    const afterVocab = parseVocabBlock(raw);
    const afterMistakes = parseMistakeBlock(afterVocab.cleaned);
    const response: ChatApiResponseBody = {
      reply: afterMistakes.cleaned,
      mode: "live",
      provider: "gemini",
      offTopic,
      vocab: afterVocab.vocab,
      mistakes: afterMistakes.mistakes,
    };
    return NextResponse.json(response);
  } catch (error) {
    console.error("Gemini error, falling back to mock tutor:", error);
    const mock = mockTutorReply({
      message,
      level,
      personalization,
      depth,
      uiLang,
      discussedTopics,
      channel,
    });
    const response: ChatApiResponseBody = {
      reply:
        `(The live tutor is temporarily unavailable, so here's an offline-mode answer.)\n\n` +
        mock.reply,
      mode: "mock",
      provider: mockProvider,
      offTopic: mock.offTopic,
      vocab: mock.vocab,
    };
    return NextResponse.json(response, { status: 200 });
  }
}
