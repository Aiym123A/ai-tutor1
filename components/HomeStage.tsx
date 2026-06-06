"use client";

import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Sparkles,
  RefreshCw,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Square,
  History,
  Settings,
  Radio,
} from "lucide-react";
import { clsx } from "clsx";
import { LevelBadge } from "@/components/LevelBadge";
import { MessageBubble, TypingBubble } from "@/components/MessageBubble";
import { ChatInput } from "@/components/ChatInput";
import { DepthToggle } from "@/components/DepthToggle";
import { VoiceRoom } from "@/components/VoiceRoom";
import { StreakCard } from "@/components/dashboard/StreakCard";
import { SkillsCard } from "@/components/dashboard/SkillsCard";
import { PlanCard } from "@/components/dashboard/PlanCard";
import { LessonNoteCard } from "@/components/dashboard/LessonNoteCard";
import { VocabCard } from "@/components/dashboard/VocabCard";
import { LeadCaptureModal } from "@/components/LeadCaptureModal";
import { TutorSwitcher } from "@/components/TutorSwitcher";
import { TUTOR_BY_ID } from "@/lib/tutors";
import { useSession } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { sourceMaterial } from "@/data/source-material";
import { generatePlan } from "@/lib/plan";
import {
  cancelSpeech,
  isElevenLabsAvailable,
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
  speakSmart,
  useVoiceRecognition,
} from "@/lib/voice";
import type {
  Cefr,
  ChatApiRequestBody,
  ChatApiResponseBody,
  ChatChannel,
  ChatMessage,
  LlmProvider,
  SkillScores,
} from "@/types";

const DEFAULT_SKILLS: SkillScores = {
  grammar: null,
  vocab: null,
  reading: null,
  listening: null,
  speak: null,
};

const greetingByLevel: Record<Cefr, string> = {
  A1: "Hi! I'm your tutor. Tell me — what is your name and one thing you like? We start small.",
  A2: "Hey! Nice to meet you. Tell me about your week in 2-3 sentences. I'll help you fix anything tricky.",
  B1: "Welcome! I'll keep things at your level. Want to start with grammar, vocab, or a short speaking task today?",
  B2: "Hi there. We can dive into nuance, idiomatic phrasing, or a structured drill. What feels useful right now?",
  C1: "Good to see you. I'll skip the basics. Pick: register switching, advanced collocations, or a tough writing task?",
  C2: "Hello. I'll treat you as a peer. Want stylistic polish, near-synonyms, or a debate on a current topic?",
};

function todayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function cryptoRandom() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2);
}

export function HomeStage() {
  const level = useSession((s) => s.level) ?? "B1";
  const personalization = useSession((s) => s.personalization);
  const testResult = useSession((s) => s.testResult);
  const messages = useSession((s) => s.messages);
  const discussedTopics = useSession((s) => s.discussedTopics);
  const userMistakes = useSession((s) => s.userMistakes);
  const writingBaseline = useSession((s) => s.writingBaseline);
  const learnerProfile = useSession((s) => s.learnerProfile);
  const bankedVocab = useSession((s) => s.bankedVocab);
  const streakDays = useSession((s) => s.streakDays);
  const minutesToday = useSession((s) => s.minutesToday);
  const todayPlan = useSession((s) => s.todayPlan);
  const planDate = useSession((s) => s.planDate);
  const voiceAutoSpeak = useSession((s) => s.voiceAutoSpeak);
  const setVoiceAutoSpeak = useSession((s) => s.setVoiceAutoSpeak);
  const learningDepth = useSession((s) => s.learningDepth);
  const setLearningDepth = useSession((s) => s.setLearningDepth);
  const ttsProvider = useSession((s) => s.ttsProvider);
  const setTtsProvider = useSession((s) => s.setTtsProvider);
  const { t, lang } = useI18n();
  const [elevenLabsReady, setElevenLabsReady] = useState(false);
  const addMessage = useSession((s) => s.addMessage);
  const updateMessage = useSession((s) => s.updateMessage);
  const appendDiscussedTopic = useSession((s) => s.appendDiscussedTopic);
  const appendUserMistake = useSession((s) => s.appendUserMistake);
  const addBankedWords = useSession((s) => s.addBankedWords);
  const recordActivity = useSession((s) => s.recordActivity);
  const applyAutoPlanProgress = useSession((s) => s.applyAutoPlanProgress);
  const setTodayPlan = useSession((s) => s.setTodayPlan);
  const setStage = useSession((s) => s.setStage);
  const capturedLead = useSession((s) => s.capturedLead);
  const leadDismissedAt = useSession((s) => s.leadDismissedAt);
  const [leadOpen, setLeadOpen] = useState(false);

  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUserMessage, setLastUserMessage] = useState<string | null>(null);
  const [mode, setMode] = useState<"live" | "mock" | "unknown">("unknown");
  const [provider, setProvider] = useState<LlmProvider | "unknown">("unknown");
  const [voiceMode, setVoiceMode] = useState(false);
  const [voiceDraft, setVoiceDraft] = useState("");
  const [liveKitOpen, setLiveKitOpen] = useState(false);
  const [liveKitConfigured, setLiveKitConfigured] = useState(false);
  const [tutorSpeaking, setTutorSpeaking] = useState(false);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const speakingCheckRef = useRef<number | null>(null);

  useEffect(() => {
    void isElevenLabsAvailable().then(setElevenLabsReady);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/livekit/token", { method: "GET" });
        if (cancelled) return;
        const data = (await res.json().catch(() => ({}))) as {
          configured?: boolean;
        };
        setLiveKitConfigured(Boolean(data.configured));
      } catch {
        if (!cancelled) setLiveKitConfigured(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const voiceRecSupported = useMemo(
    () => isSpeechRecognitionSupported(),
    [],
  );
  const ttsSupported = useMemo(() => isSpeechSynthesisSupported(), []);

  const skills: SkillScores = testResult?.skills ?? DEFAULT_SKILLS;
  const minutesTarget = personalization?.minutesPerDay ?? 15;
  const sourceCitation = sourceMaterial.byLevel[level].source;

  useEffect(() => {
    if (!personalization) return;
    const dayKey = todayKey();
    if (planDate !== dayKey || todayPlan.length === 0) {
      setTodayPlan(
        generatePlan(level, personalization, dayKey, {
          skills: testResult?.skills ?? null,
          recentMistakes: userMistakes,
          discussedTopics,
        }),
        dayKey,
      );
    }
  }, [
    personalization,
    level,
    planDate,
    setTodayPlan,
    todayPlan.length,
    testResult?.skills,
    userMistakes,
    discussedTopics,
  ]);

  useEffect(() => {
    // Read fresh from the store — `messages` closed over here is stale in
    // React strict-mode's second effect invocation, which caused duplicate
    // greetings.
    if (useSession.getState().messages.length === 0) {
      addMessage({
        id: cryptoRandom(),
        role: "tutor",
        content: greetingByLevel[level],
        createdAt: Date.now(),
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level]);

  useEffect(() => {
    if (scrollerRef.current) {
      scrollerRef.current.scrollTop = scrollerRef.current.scrollHeight;
    }
  }, [messages, pending]);

  useEffect(() => {
    if (!ttsSupported) return;
    if (!voiceAutoSpeak && !tutorSpeaking) return;
    if (speakingCheckRef.current) {
      window.clearInterval(speakingCheckRef.current);
    }
    speakingCheckRef.current = window.setInterval(() => {
      const speaking = window.speechSynthesis.speaking;
      setTutorSpeaking((prev) => (prev !== speaking ? speaking : prev));
    }, 350);
    return () => {
      if (speakingCheckRef.current) {
        window.clearInterval(speakingCheckRef.current);
      }
    };
  }, [ttsSupported, voiceAutoSpeak, tutorSpeaking]);

  useEffect(() => () => cancelSpeech(), []);

  // Lead capture auto-trigger: after ~8 tutor turns, if not captured and not
  // dismissed recently. Dismissal cools down for 12 hours.
  const tutorMessageCount = useMemo(
    () => messages.filter((m) => m.role === "tutor").length,
    [messages],
  );
  useEffect(() => {
    if (capturedLead) return;
    if (leadOpen) return;
    if (tutorMessageCount < 8) return;
    const cooldownMs = 12 * 60 * 60 * 1000;
    if (leadDismissedAt && Date.now() - leadDismissedAt < cooldownMs) return;
    // Reacting to an external counter (chat history length); the open transition
    // is idempotent — guarded above by `if (leadOpen) return`.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLeadOpen(true);
  }, [tutorMessageCount, capturedLead, leadDismissedAt, leadOpen]);

  const sendRequest = useCallback(
    async (text: string, channel: ChatChannel) => {
      if (!personalization) {
        setError("Please finish personalization before chatting.");
        return;
      }
      setError(null);
      cancelSpeech({ fade: true });

      const userMsg: ChatMessage = {
        id: cryptoRandom(),
        role: "user",
        content: text,
        createdAt: Date.now(),
        channel,
      };
      addMessage(userMsg);
      setLastUserMessage(text);
      setPending(true);

      const requestBody: ChatApiRequestBody = {
        message: text,
        level,
        personalization,
        depth: learningDepth,
        uiLang: lang,
        discussedTopics,
        userMistakes,
        history: messages.map((m) => ({ role: m.role, content: m.content })),
        channel,
        writingBaseline,
        skills: testResult?.skills ?? null,
        weakUnits: learnerProfile?.grammar.weakUnits ?? undefined,
      };

      // We do NOT pre-allocate the tutor bubble. The typing indicator (pending
      // state) is the loading UI; the bubble appears only when the FIRST delta
      // arrives. Otherwise the user sees a confusing empty bubble + typing
      // dots together. `tutorMsgAdded` gates the first append.
      const tutorMsgId = cryptoRandom();
      let tutorMsgAdded = false;
      const ensureTutorBubble = (initial: string) => {
        if (tutorMsgAdded) return;
        addMessage({
          id: tutorMsgId,
          role: "tutor",
          content: initial,
          createdAt: Date.now(),
          channel,
        });
        tutorMsgAdded = true;
      };

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            // Opt into streaming. Server returns NDJSON with delta + done events.
            Accept: "application/x-ndjson",
          },
          body: JSON.stringify(requestBody),
        });

        if (!res.ok) {
          const errBody = await res.json().catch(() => ({}));
          throw new Error(
            errBody.error || `Tutor service responded with ${res.status}.`,
          );
        }

        let finalReply = "";
        let finalVocab: ChatApiResponseBody["vocab"] = [];
        let finalMistakes: string[] = [];
        let finalMode: ChatApiResponseBody["mode"] = "live";
        let finalProvider: ChatApiResponseBody["provider"] = "gemini";

        const ct = res.headers.get("content-type") || "";
        if (ct.includes("application/x-ndjson") && res.body) {
          const reader = res.body.getReader();
          const decoder = new TextDecoder();
          let buf = "";
          let acc = "";
          const stripTail = (s: string): string => {
            // Hide [[VOCAB:]] / [[MISTAKES:]] from the bubble while streaming.
            // The "done" event provides the canonical cleaned reply at the end.
            const vIdx = s.indexOf("[[VOCAB:");
            const mIdx = s.indexOf("[[MISTAKES:");
            const cuts = [vIdx, mIdx].filter((i) => i >= 0);
            if (cuts.length === 0) return s;
            return s.slice(0, Math.min(...cuts)).trimEnd();
          };
          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            buf += decoder.decode(value, { stream: true });
            let nl = buf.indexOf("\n");
            while (nl !== -1) {
              const line = buf.slice(0, nl).trim();
              buf = buf.slice(nl + 1);
              nl = buf.indexOf("\n");
              if (!line) continue;
              try {
                const evt = JSON.parse(line) as
                  | { type: "delta"; text: string }
                  | {
                      type: "done";
                      reply: string;
                      mode: ChatApiResponseBody["mode"];
                      provider: ChatApiResponseBody["provider"];
                      offTopic?: boolean;
                      vocab?: ChatApiResponseBody["vocab"];
                      mistakes?: string[];
                    };
                if (evt.type === "delta") {
                  acc += evt.text;
                  const display = stripTail(acc);
                  if (!display) continue; // Skip until we have non-block text.
                  if (!tutorMsgAdded) ensureTutorBubble(display);
                  else updateMessage(tutorMsgId, { content: display });
                } else if (evt.type === "done") {
                  finalReply = evt.reply;
                  finalVocab = evt.vocab ?? [];
                  finalMistakes = evt.mistakes ?? [];
                  finalMode = evt.mode;
                  finalProvider = evt.provider;
                  if (!tutorMsgAdded) ensureTutorBubble(evt.reply);
                  else updateMessage(tutorMsgId, { content: evt.reply });
                }
              } catch {
                /* malformed line — skip silently */
              }
            }
          }
        } else {
          // Fallback path: server didn't stream (older deploy, mock branch, etc.)
          const data = (await res.json()) as ChatApiResponseBody;
          finalReply = data.reply;
          finalVocab = data.vocab ?? [];
          finalMistakes = data.mistakes ?? [];
          finalMode = data.mode;
          finalProvider = data.provider;
          ensureTutorBubble(data.reply);
        }

        setMode(finalMode);
        setProvider(finalProvider);

        if (finalVocab.length) addBankedWords(finalVocab);

        const lower = text.toLowerCase();
        for (const kw of sourceMaterial.keywords) {
          if (lower.includes(kw)) appendDiscussedTopic(kw);
        }
        if (finalMistakes.length) {
          for (const m of finalMistakes) appendUserMistake(m);
        }

        recordActivity(channel === "voice" ? 2 : 1);
        applyAutoPlanProgress();

        if (channel === "voice" && voiceAutoSpeak && finalReply) {
          const tutorVoiceId = personalization?.tutor
            ? TUTOR_BY_ID[personalization.tutor].elevenLabsVoiceId
            : undefined;
          void speakSmart(finalReply, {
            lang:
              lang === "ru" ? "ru-RU" : lang === "kz" ? "kk-KZ" : "en-US",
            rate: 0.98,
            preferElevenLabs: ttsProvider === "elevenlabs",
            voiceId: tutorVoiceId,
          });
        }
      } catch (e) {
        setError(
          e instanceof Error
            ? e.message
            : "Something went wrong reaching the tutor.",
        );
      } finally {
        setPending(false);
      }
    },
    [
      personalization,
      level,
      learningDepth,
      lang,
      ttsProvider,
      discussedTopics,
      userMistakes,
      messages,
      voiceAutoSpeak,
      writingBaseline,
      testResult?.skills,
      learnerProfile?.grammar.weakUnits,
      addMessage,
      updateMessage,
      addBankedWords,
      appendDiscussedTopic,
      appendUserMistake,
      recordActivity,
      applyAutoPlanProgress,
    ],
  );

  const handleText = (text: string) => {
    void sendRequest(text, "text");
  };

  const handleVoiceSubmit = (text: string) => {
    if (!text.trim()) return;
    void sendRequest(text.trim(), "voice");
    setVoiceDraft("");
  };

  const retryLast = () => {
    if (lastUserMessage) void sendRequest(lastUserMessage, "text");
  };

  const replayLastTutor = () => {
    const lastTutor = [...messages].reverse().find((m) => m.role === "tutor");
    if (!lastTutor) return;
    const tutorVoiceId = personalization?.tutor
      ? TUTOR_BY_ID[personalization.tutor].elevenLabsVoiceId
      : undefined;
    void speakSmart(lastTutor.content, {
      lang:
        lang === "ru" ? "ru-RU" : lang === "kz" ? "kk-KZ" : "en-US",
      rate: 0.98,
      voiceId: tutorVoiceId,
      preferElevenLabs: ttsProvider === "elevenlabs",
    });
  };

  const stopSpeaking = () => {
    cancelSpeech({ fade: true });
    setTutorSpeaking(false);
  };

  const voice = useVoiceRecognition({
    // Browser SpeechRecognition expects a BCP-47 tag. Match the UI language so
    // a RU/KZ learner can dictate questions in their own language; English UI
    // stays on US English. Chrome/Safari support all three.
    lang: lang === "ru" ? "ru-RU" : lang === "kz" ? "kk-KZ" : "en-US",
    onResult: (text, isFinal) => {
      setVoiceDraft(text);
      if (isFinal && text.trim().length > 0) {
        handleVoiceSubmit(text);
      }
    },
    onError: (msg) => {
      setError(`Voice error: ${msg}. Try again or switch to text.`);
    },
  });

  if (!personalization) {
    return (
      <div className="max-w-md mx-auto text-center surface-card shadow-[var(--shadow-soft)] p-8">
        <div className="w-12 h-12 rounded-full bg-[color:var(--color-violet-50)] border border-[color:var(--color-violet-100)] flex items-center justify-center mx-auto mb-4 text-[color:var(--color-violet-500)]">
          <Settings className="w-5 h-5" strokeWidth={2.4} />
        </div>
        <h2
          className="text-xl font-bold tracking-tight"
          style={{ fontFamily: "var(--font-space-grotesk), system-ui, sans-serif" }}
        >
          {t.homeNeedPersonalization}
        </h2>
        <p className="mt-2 text-sm text-[color:var(--color-ink-soft)]">
          {t.homeNeedPersonalizationBody}
        </p>
        <button
          type="button"
          onClick={() => setStage("personalize")}
          className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 rounded-[var(--radius-button)] text-white font-semibold shadow-[var(--shadow-soft)]"
          style={{
            background:
              "linear-gradient(135deg, var(--color-violet-500) 0%, var(--color-violet-600) 100%)",
          }}
        >
          {t.homeOpenPersonalization}
        </button>
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-[1fr_320px] gap-5 lg:gap-6 lg:flex-1 lg:min-h-0 min-h-[640px]">
      <div className="flex flex-col surface-card shadow-[var(--shadow-card)] overflow-hidden min-h-[520px] lg:min-h-0">
        <header className="flex items-center justify-between gap-3 px-4 sm:px-5 py-4 border-b border-[color:var(--color-line)] bg-gradient-to-r from-white via-[color:var(--color-violet-50)] to-white">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <TutorSwitcher tutorSpeaking={tutorSpeaking} />
            <div className="hidden sm:flex items-center gap-1.5 flex-wrap text-[11px] text-[color:var(--color-ink-muted)]">
              {mode === "mock" && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-700 font-semibold text-[10px] border border-amber-100">
                  <Sparkles className="w-2.5 h-2.5" />
                  {t.chatMockMode}
                </span>
              )}
              {mode === "live" && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold text-[10px] border border-emerald-100">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 live-pulse" />
                  {provider === "gemini" ? "Gemini" : t.chatLiveMode}
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {elevenLabsReady && (
              <button
                type="button"
                onClick={() =>
                  setTtsProvider(
                    ttsProvider === "elevenlabs" ? "browser" : "elevenlabs",
                  )
                }
                aria-label={
                  ttsProvider === "elevenlabs"
                    ? t.voiceElevenLabs
                    : t.voiceBrowser
                }
                title={
                  ttsProvider === "elevenlabs"
                    ? t.voiceElevenLabs
                    : t.voiceBrowser
                }
                className={clsx(
                  "px-2 h-9 rounded-xl text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors",
                  ttsProvider === "elevenlabs"
                    ? "bg-gradient-to-br from-[color:var(--color-violet-500)] to-[color:var(--color-cyan-400)] text-white border border-[color:var(--color-violet-600)]"
                    : "bg-white border border-[color:var(--color-line)] text-[color:var(--color-ink-soft)]",
                )}
              >
                {ttsProvider === "elevenlabs" ? "11L" : "OS"}
              </button>
            )}
            {(ttsSupported || elevenLabsReady) && (
              <button
                type="button"
                onClick={() => setVoiceAutoSpeak(!voiceAutoSpeak)}
                aria-label={voiceAutoSpeak ? t.voiceMute : t.voiceUnmute}
                title={voiceAutoSpeak ? t.voiceMute : t.voiceUnmute}
                className={clsx(
                  "w-9 h-9 rounded-xl flex items-center justify-center transition-colors",
                  voiceAutoSpeak
                    ? "bg-[color:var(--color-violet-50)] text-[color:var(--color-violet-600)] border border-[color:var(--color-violet-100)]"
                    : "bg-white border border-[color:var(--color-line)] text-[color:var(--color-ink-muted)]",
                )}
              >
                {voiceAutoSpeak ? (
                  <Volume2 className="w-4 h-4" strokeWidth={2.4} />
                ) : (
                  <VolumeX className="w-4 h-4" strokeWidth={2.4} />
                )}
              </button>
            )}
            <LevelBadge level={level} size="sm" />
          </div>
        </header>

        <div className="px-4 sm:px-5 py-2.5 border-b border-[color:var(--color-line)] bg-white flex items-center justify-between gap-3 flex-wrap">
          <div className="flex flex-col min-w-0">
            <span className="text-[11px] font-semibold text-[color:var(--color-ink-muted)] uppercase tracking-[0.16em]">
              {t.chatAnswerDepth}
            </span>
            <span
              className="text-[11px] text-[color:var(--color-ink-soft)] truncate"
              title={`${sourceCitation.book} — ${sourceCitation.units}`}
            >
              {t.chatSourceLabel}:{" "}
              <span className="font-semibold">{sourceCitation.book}</span> ·{" "}
              {sourceCitation.units}
            </span>
          </div>
          <DepthToggle
            value={learningDepth}
            onChange={setLearningDepth}
            compact
          />
        </div>

        <div
          ref={scrollerRef}
          className="flex-1 overflow-y-auto scrollbar-soft px-4 sm:px-5 py-5 space-y-4 bg-gradient-to-b from-white/30 via-transparent to-white/30"
        >
          <AnimatePresence initial={false}>
            {messages.map((m) => (
              <MessageBubble key={m.id} message={m} />
            ))}
            {pending && <TypingBubble key="typing" />}
          </AnimatePresence>
        </div>

        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 6, height: 0 }}
              animate={{ opacity: 1, y: 0, height: "auto" }}
              exit={{ opacity: 0, y: 6, height: 0 }}
              className="mx-4 sm:mx-5 mb-3 overflow-hidden"
            >
              <div className="flex items-start gap-2 text-sm text-[color:var(--color-rose-500)] bg-rose-50 border border-rose-100 rounded-xl px-3 py-2.5">
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span className="flex-1">{error}</span>
                {lastUserMessage && (
                  <button
                    type="button"
                    onClick={retryLast}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[color:var(--color-rose-500)] hover:text-[color:var(--color-ink)] px-2 py-0.5 rounded-full border border-rose-200 hover:bg-white transition-colors"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Retry
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="border-t border-[color:var(--color-line)] bg-white p-3 sm:p-4">
          {liveKitOpen && (
            <VoiceRoom onClose={() => setLiveKitOpen(false)} />
          )}

          {/* Prominent voice-call CTA — hard to miss, adult-friendly copy */}
          {liveKitConfigured && !liveKitOpen && (
            <motion.button
              type="button"
              onClick={() => setLiveKitOpen(true)}
              whileHover={{ y: -1 }}
              className="w-full mb-3 group relative overflow-hidden rounded-2xl border border-[color:var(--color-violet-200)] bg-gradient-to-br from-[color:var(--color-violet-50)] via-white to-[color:var(--color-violet-50)]/60 px-4 py-3 text-left hover:border-[color:var(--color-violet-300)] hover:shadow-[var(--shadow-soft)] transition-all"
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-11 h-11 rounded-full flex items-center justify-center text-white shadow-[var(--shadow-soft)] flex-shrink-0 group-hover:scale-105 transition-transform"
                  style={{
                    background:
                      "linear-gradient(135deg, var(--color-violet-500), var(--color-cyan-400))",
                  }}
                >
                  <Radio className="w-5 h-5" strokeWidth={2.4} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold text-[color:var(--color-ink)] leading-tight">
                    {t.chatLiveKitCallTitle}
                  </div>
                  <div className="text-xs text-[color:var(--color-ink-soft)] mt-0.5 leading-snug">
                    {t.chatLiveKitCallSubtitle}
                  </div>
                </div>
                <span className="text-[color:var(--color-violet-500)] group-hover:translate-x-0.5 transition-transform flex-shrink-0">
                  →
                </span>
              </div>
            </motion.button>
          )}

          <div className="flex items-center gap-1.5 mb-3 flex-wrap">
            <button
              type="button"
              onClick={() => {
                setVoiceMode(false);
                if (voice.listening) voice.stop();
              }}
              className={clsx(
                "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors",
                !voiceMode
                  ? "bg-[color:var(--color-violet-500)] text-white"
                  : "text-[color:var(--color-ink-soft)] hover:text-[color:var(--color-violet-600)]",
              )}
            >
              <Settings className="w-3 h-3" />
              {t.chatTextMode}
            </button>
            <button
              type="button"
              onClick={() => {
                if (!voiceRecSupported) {
                  setError(t.chatVoiceNotSupported);
                  return;
                }
                setVoiceMode(true);
              }}
              className={clsx(
                "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors",
                voiceMode
                  ? "bg-[color:var(--color-violet-500)] text-white"
                  : "text-[color:var(--color-ink-soft)] hover:text-[color:var(--color-violet-600)]",
              )}
            >
              <Mic className="w-3 h-3" />
              {t.chatVoiceMode}
            </button>
            {tutorSpeaking && (
              <button
                type="button"
                onClick={stopSpeaking}
                className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-rose-50 text-[color:var(--color-rose-500)] border border-rose-100 hover:bg-rose-100 transition-colors"
              >
                <Square className="w-3 h-3" />
                {t.chatStopVoice}
              </button>
            )}
            {!tutorSpeaking && ttsSupported && (
              <button
                type="button"
                onClick={replayLastTutor}
                className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-[color:var(--color-ink-soft)] hover:bg-[color:var(--color-violet-50)] hover:text-[color:var(--color-violet-600)] transition-colors"
              >
                <History className="w-3 h-3" />
                {t.chatReplayLast}
              </button>
            )}
          </div>

          {!voiceMode ? (
            <ChatInput
              onSend={handleText}
              disabled={pending}
              placeholder={t.chatPlaceholder(level, personalization.style)}
            />
          ) : (
            <VoicePanel
              listening={voice.listening}
              start={voice.start}
              stop={voice.stop}
              transcript={voiceDraft || voice.transcript}
              onManualSubmit={() => {
                const text = voiceDraft || voice.transcript;
                if (text.trim()) handleVoiceSubmit(text.trim());
              }}
              onClear={() => {
                voice.reset();
                setVoiceDraft("");
              }}
              disabled={pending}
              supported={voiceRecSupported}
              labelListening={t.chatListening}
              labelPress={t.chatPressToSpeak}
              labelSay={t.chatSaySomething}
              labelClear={t.clear}
              labelSend={t.send}
              labelUnsupported={t.chatVoiceNotSupported}
            />
          )}
        </div>
      </div>

      <aside className="space-y-4 lg:overflow-y-auto lg:scrollbar-soft lg:pr-1">
        <StreakCard
          streakDays={streakDays}
          minutesToday={minutesToday}
          minutesTarget={minutesTarget}
        />
        <SkillsCard skills={skills} />
        {!capturedLead && (
          <button
            type="button"
            onClick={() => setLeadOpen(true)}
            className="surface-card shadow-[var(--shadow-soft)] p-4 w-full text-left hover:shadow-[var(--shadow-pop)] transition-shadow group"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="eyebrow text-[color:var(--color-violet-600)]">
                  {t.leadOpen}
                </div>
                <div className="mt-1 text-sm font-semibold text-[color:var(--color-ink)] leading-tight">
                  {t.leadTitle}
                </div>
              </div>
              <span className="w-8 h-8 rounded-full bg-gradient-to-br from-[color:var(--color-violet-500)] to-[color:var(--color-cyan-500)] text-white flex items-center justify-center text-sm font-bold group-hover:scale-105 transition-transform">
                →
              </span>
            </div>
          </button>
        )}
        <PlanCard onAsk={(t) => sendRequest(t, "text")} />
        <LessonNoteCard onAsk={(t) => sendRequest(t, "text")} />
        <VocabCard />
        {bankedVocab.length === 0 && discussedTopics.length === 0 && (
          <div className="surface-card shadow-[var(--shadow-soft)] p-4">
            <div className="eyebrow text-[color:var(--color-ink-muted)]">
              Session memory
            </div>
            <p className="mt-2 text-xs text-[color:var(--color-ink-soft)] leading-relaxed">
              As you chat, the tutor remembers what we&apos;ve discussed and
              the words you&apos;ve picked up.
            </p>
          </div>
        )}
      </aside>

      <LeadCaptureModal
        open={leadOpen}
        onClose={() => {
          useSession.getState().dismissLead();
          setLeadOpen(false);
        }}
        source={tutorMessageCount >= 8 ? "modal" : "manual"}
      />
    </div>
  );
}

function VoicePanel({
  listening,
  start,
  stop,
  transcript,
  onManualSubmit,
  onClear,
  disabled,
  supported,
  labelListening,
  labelPress,
  labelSay,
  labelClear,
  labelSend,
  labelUnsupported,
}: {
  listening: boolean;
  start: () => void;
  stop: () => void;
  transcript: string;
  onManualSubmit: () => void;
  onClear: () => void;
  disabled: boolean;
  supported: boolean;
  labelListening: string;
  labelPress: string;
  labelSay: string;
  labelClear: string;
  labelSend: string;
  labelUnsupported: string;
}) {
  if (!supported) {
    return (
      <div className="rounded-2xl border-2 border-dashed border-[color:var(--color-line-strong)] p-4 text-center">
        <MicOff className="w-6 h-6 mx-auto text-[color:var(--color-ink-muted)]" />
        <p className="mt-2 text-sm text-[color:var(--color-ink-soft)]">
          {labelUnsupported}
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border-2 border-[color:var(--color-violet-200)] bg-gradient-to-br from-[color:var(--color-violet-50)]/60 to-white p-4">
      <div className="flex items-center gap-3">
        <motion.button
          type="button"
          onClick={() => (listening ? stop() : start())}
          disabled={disabled}
          aria-label={listening ? "Stop recording" : "Start recording"}
          className={clsx(
            "relative w-14 h-14 rounded-full flex items-center justify-center text-white shadow-[var(--shadow-soft)] transition-all",
            listening
              ? "bg-[color:var(--color-rose-500)] live-pulse"
              : "",
            !listening && disabled && "bg-[color:var(--color-line-strong)]",
          )}
          style={
            !listening && !disabled
              ? {
                  background:
                    "linear-gradient(135deg, var(--color-violet-500) 0%, var(--color-violet-600) 100%)",
                }
              : undefined
          }
        >
          {listening ? (
            <Square className="w-5 h-5" strokeWidth={3} />
          ) : (
            <Mic className="w-5 h-5" strokeWidth={2.4} />
          )}
        </motion.button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span
              className={clsx(
                "text-[11px] font-bold uppercase tracking-[0.16em]",
                listening
                  ? "text-[color:var(--color-rose-500)]"
                  : "text-[color:var(--color-ink-muted)]",
              )}
            >
              {listening ? labelListening : labelPress}
            </span>
            {listening && <SoundWave />}
          </div>
          <div className="mt-1 text-sm text-[color:var(--color-ink)] min-h-[1.5em] leading-snug">
            {transcript || (
              <span className="text-[color:var(--color-ink-muted)] italic">
                {labelSay}
              </span>
            )}
          </div>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={onClear}
          disabled={disabled || (!transcript && !listening)}
          className="text-xs font-semibold text-[color:var(--color-ink-soft)] px-3 py-1.5 rounded-full hover:bg-white border border-transparent hover:border-[color:var(--color-line)] transition-colors disabled:opacity-50"
        >
          {labelClear}
        </button>
        <button
          type="button"
          onClick={onManualSubmit}
          disabled={disabled || !transcript.trim()}
          className={clsx(
            "ml-auto inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-colors",
            disabled || !transcript.trim()
              ? "bg-[color:var(--color-line)] text-[color:var(--color-ink-muted)]"
              : "bg-[color:var(--color-violet-500)] text-white hover:bg-[color:var(--color-violet-600)]",
          )}
        >
          {labelSend}
        </button>
      </div>
      <p className="mt-2 text-[10px] text-[color:var(--color-ink-muted)] leading-relaxed">
        Speech is captured in your browser only — your audio doesn&apos;t leave
        the device until the recognized text is sent to the tutor.
      </p>
    </div>
  );
}

function SoundWave() {
  return (
    <div className="flex items-end gap-0.5 h-4">
      {[0, 1, 2, 3, 4].map((i) => (
        <motion.span
          key={i}
          className="w-0.5 bg-[color:var(--color-rose-500)] rounded-full"
          animate={{ height: ["20%", "100%", "40%", "85%", "30%"] }}
          transition={{
            duration: 0.9,
            repeat: Infinity,
            repeatType: "mirror",
            delay: i * 0.08,
          }}
          style={{ height: "30%" }}
        />
      ))}
    </div>
  );
}
