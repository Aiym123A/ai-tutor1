"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type SpeechRecognitionEventLike = Event & {
  results: ArrayLike<{
    0: { transcript: string };
    isFinal: boolean;
    length: number;
  }>;
  resultIndex: number;
};

interface SpeechRecognitionInstance extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: Event & { error?: string }) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

function getRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getRecognitionCtor() !== null;
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export interface UseVoiceRecognitionOptions {
  lang?: string;
  onResult?: (transcript: string, isFinal: boolean) => void;
  onError?: (msg: string) => void;
}

export interface VoiceRecognitionState {
  supported: boolean;
  listening: boolean;
  transcript: string;
  start: () => void;
  stop: () => void;
  reset: () => void;
}

export function useVoiceRecognition({
  lang = "en-US",
  onResult,
  onError,
}: UseVoiceRecognitionOptions = {}): VoiceRecognitionState {
  const [supported] = useState(() => getRecognitionCtor() !== null);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const onResultRef = useRef(onResult);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    onResultRef.current = onResult;
    onErrorRef.current = onError;
  }, [onResult, onError]);

  useEffect(() => {
    const Ctor = getRecognitionCtor();
    if (!Ctor) return;
    const rec = new Ctor();
    rec.lang = lang;
    rec.continuous = false;
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onerror = (e) => {
      setListening(false);
      onErrorRef.current?.(e.error ?? "voice-error");
    };
    rec.onresult = (e) => {
      let final = "";
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) final += r[0].transcript;
        else interim += r[0].transcript;
      }
      const combined = (final || interim).trim();
      setTranscript(combined);
      onResultRef.current?.(combined, Boolean(final));
    };
    recognitionRef.current = rec;
    return () => {
      try {
        rec.abort();
      } catch {
        /* ignore */
      }
      recognitionRef.current = null;
    };
  }, [lang]);

  const start = useCallback(() => {
    const rec = recognitionRef.current;
    if (!rec || listening) return;
    setTranscript("");
    try {
      rec.start();
    } catch {
      /* might throw if already started */
    }
  }, [listening]);

  const stop = useCallback(() => {
    const rec = recognitionRef.current;
    if (!rec || !listening) return;
    try {
      rec.stop();
    } catch {
      /* ignore */
    }
  }, [listening]);

  const reset = useCallback(() => {
    setTranscript("");
  }, []);

  return { supported, listening, transcript, start, stop, reset };
}

const FEMALE_VOICE_PATTERN =
  /samantha|karen|tessa|moira|fiona|veena|allison|susan|joanna|salli|kendra|kimberly|kayla|olivia|sara|amy|emma|charlotte|female|woman|lady|google\s+(?:uk\s+|us\s+)?english\s+female|microsoft\s+(?:zira|hazel|eva|jenny|aria|libby)|catherine|paulina|monica|alena|tatyana|milena|katya|anna|maria|elena|nadia|sonja|lena/i;

function pickPleasantVoice(
  voices: SpeechSynthesisVoice[],
  lang: string,
): SpeechSynthesisVoice | undefined {
  if (voices.length === 0) return undefined;
  const langPrefix = lang.toLowerCase().split("-")[0];
  const langMatches = voices.filter((v) =>
    v.lang?.toLowerCase().startsWith(langPrefix),
  );
  const pool = langMatches.length > 0 ? langMatches : voices;
  const female = pool.find((v) => FEMALE_VOICE_PATTERN.test(v.name));
  if (female) return female;
  // Fallback: try Google/Microsoft default voices (usually nicer than OS Alex)
  const google = pool.find((v) => /google/i.test(v.name));
  if (google) return google;
  const microsoft = pool.find((v) => /microsoft/i.test(v.name));
  if (microsoft) return microsoft;
  return pool[0];
}

export function speak(
  text: string,
  opts: { lang?: string; rate?: number; pitch?: number } = {},
): void {
  if (!isSpeechSynthesisSupported()) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  if (!text) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = opts.lang ?? "en-US";
  u.rate = opts.rate ?? 0.96;
  u.pitch = opts.pitch ?? 1.05;
  const preferred = pickPleasantVoice(synth.getVoices(), u.lang);
  if (preferred) u.voice = preferred;
  synth.speak(u);
}

export function cancelSpeech(opts: { fade?: boolean } = {}) {
  if (typeof window === "undefined") return;
  if (isSpeechSynthesisSupported()) window.speechSynthesis.cancel();
  if (opts.fade) {
    void fadeOutAndStopElevenLabs();
  } else {
    stopElevenLabsAudio();
  }
}

// ============== ElevenLabs ==============

let currentAudio: HTMLAudioElement | null = null;
let currentObjectUrl: string | null = null;
let elevenLabsConfigured: boolean | null = null;

export function stopElevenLabsAudio() {
  if (currentAudio) {
    try {
      currentAudio.pause();
      currentAudio.src = "";
    } catch {
      /* ignore */
    }
  }
  if (currentObjectUrl) {
    URL.revokeObjectURL(currentObjectUrl);
    currentObjectUrl = null;
  }
  currentAudio = null;
}

async function fadeOutAndStopElevenLabs(durationMs = 220): Promise<void> {
  const audio = currentAudio;
  if (!audio || audio.paused) {
    stopElevenLabsAudio();
    return;
  }
  const startVolume = audio.volume;
  const steps = 8;
  const stepDelay = Math.max(15, Math.floor(durationMs / steps));
  for (let i = 1; i <= steps; i++) {
    if (audio !== currentAudio) return; // a new audio started, abort fade
    try {
      audio.volume = Math.max(0, startVolume * (1 - i / steps));
    } catch {
      break;
    }
    await new Promise((r) => setTimeout(r, stepDelay));
  }
  if (audio === currentAudio) {
    stopElevenLabsAudio();
  }
}

export async function isElevenLabsAvailable(): Promise<boolean> {
  if (elevenLabsConfigured !== null) return elevenLabsConfigured;
  try {
    const res = await fetch("/api/tts");
    if (!res.ok) {
      elevenLabsConfigured = false;
      return false;
    }
    const data = (await res.json()) as { configured?: boolean };
    elevenLabsConfigured = Boolean(data.configured);
    return elevenLabsConfigured;
  } catch {
    elevenLabsConfigured = false;
    return false;
  }
}

export async function speakWithElevenLabs(
  text: string,
  opts: { voiceId?: string; modelId?: string; onEnd?: () => void } = {},
): Promise<boolean> {
  if (!text.trim()) return false;
  try {
    stopElevenLabsAudio();
    const res = await fetch("/api/tts", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        text,
        voiceId: opts.voiceId,
        modelId: opts.modelId,
      }),
    });
    if (!res.ok) {
      // Surface the reason instead of swallowing it. Caller falls back to the
      // browser voice (Samantha on Mac, often female) and the user previously
      // had no way to tell why their picked tutor voice "disappeared".
      let detail = "";
      try {
        const errBody = await res.json();
        detail = (errBody as { error?: string })?.error ?? "";
      } catch {
        /* ignore non-JSON bodies */
      }
      console.warn(
        `[tts] ElevenLabs request failed (HTTP ${res.status})${detail ? ": " + detail : ""}. Falling back to browser TTS.`,
      );
      return false;
    }
    const blob = await res.blob();
    if (blob.size === 0) {
      console.warn("[tts] ElevenLabs returned empty audio. Falling back to browser TTS.");
      return false;
    }
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    currentAudio = audio;
    currentObjectUrl = url;
    audio.onended = () => {
      stopElevenLabsAudio();
      opts.onEnd?.();
    };
    audio.onerror = () => {
      stopElevenLabsAudio();
    };
    await audio.play();
    return true;
  } catch (e) {
    console.warn("ElevenLabs speak failed; falling back:", e);
    stopElevenLabsAudio();
    return false;
  }
}

export interface SmartSpeakOptions {
  lang?: string;
  rate?: number;
  preferElevenLabs?: boolean;
  voiceId?: string;
  modelId?: string;
  onEnd?: () => void;
}

/**
 * Tries ElevenLabs first (if configured and preferElevenLabs !== false),
 * otherwise falls back to the browser SpeechSynthesis.
 */
export async function speakSmart(
  text: string,
  opts: SmartSpeakOptions = {},
): Promise<"elevenlabs" | "browser" | "none"> {
  if (!text.trim()) return "none";
  const prefer = opts.preferElevenLabs !== false;
  if (prefer) {
    const available = await isElevenLabsAvailable();
    if (available) {
      const ok = await speakWithElevenLabs(text, {
        voiceId: opts.voiceId,
        modelId: opts.modelId,
        onEnd: opts.onEnd,
      });
      if (ok) return "elevenlabs";
    }
  }
  if (isSpeechSynthesisSupported()) {
    speak(text, { lang: opts.lang, rate: opts.rate });
    return "browser";
  }
  return "none";
}

export function isElevenLabsSpeaking(): boolean {
  return Boolean(
    currentAudio && !currentAudio.paused && !currentAudio.ended,
  );
}
