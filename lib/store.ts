"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type {
  AdaptiveAnswer,
  BankedWord,
  CapturedLead,
  Cefr,
  ChatMessage,
  LearningDepth,
  Personalization,
  PlanItem,
  Stage,
  TestResult,
  WritingBaseline,
} from "@/types";
import type { Lang } from "@/lib/i18n";
import type { LearnerProfile } from "@/lib/level-test-flow";
import { inferAutoPlanProgress } from "@/lib/plan";
import {
  fetchServerProfile,
  pushMistakes,
  pushTopics,
  pushVocab,
  syncSnapshot,
} from "@/lib/profile-sync";

const DEFAULT_PERSONALIZATION: Personalization = {
  goal: "general",
  interests: [],
  minutesPerDay: 15,
  style: "friendly",
};

interface SessionState {
  stage: Stage;
  hydrated: boolean;
  level: Cefr | null;
  testResult: TestResult | null;
  learnerProfile: LearnerProfile | null;
  testAnswers: AdaptiveAnswer[];
  personalization: Personalization | null;
  messages: ChatMessage[];
  discussedTopics: string[];
  userMistakes: string[];
  bankedVocab: BankedWord[];
  todayPlan: PlanItem[];
  planDate: string | null;
  streakDays: number;
  lastActiveDate: string | null;
  minutesToday: number;
  minutesUpdatedAt: number | null;
  voiceEnabled: boolean;
  voiceAutoSpeak: boolean;
  learningDepth: LearningDepth;
  lang: Lang;
  ttsProvider: "elevenlabs" | "browser";
  writingBaseline: WritingBaseline | null;
  capturedLead: CapturedLead | null;
  leadDismissedAt: number | null;

  setStage: (stage: Stage) => void;
  setLevel: (level: Cefr) => void;
  setTestResult: (result: TestResult) => void;
  setLearnerProfile: (profile: LearnerProfile) => void;
  setTestAnswers: (answers: AdaptiveAnswer[]) => void;
  setWritingBaseline: (baseline: WritingBaseline | null) => void;
  setPersonalization: (p: Personalization) => void;
  patchPersonalization: (p: Partial<Personalization>) => void;
  setTodayPlan: (plan: PlanItem[], dateKey: string) => void;
  togglePlanItem: (id: string) => void;
  applyAutoPlanProgress: () => void;
  addMessage: (m: ChatMessage) => void;
  updateMessage: (id: string, patch: Partial<ChatMessage>) => void;
  appendDiscussedTopic: (topic: string) => void;
  appendUserMistake: (mistake: string) => void;
  addBankedWords: (words: BankedWord[]) => void;
  recordActivity: (deltaMinutes?: number) => void;
  setVoiceEnabled: (v: boolean) => void;
  setVoiceAutoSpeak: (v: boolean) => void;
  setLearningDepth: (depth: LearningDepth) => void;
  setLang: (lang: Lang) => void;
  setTtsProvider: (p: "elevenlabs" | "browser") => void;
  setCapturedLead: (lead: CapturedLead) => void;
  dismissLead: () => void;
  retakeTest: () => void;
  resetAll: () => void;
  markHydrated: () => void;
}

const initialState = {
  stage: "start" as Stage,
  level: null as Cefr | null,
  testResult: null as TestResult | null,
  learnerProfile: null as LearnerProfile | null,
  testAnswers: [] as AdaptiveAnswer[],
  personalization: null as Personalization | null,
  messages: [] as ChatMessage[],
  discussedTopics: [] as string[],
  userMistakes: [] as string[],
  bankedVocab: [] as BankedWord[],
  todayPlan: [] as PlanItem[],
  planDate: null as string | null,
  streakDays: 0,
  lastActiveDate: null as string | null,
  minutesToday: 0,
  minutesUpdatedAt: null as number | null,
  voiceEnabled: true,
  voiceAutoSpeak: true,
  learningDepth: "deep" as LearningDepth,
  lang: "en" as Lang,
  ttsProvider: "elevenlabs" as "elevenlabs" | "browser",
  writingBaseline: null as WritingBaseline | null,
  capturedLead: null as CapturedLead | null,
  leadDismissedAt: null as number | null,
};

function todayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function isYesterday(prev: string, today: string): boolean {
  const a = new Date(prev + "T00:00:00");
  const b = new Date(today + "T00:00:00");
  const diff = (b.getTime() - a.getTime()) / 86_400_000;
  return diff === 1;
}

async function mergeServerProfile(): Promise<void> {
  const profile = await fetchServerProfile();
  if (!profile) return;
  const store = useSession.getState();

  const patch: Partial<SessionState> = {};
  if (!store.level && profile.level) {
    patch.level = profile.level;
  }
  if (profile.lang && profile.lang !== store.lang) {
    // Only adopt server lang if user hasn't actively switched yet (default "en").
    if (store.lang === "en") patch.lang = profile.lang;
  }
  if (!store.testResult && profile.skills) {
    patch.testResult = {
      level: (profile.level as Cefr) ?? store.level ?? "B1",
      correctCount: 0,
      totalCount: 0,
      verdict: "",
      startsWith: "",
      skills: profile.skills,
    };
  }
  if (!store.personalization) {
    patch.personalization = {
      goal: (profile.goal as Personalization["goal"]) ?? "general",
      interests: profile.interests,
      minutesPerDay:
        (profile.minutesPerDay as Personalization["minutesPerDay"]) ?? 15,
      style: (profile.style as Personalization["style"]) ?? "friendly",
      tutor: (profile.tutor as Personalization["tutor"]) ?? undefined,
    };
  }
  if (!store.writingBaseline && profile.writing) {
    patch.writingBaseline = {
      sample: "",
      prompt: "",
      assessment: {
        grammarScore: profile.writing.grammar,
        vocabScore: profile.writing.vocab,
        coherenceScore: profile.writing.coherence,
        recalibratedLevel: (profile.level as Cefr) ?? store.level ?? "B1",
        mistakes: profile.writing.focus,
        strengths: profile.writing.strengths,
        feedback: "",
      },
    };
  }

  if (profile.topics.length) {
    const seen = new Set(store.discussedTopics);
    const merged = [...store.discussedTopics];
    for (const t of profile.topics) {
      if (!seen.has(t)) {
        merged.push(t);
        seen.add(t);
      }
    }
    patch.discussedTopics = merged.slice(-16);
  }
  if (profile.mistakes.length) {
    const seen = new Set(store.userMistakes);
    const merged = [...store.userMistakes];
    for (const m of profile.mistakes) {
      if (!seen.has(m)) {
        merged.push(m);
        seen.add(m);
      }
    }
    patch.userMistakes = merged.slice(-10);
  }
  if (profile.vocab.length) {
    const seen = new Set(store.bankedVocab.map((w) => w.word.toLowerCase()));
    const merged: BankedWord[] = [...store.bankedVocab];
    for (const word of profile.vocab) {
      if (!seen.has(word.toLowerCase())) {
        merged.push({ word, addedAt: Date.now() });
        seen.add(word.toLowerCase());
      }
    }
    patch.bankedVocab = merged.slice(-80);
  }

  if (Object.keys(patch).length > 0) {
    useSession.setState(patch as Partial<SessionState>);
  }
}

export const useSession = create<SessionState>()(
  persist(
    (set, get) => ({
      ...initialState,
      hydrated: false,
      setStage: (stage) => set({ stage }),
      setLevel: (level) => {
        set({ level });
        void syncSnapshot({ level });
      },
      setTestResult: (testResult) => {
        set({ testResult, level: testResult.level });
        void syncSnapshot({ level: testResult.level, testResult });
      },
      setLearnerProfile: (learnerProfile) => set({ learnerProfile }),
      setTestAnswers: (testAnswers) => set({ testAnswers }),
      setWritingBaseline: (writingBaseline) => {
        set({ writingBaseline });
        void syncSnapshot({ writingBaseline });
      },
      setPersonalization: (personalization) => {
        set({ personalization });
        void syncSnapshot({ personalization });
      },
      patchPersonalization: (p) => {
        set((s) => ({
          personalization: {
            ...(s.personalization ?? DEFAULT_PERSONALIZATION),
            ...p,
          },
        }));
        const merged = get().personalization;
        if (merged) void syncSnapshot({ personalization: merged });
      },
      setTodayPlan: (todayPlan, planDate) => set({ todayPlan, planDate }),
      togglePlanItem: (id) =>
        set((s) => ({
          todayPlan: s.todayPlan.map((item) =>
            item.id === id ? { ...item, done: !item.done } : item,
          ),
        })),
      applyAutoPlanProgress: () => {
        const s = get();
        if (s.todayPlan.length === 0 || s.messages.length === 0) return;
        const updates = inferAutoPlanProgress(s.todayPlan, s.messages);
        if (updates.length === 0) return;
        const byId = new Map(updates.map((u) => [u.id, u]));
        set({
          todayPlan: s.todayPlan.map((item) => {
            const u = byId.get(item.id);
            if (!u) return item;
            // Don't override manual progress
            if (item.done || item.autoDone) return item;
            return {
              ...item,
              done: u.done,
              autoDone: u.done,
              autoNote: u.autoNote,
            };
          }),
        });
      },
      addMessage: (message) =>
        set((s) => ({ messages: [...s.messages, message].slice(-60) })),
      updateMessage: (id, patch) =>
        set((s) => ({
          messages: s.messages.map((m) =>
            m.id === id ? { ...m, ...patch } : m,
          ),
        })),
      appendDiscussedTopic: (topic) => {
        const before = get().discussedTopics;
        if (before.includes(topic)) return;
        set({ discussedTopics: [...before, topic].slice(-16) });
        void pushTopics([topic]);
      },
      appendUserMistake: (mistake) => {
        set((s) => ({
          userMistakes: [...s.userMistakes, mistake].slice(-10),
        }));
        void pushMistakes([mistake]);
      },
      addBankedWords: (words) => {
        if (words.length === 0) return;
        const before = get().bankedVocab;
        const existing = new Set(before.map((w) => w.word.toLowerCase()));
        const fresh = words.filter(
          (w) => w.word && !existing.has(w.word.toLowerCase()),
        );
        if (fresh.length === 0) return;
        set({ bankedVocab: [...before, ...fresh].slice(-80) });
        void pushVocab(fresh);
      },
      recordActivity: (deltaMinutes = 1) => {
        const today = todayKey();
        const state = get();
        let streak = state.streakDays;
        let minutes = state.minutesToday;
        if (state.lastActiveDate !== today) {
          if (state.lastActiveDate && isYesterday(state.lastActiveDate, today)) {
            streak = state.streakDays + 1;
          } else {
            streak = 1;
          }
          minutes = 0;
        }
        minutes = Math.min(minutes + Math.max(0, deltaMinutes), 600);
        set({
          streakDays: streak,
          lastActiveDate: today,
          minutesToday: minutes,
          minutesUpdatedAt: Date.now(),
        });
      },
      setVoiceEnabled: (voiceEnabled) => set({ voiceEnabled }),
      setVoiceAutoSpeak: (voiceAutoSpeak) => set({ voiceAutoSpeak }),
      setLearningDepth: (learningDepth) => set({ learningDepth }),
      setLang: (lang) => set({ lang }),
      setTtsProvider: (ttsProvider) => set({ ttsProvider }),
      setCapturedLead: (capturedLead) => set({ capturedLead }),
      dismissLead: () => set({ leadDismissedAt: Date.now() }),
      retakeTest: () =>
        set({
          stage: "test",
          testAnswers: [],
          testResult: null,
          learnerProfile: null,
          level: null,
          writingBaseline: null,
        }),
      resetAll: () =>
        set({
          ...initialState,
          hydrated: true,
        }),
      markHydrated: () => set({ hydrated: true }),
    }),
    {
      name: "jts-ai-tutor-session-v2",
      version: 2,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        stage: s.stage,
        level: s.level,
        testResult: s.testResult,
        learnerProfile: s.learnerProfile,
        testAnswers: s.testAnswers,
        personalization: s.personalization,
        messages: s.messages,
        discussedTopics: s.discussedTopics,
        userMistakes: s.userMistakes,
        bankedVocab: s.bankedVocab,
        todayPlan: s.todayPlan,
        planDate: s.planDate,
        streakDays: s.streakDays,
        lastActiveDate: s.lastActiveDate,
        minutesToday: s.minutesToday,
        minutesUpdatedAt: s.minutesUpdatedAt,
        voiceEnabled: s.voiceEnabled,
        voiceAutoSpeak: s.voiceAutoSpeak,
        learningDepth: s.learningDepth,
        lang: s.lang,
        ttsProvider: s.ttsProvider,
        writingBaseline: s.writingBaseline,
      }),
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        const today = todayKey();
        if (state.lastActiveDate && state.lastActiveDate !== today) {
          state.minutesToday = 0;
          if (!isYesterday(state.lastActiveDate, today)) {
            state.streakDays = 0;
          }
        }
        state.markHydrated();
        // Best-effort merge with server memory. Local writes win for live
        // settings; lists union with what the learner accumulated on other
        // devices / across cache clears.
        void mergeServerProfile();
      },
    },
  ),
);
