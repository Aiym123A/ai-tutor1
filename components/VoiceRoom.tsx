"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  LiveKitRoom,
  RoomAudioRenderer,
  useVoiceAssistant,
  useConnectionState,
  useLocalParticipant,
  useTrackVolume,
} from "@livekit/components-react";
import { ConnectionState, type LocalAudioTrack } from "livekit-client";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Mic, MicOff, PhoneOff, X } from "lucide-react";
import "@livekit/components-styles";
import { useSession } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { TUTOR_BY_ID } from "@/lib/tutors";
import { getDeviceId } from "@/lib/device-id";
import { VoiceOrb, type OrbState } from "@/components/VoiceOrb";

interface TokenResponse {
  configured: boolean;
  token?: string;
  url?: string;
  room?: string;
  error?: string;
}

interface Props {
  onClose: () => void;
}

export function VoiceRoom({ onClose }: Props) {
  const level = useSession((s) => s.level) ?? "B1";
  const personalization = useSession((s) => s.personalization);
  const testResult = useSession((s) => s.testResult);
  const writingBaseline = useSession((s) => s.writingBaseline);
  const userMistakes = useSession((s) => s.userMistakes);
  const discussedTopics = useSession((s) => s.discussedTopics);
  const bankedVocab = useSession((s) => s.bankedVocab);
  const { lang, t } = useI18n();

  const [tokenData, setTokenData] = useState<TokenResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const tutorDef = personalization?.tutor
          ? TUTOR_BY_ID[personalization.tutor]
          : undefined;
        const payload = {
          deviceId: getDeviceId(),
          level,
          lang,
          style: personalization?.style ?? "friendly",
          goal: personalization?.goal ?? "general",
          tutor: personalization?.tutor,
          // The hybrid pipeline uses this voice for ElevenLabs TTS in realtime,
          // so the learner hears the same persona voice they hear in text chat
          // instead of a generic Gemini Live voice.
          elevenLabsVoiceId: tutorDef?.elevenLabsVoiceId,
          interests: personalization?.interests ?? [],
          minutesPerDay: personalization?.minutesPerDay,
          skills: testResult?.skills ?? null,
          mistakes: userMistakes,
          topics: discussedTopics,
          vocab: bankedVocab.map((v) => v.word),
          writing: writingBaseline
            ? {
                grammar: writingBaseline.assessment.grammarScore,
                vocab: writingBaseline.assessment.vocabScore,
                coherence: writingBaseline.assessment.coherenceScore,
                focus: writingBaseline.assessment.mistakes,
                strengths: writingBaseline.assessment.strengths,
              }
            : null,
        };
        const res = await fetch("/api/livekit/token", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = (await res.json()) as TokenResponse;
        if (cancelled) return;
        if (!res.ok || !data.configured) {
          setError(data.error || t.chatLiveKitNoConfig);
          setTokenData({ configured: false });
        } else {
          setTokenData(data);
        }
      } catch (e) {
        if (!cancelled) {
          setError(
            e instanceof Error ? e.message : "Failed to fetch LiveKit token.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [
    level,
    lang,
    personalization,
    testResult,
    writingBaseline,
    userMistakes,
    discussedTopics,
    bankedVocab,
    t,
  ]);

  // Stop body scroll while voice mode is open.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  // Escape to close.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <Overlay onClose={onClose}>
      {loading && <LoadingState label={t.voiceModeConnecting} onClose={onClose} />}

      {!loading && (error || !tokenData?.configured || !tokenData.token || !tokenData.url) && (
        <ErrorState
          message={error || t.chatLiveKitNoConfig}
          fallbackTitle={t.voiceModeError}
          onClose={onClose}
        />
      )}

      {!loading && tokenData?.configured && tokenData.token && tokenData.url && (
        <LiveKitRoom
          token={tokenData.token}
          serverUrl={tokenData.url}
          connect
          audio
          video={false}
          onDisconnected={onClose}
          className="contents"
        >
          <RoomAudioRenderer />
          <VoiceConversation onClose={onClose} />
        </LiveKitRoom>
      )}
    </Overlay>
  );
}

function Overlay({
  children,
  onClose,
}: {
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[color:var(--color-ink)]/40 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <motion.div
        initial={{ scale: 0.97, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.98, opacity: 0 }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full h-full sm:h-auto sm:max-h-[92vh] sm:max-w-2xl sm:rounded-[32px] bg-gradient-to-br from-white via-[color:var(--color-violet-50)]/40 to-white shadow-[var(--shadow-pop)] overflow-hidden flex flex-col"
        style={{ minHeight: "min(640px, 100vh)" }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

function LoadingState({
  label,
  onClose,
}: {
  label: string;
  onClose: () => void;
}) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-4 p-8">
      <Loader2 className="w-7 h-7 animate-spin text-[color:var(--color-violet-500)]" />
      <div className="text-sm text-[color:var(--color-ink-soft)]">{label}</div>
      <button
        type="button"
        onClick={onClose}
        className="absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center text-[color:var(--color-ink-muted)] hover:bg-[color:var(--color-line)]/40 transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

function ErrorState({
  message,
  fallbackTitle,
  onClose,
}: {
  message: string;
  fallbackTitle: string;
  onClose: () => void;
}) {
  const { t } = useI18n();
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-4 p-8 text-center">
      <MicOff className="w-9 h-9 text-[color:var(--color-ink-muted)]" />
      <div className="text-base font-semibold text-[color:var(--color-ink)]">
        {fallbackTitle}
      </div>
      <p className="max-w-sm text-xs text-[color:var(--color-ink-soft)] leading-relaxed">
        {message}
      </p>
      <button
        type="button"
        onClick={onClose}
        className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold bg-[color:var(--color-ink)] text-white hover:opacity-90 transition-opacity"
      >
        {t.voiceModeEnd}
      </button>
    </div>
  );
}

function VoiceConversation({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const personalization = useSession((s) => s.personalization);
  const level = useSession((s) => s.level) ?? "B1";
  const connectionState = useConnectionState();
  const va = useVoiceAssistant();
  const { localParticipant, isMicrophoneEnabled, microphoneTrack } =
    useLocalParticipant();
  // Live audio volumes — 0..1. Drive the orb's instant reactive pulse on top of
  // the slower state-based rhythm.
  const micAudioTrack = microphoneTrack?.track as LocalAudioTrack | undefined;
  const micVolume = useTrackVolume(micAudioTrack);
  const agentVolume = useTrackVolume(va.audioTrack);

  const tutor = useMemo(
    () =>
      personalization?.tutor ? TUTOR_BY_ID[personalization.tutor] : undefined,
    [personalization?.tutor],
  );

  const muted = !isMicrophoneEnabled;
  const toggleMute = () => {
    void localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled);
  };

  const connected = connectionState === ConnectionState.Connected;
  const agentPresent = va.state !== "disconnected" && Boolean(va.audioTrack);

  // Map LiveKit voice-assistant state to orb state.
  const orbState: OrbState = !connected
    ? "idle"
    : !agentPresent
      ? "thinking"
      : va.state === "speaking"
        ? "speaking"
        : va.state === "thinking"
          ? "thinking"
          : va.state === "listening"
            ? "listening"
            : "idle";

  const caption: string = !connected
    ? t.voiceModeConnecting
    : !agentPresent
      ? t.voiceModeWaiting
      : orbState === "speaking"
        ? t.voiceModeSpeaking
        : orbState === "thinking"
          ? t.voiceModeThinking
          : orbState === "listening"
            ? t.voiceModeListening
            : t.voiceModeIdle;

  return (
    <div className="flex-1 flex flex-col">
      {/* Top bar */}
      <div className="flex items-center justify-between gap-3 px-5 py-4">
        <div className="flex items-center gap-3 min-w-0">
          {tutor?.hasImage ? (
            <div className="relative w-10 h-10 rounded-full overflow-hidden border border-[color:var(--color-line)] bg-[color:var(--color-violet-50)]">
              <Image
                src={tutor.image}
                alt=""
                fill
                sizes="40px"
                style={{ objectFit: "cover", objectPosition: "center top" }}
              />
            </div>
          ) : (
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-lg"
              style={{
                background: tutor
                  ? `linear-gradient(135deg, ${tutor.gradient.from}, ${tutor.gradient.to})`
                  : "var(--color-violet-100)",
              }}
            >
              {tutor?.emoji ?? "🎓"}
            </div>
          )}
          <div className="min-w-0">
            <div className="text-[10px] uppercase tracking-[0.18em] font-bold text-[color:var(--color-ink-muted)]">
              Realtime · {level}
            </div>
            <div className="text-sm font-semibold text-[color:var(--color-ink)] truncate">
              {tutor?.id
                ? capitalize(tutor.id)
                : t.chatTutor}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.voiceModeEnd}
          className="w-9 h-9 rounded-full flex items-center justify-center text-[color:var(--color-ink-muted)] hover:bg-[color:var(--color-line)]/40 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Orb stage */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-4">
        <VoiceOrb
          state={orbState}
          size={260}
          accentFrom={tutor?.gradient.from ?? "#6957e6"}
          accentTo={tutor?.gradient.to ?? "#8d77f4"}
          micVolume={micVolume}
          agentVolume={agentVolume}
        />

        <div className="mt-10 h-7">
          <AnimatePresence mode="wait">
            <motion.div
              key={caption}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.25 }}
              className="text-base md:text-lg text-[color:var(--color-ink-soft)] font-semibold tracking-tight"
            >
              {caption}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-2 flex items-center gap-1.5">
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              connected ? "bg-emerald-500 live-pulse" : "bg-amber-500"
            }`}
          />
          <span className="text-[10px] uppercase tracking-[0.18em] font-bold text-[color:var(--color-ink-muted)]">
            LiveKit · {connected ? "connected" : connectionState}
          </span>
        </div>
      </div>

      {/* Bottom controls */}
      <div className="px-6 pb-8 pt-4 flex items-center justify-center gap-3">
        <motion.button
          type="button"
          onClick={toggleMute}
          aria-label={muted ? t.voiceModeUnmute : t.voiceModeMute}
          className={`w-14 h-14 rounded-full flex items-center justify-center border transition-colors ${
            muted
              ? "bg-white border-[color:var(--color-rose-200)] text-[color:var(--color-rose-500)]"
              : "bg-white border-[color:var(--color-line)] text-[color:var(--color-ink-soft)] hover:border-[color:var(--color-violet-300)] hover:text-[color:var(--color-violet-600)]"
          }`}
        >
          {muted ? (
            <MicOff className="w-5 h-5" />
          ) : (
            <Mic className="w-5 h-5" />
          )}
        </motion.button>
        <motion.button
          type="button"
          onClick={onClose}
          aria-label={t.voiceModeEnd}
          className="h-14 px-6 rounded-full flex items-center gap-2 bg-[color:var(--color-rose-500)] text-white font-semibold shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-pop)] transition-shadow"
          style={{ background: "#ef4444" }}
        >
          <PhoneOff className="w-4 h-4" />
          {t.voiceModeEnd}
        </motion.button>
      </div>
    </div>
  );
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
