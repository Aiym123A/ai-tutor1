"use client";

import { createContext, useContext } from "react";

export type Lang = "en" | "ru" | "kz";

export const LANG_LABEL: Record<Lang, string> = {
  en: "EN",
  ru: "RU",
  kz: "KZ",
};

export const LANG_FULL: Record<Lang, string> = {
  en: "English",
  ru: "Русский",
  kz: "Қазақша",
};

export type Dict = {
  // Common
  appName: string;
  appTagline: string;
  retake: string;
  reset: string;
  resetConfirm: string;
  back: string;
  next: string;
  previous: string;
  send: string;
  retry: string;
  loading: string;
  loadingSession: string;
  clear: string;

  // Stages
  stageStart: string;
  stageTest: string;
  stageWriting: string;
  stageResult: string;
  stageTutor: string;
  stagePersonalize: string;
  stageHome: string;

  // Journey
  journeyEta: string;
  journeyKicker: string;
  journeyStep1Title: string;
  journeyStep1Eta: string;
  journeyStep2Title: string;
  journeyStep2Eta: string;
  journeyStep3Title: string;
  journeyStep3Eta: string;
  journeyStep4Title: string;
  journeyStep4Eta: string;
  journeyNextHere: string;
  journeyNextLabel: string;

  // Stage hints (contextual "you are here / next" banner)
  stageHintStep: (n: number, total: number) => string;
  stageHintNext: string;
  stageHintFinal: string;
  stageHintTestTitle: string;
  stageHintTestBody: string;
  stageHintWritingTitle: string;
  stageHintWritingBody: string;
  stageHintResultTitle: string;
  stageHintResultBody: string;
  stageHintTutorTitle: string;
  stageHintTutorBody: string;
  stageHintPersonalizeTitle: string;
  stageHintPersonalizeBody: string;

  // Simplified hero / "learn more" accordion
  heroTagline: string;
  heroSubline: (n: number) => string;
  learnMoreOpen: string;
  learnMoreClose: string;
  learnMoreHint: string;

  // Writing check
  writingBadge: string;
  writingTitle: string;
  writingSubtitle: string;
  writingPlaceholder: string;
  writingMinHelper: (n: number) => string;
  writingWordsLabel: (n: number) => string;
  writingSubmit: string;
  writingSubmitting: string;
  writingTooShort: (n: number) => string;
  writingEnglishOnly: string;
  writingSkip: string;
  writingPromptBeginner: string;
  writingPromptIntermediate: string;
  writingPromptAdvanced: string;
  writingScoresTitle: string;
  writingScoreGrammar: string;
  writingScoreVocab: string;
  writingScoreCoherence: string;
  writingMistakesTitle: string;
  writingStrengthsTitle: string;
  writingFeedbackTitle: string;
  writingContinue: string;
  writingErrorGeneric: string;
  writingModeBadgeLive: string;
  writingModeBadgeMock: string;

  // Tier (3-program) labels
  tierBeginner: string;
  tierIntermediate: string;
  tierAdvanced: string;
  resultProgramLine: (tier: string, level: string) => string;
  resultLevelAdjustedNote: (from: string, to: string) => string;
  resultWritingBaselineTitle: string;

  // Welcome
  welcomeBadge: string;
  welcomeTitle1: string;
  welcomeTitle2: string;
  welcomeTitle3: string;
  welcomeSubtitle: (n: number) => string;
  welcomeContinue: string;
  welcomeStart: string;
  welcomeRetake: string;
  welcomeSavedLevel: (level: string) => string;
  welcomePillAdaptive: string;
  welcomePillVoice: string;
  welcomePillGrounded: string;
  welcomePillMemory: string;
  welcomeHowItWorks: string;
  welcomeStepFlow: string;
  welcomeStep1Title: string;
  welcomeStep1Body: (n: number) => string;
  welcomeStep2Title: string;
  welcomeStep2Body: string;
  welcomeStep3Title: string;
  welcomeStep3Body: string;
  welcomeWithoutKey1: string;
  welcomeWithoutKey2: string;
  welcomeMockMode: string;
  welcomeGroundedIn: (book: string) => string;

  // Landing — stats row
  statTestQuestions: string;
  statTestQuestionsSub: string;
  statCefr: string;
  statCefrSub: string;
  statMinutes: string;
  statMinutesSub: string;
  statSignup: string;
  statSignupSub: string;

  // Landing — How it works (detailed)
  howKicker: string;
  howTitle: string;
  howSubtitle: string;
  howStep1Tag: string;
  howStep1Title: string;
  howStep1Body: string;
  howStep1Chip: string;
  howStep2Tag: string;
  howStep2Title: string;
  howStep2Body: string;
  howStep2Chip: string;
  howStep3Tag: string;
  howStep3Title: string;
  howStep3Body: string;
  howStep3Chip: string;
  howStep4Tag: string;
  howStep4Title: string;
  howStep4Body: string;
  howStep4Chip: string;

  // Landing — CEFR levels
  levelsKicker: string;
  levelsTitle: string;
  levelsSubtitle: string;
  levelsBook: (book: string) => string;
  levelA1Desc: string;
  levelA2Desc: string;
  levelB1Desc: string;
  levelB2Desc: string;
  levelC1Desc: string;
  levelC2Desc: string;

  // Landing — Features
  featuresKicker: string;
  featuresTitle: string;
  featuresSubtitle: string;
  feat1Title: string;
  feat1Body: string;
  feat2Title: string;
  feat2Body: string;
  feat3Title: string;
  feat3Body: string;
  feat4Title: string;
  feat4Body: string;
  feat5Title: string;
  feat5Body: string;
  feat6Title: string;
  feat6Body: string;

  // Landing — Final CTA
  finalCtaTitle: string;
  finalCtaSubtitle: string;
  finalCtaButton: string;

  // Landing — Showcase chat
  showcaseKicker: string;
  showcaseTitle: string;
  showcaseSubtitle: string;
  showcaseLive: string;
  showcaseScript: { role: "user" | "tutor"; text: string }[];

  // Test
  testTitle: string;
  testProgress: (i: number, n: number) => string;
  testQuestionOfTotal: (i: number, n: number) => string;
  testPickFirst: string;
  testSeeMyLevel: string;
  testNextQuestion: string;
  testBackToStart: string;
  testPrevious: string;
  testListening: string;
  testListeningHelp: string;
  testListeningUnsupported: string;
  testPlay: string;
  testStop: string;
  testPreparingTest: string;
  testOpenPlaceholder: string;
  testOpenHint: string;
  testTypeAnswerFirst: string;
  testReadingLabel: string;

  // Result
  resultTitle: string;
  resultOf: (a: number, b: number) => string;
  resultPctCorrect: (n: number) => string;
  resultConfidence: (label: string) => string;
  resultConfidenceHigh: string;
  resultConfidenceMedium: string;
  resultConfidenceLow: string;
  resultNoYet: string;
  resultNoYetBody: string;
  resultStartTest: string;
  resultOpenTutor: string;
  resultPersonalize: string;
  resultRetake: string;
  resultSkillGrammar: string;
  resultSkillVocab: string;
  resultSkillReading: string;
  resultSkillListening: string;
  resultSkillSpeak: string;
  resultSkillNotMeasured: string;
  resultWeakSpotsTitle: string;
  resultWeakSpotsEmpty: string;

  // Personalize
  personalizeBadge: string;
  personalizeTitle: string;
  personalizeSubtitle: string;
  personalizeStep1: string;
  personalizeStep1Title: string;
  personalizeStep2: string;
  personalizeStep2Title: string;
  personalizeStep2Help: string;
  personalizeQuickPicks: string;
  personalizeAddTopic: string;
  personalizeAdd: string;
  personalizeStep3: string;
  personalizeStep3Title: string;
  personalizeStep4: string;
  personalizeStep4Title: string;
  personalizeBackToResult: string;
  personalizeSave: string;
  personalizeGoalWork: string;
  personalizeGoalWorkDesc: string;
  personalizeGoalTravel: string;
  personalizeGoalTravelDesc: string;
  personalizeGoalExam: string;
  personalizeGoalExamDesc: string;
  personalizeGoalGeneral: string;
  personalizeGoalGeneralDesc: string;
  personalizeMin5: string;
  personalizeMin5Sub: string;
  personalizeMin15: string;
  personalizeMin15Sub: string;
  personalizeMin30: string;
  personalizeMin30Sub: string;
  personalizeStyleFriendly: string;
  personalizeStyleFriendlyDesc: string;
  personalizeStyleStrict: string;
  personalizeStyleStrictDesc: string;
  personalizeStyleSocratic: string;
  personalizeStyleSocraticDesc: string;
  tutorPickTitle: string;
  tutorPickSubtitle: (name: string) => string;
  tutorStatHumor: string;
  tutorStatDepth: string;
  tutorStatStrictness: string;
  tutorPrev: string;
  tutorNext: string;
  tutorRecommendedBadge: string;
  tutorPreviewPlay: string;
  tutorPreviewStop: string;
  tutorPreviewLoading: string;
  tutorSwitchHeader: string;
  tutorBroName: string;
  tutorBroTagline: string;
  tutorBroDesc: string;
  tutorBroTags: string[];
  tutorCoachName: string;
  tutorCoachTagline: string;
  tutorCoachDesc: string;
  tutorCoachTags: string[];
  tutorProfessorName: string;
  tutorProfessorTagline: string;
  tutorProfessorDesc: string;
  tutorProfessorTags: string[];
  tutorSageName: string;
  tutorSageTagline: string;
  tutorSageDesc: string;
  tutorSageTags: string[];
  tutorHypeName: string;
  tutorHypeTagline: string;
  tutorHypeDesc: string;
  tutorHypeTags: string[];
  tutorSnarkName: string;
  tutorSnarkTagline: string;
  tutorSnarkDesc: string;
  tutorSnarkTags: string[];
  tutorGentleName: string;
  tutorGentleTagline: string;
  tutorGentleDesc: string;
  tutorGentleTags: string[];
  tutorEdgeName: string;
  tutorEdgeTagline: string;
  tutorEdgeDesc: string;
  tutorEdgeTags: string[];
  tutorVelvetName: string;
  tutorVelvetTagline: string;
  tutorVelvetDesc: string;
  tutorVelvetTags: string[];

  // Home / Chat
  homeNeedPersonalization: string;
  homeNeedPersonalizationBody: string;
  homeOpenPersonalization: string;
  chatTutor: string;
  chatMockMode: string;
  chatLiveMode: string;
  chatTextMode: string;
  chatVoiceMode: string;
  chatVoiceNotSupported: string;
  chatStopVoice: string;
  chatReplayLast: string;
  chatPlaceholder: (level: string, style: string) => string;
  chatAnswerDepth: string;
  chatDepthQuick: string;
  chatDepthDeep: string;
  chatDepthQuickTitle: string;
  chatDepthDeepTitle: string;
  chatPressToSpeak: string;
  chatListening: string;
  chatSaySomething: string;
  chatSourceLabel: string;
  chatErrorVoice: (msg: string) => string;
  chatRetry: string;
  chatTooShort: string;
  chatTypeFirst: string;
  chatEnterToSend: string;
  chatShiftEnterNewline: string;
  chatLiveKitOpen: string;
  chatLiveKitClose: string;
  chatLiveKitCallTitle: string;
  chatLiveKitCallSubtitle: string;
  chatLiveKitNoConfig: string;

  // Dashboard
  dashStreak: string;
  dashStreakDay: (n: number) => string;
  dashToday: string;
  dashTodayMin: (a: number, b: number) => string;
  dashSkills: string;
  dashPlan: string;
  dashPlanEmpty: string;
  dashPlanKindWarmup: string;
  dashPlanKindTopic: string;
  dashPlanKindDrill: string;
  dashPlanKindSpeak: string;
  dashPlanKindRecap: string;
  dashPlanAskTutor: string;
  dashPlanAutoBadge: string;
  dashPlanLegend: string;

  // Lesson note card
  noteTitle: string;
  noteEmpty: string;
  noteTopicsLabel: string;
  noteWordsLabel: string;
  noteMistakesLabel: string;
  noteHomeworkLabel: string;
  noteHomeworkDoNow: string;
  noteMaterialsLabel: string;
  noteCopy: string;
  noteCopied: string;
  dashVocab: string;
  dashVocabEmpty: string;
  dashSessionMemory: string;
  dashSessionMemoryBody: string;

  // Voice
  voiceMute: string;
  voiceUnmute: string;
  voiceElevenLabs: string;
  voiceBrowser: string;

  // Lead capture
  leadTitle: string;
  leadSubtitle: string;
  leadNameLabel: string;
  leadNamePlaceholder: string;
  leadContactLabel: string;
  leadContactPlaceholder: string;
  leadContactHint: string;
  leadSubmit: string;
  leadDismiss: string;
  leadSuccess: string;
  leadSuccessBody: string;
  leadError: string;
  leadOpen: string;

  // Voice conversation mode (LiveKit fullscreen)
  voiceModeConnecting: string;
  voiceModeWaiting: string;
  voiceModeIdle: string;
  voiceModeListening: string;
  voiceModeSpeaking: string;
  voiceModeThinking: string;
  voiceModeMute: string;
  voiceModeUnmute: string;
  voiceModeEnd: string;
  voiceModeError: string;
};

export const en: Dict = {
  appName: "JTS AI Tutor",
  appTagline: "Learn English · Voice Tutor",
  retake: "Retake test",
  reset: "Reset",
  resetConfirm:
    "Reset your session? Test result and chat history will be cleared.",
  back: "Back",
  next: "Next",
  previous: "Previous",
  send: "Send",
  retry: "Retry",
  loading: "Loading…",
  loadingSession: "Loading session…",
  clear: "Clear",

  stageStart: "Welcome",
  stageTest: "CEFR test",
  stageWriting: "Writing check",
  stageResult: "Result",
  stageTutor: "Pick tutor",
  stagePersonalize: "Tune",
  stageHome: "Tutor",

  journeyEta: "~5–7 min to your tutor",
  journeyKicker: "Your path today",
  journeyStep1Title: "Diagnostic",
  journeyStep1Eta: "~3 min",
  journeyStep2Title: "Personalize",
  journeyStep2Eta: "~1 min",
  journeyStep3Title: "Pick tutor",
  journeyStep3Eta: "~30 sec",
  journeyStep4Title: "Practice",
  journeyStep4Eta: "5–30 min/day",
  journeyNextHere: "You're here",
  journeyNextLabel: "Up next",

  stageHintStep: (n, total) => `Step ${n} of ${total}`,
  stageHintNext: "Up next",
  stageHintFinal: "Final step",
  stageHintTestTitle: "CEFR diagnostic",
  stageHintTestBody:
    "Adaptive questions across grammar, vocab and listening. Difficulty moves with every answer.",
  stageHintWritingTitle: "Short writing check",
  stageHintWritingBody:
    "One short sample so we can confirm your level and give the tutor a real example of your English.",
  stageHintResultTitle: "Your level",
  stageHintResultBody:
    "Here's your CEFR band, per-skill scores, and what the tutor will focus on next.",
  stageHintTutorTitle: "Pick your tutor",
  stageHintTutorBody:
    "Pick the voice and style that fits you. You can swap tutors any time later.",
  stageHintPersonalizeTitle: "Personalize the tutor",
  stageHintPersonalizeBody:
    "Tell us your goal, daily minutes and interests. Every tutor reply will be shaped by these.",

  heroTagline: "Get your real English level — then keep learning with a tutor.",
  heroSubline: (n) =>
    `${n} adaptive questions find your CEFR band. Then we tune a tutor to you.`,
  learnMoreOpen: "Learn more · levels, features",
  learnMoreClose: "Hide details",
  learnMoreHint: "For anyone who wants to dig into how it works.",

  writingBadge: "Writing checkpoint",
  writingTitle: "One short writing sample",
  writingSubtitle:
    "Your multiple-choice answers give us a tentative level. A short writing sample lets us confirm it and gives the tutor a real example of your English to learn from.",
  writingPlaceholder: "Write your answer here in English…",
  writingMinHelper: (n) =>
    `Aim for at least ${n} words. Don't overthink it — natural language beats perfect grammar.`,
  writingWordsLabel: (n) => `${n} ${n === 1 ? "word" : "words"}`,
  writingSubmit: "Submit for assessment",
  writingSubmitting: "Reading your writing…",
  writingTooShort: (n) => `Too short. Aim for at least ${n} words.`,
  writingEnglishOnly:
    "Please write in English. The tutor can only assess English writing here.",
  writingSkip: "Skip — use my test level",
  writingPromptBeginner:
    "Write 2–3 sentences about your day yesterday. Use simple words.",
  writingPromptIntermediate:
    "In about 40–60 words, describe a movie, book, or trip you recently enjoyed — and say why.",
  writingPromptAdvanced:
    "In 80–120 words, argue for or against this: \"Working from home is better than working in an office.\" Give one reason and one counter-point.",
  writingScoresTitle: "Your writing breakdown",
  writingScoreGrammar: "Grammar",
  writingScoreVocab: "Vocabulary",
  writingScoreCoherence: "Coherence",
  writingMistakesTitle: "Focus next",
  writingStrengthsTitle: "What worked",
  writingFeedbackTitle: "Tutor's note",
  writingContinue: "Continue to your result",
  writingErrorGeneric:
    "Something went wrong assessing your writing. You can retry or skip.",
  writingModeBadgeLive: "Graded by Gemini",
  writingModeBadgeMock: "Graded in mock mode",

  tierBeginner: "Beginner",
  tierIntermediate: "Intermediate",
  tierAdvanced: "Advanced",
  resultProgramLine: (tier, level) => `${tier} program · CEFR ${level}`,
  resultLevelAdjustedNote: (from, to) =>
    `Adjusted from ${from} → ${to} based on your writing sample.`,
  resultWritingBaselineTitle: "Your writing baseline (tutor sees this)",

  welcomeBadge: "AI Tutor · Voice + Chat",
  welcomeTitle1: "Learn",
  welcomeTitle2: "English",
  welcomeTitle3:
    "with a tutor that listens, levels you, and actually talks back.",
  welcomeSubtitle: (n) =>
    `A real CEFR test (${n} adaptive questions, grammar + listening) finds your level A1–C2. We tune your tutor to your goal, interests, and time — then teach you by voice with a live plan, streaks, and a growing vocab bank.`,
  welcomeContinue: "Open your tutor",
  welcomeStart: "Take the CEFR test",
  welcomeRetake: "Retake test",
  welcomeSavedLevel: (level) => `Saved level on this device: ${level}.`,
  welcomePillAdaptive: "Adaptive",
  welcomePillVoice: "Voice",
  welcomePillGrounded: "Grounded",
  welcomePillMemory: "Memory",
  welcomeHowItWorks: "How it works",
  welcomeStepFlow: "4-step flow",
  welcomeStep1Title: "CEFR test",
  welcomeStep1Body: (n) =>
    `${n} adaptive questions across grammar, vocab and listening. Lands you on A1–C2 — not "beginner/intermediate".`,
  welcomeStep2Title: "Personalize",
  welcomeStep2Body:
    "Tell us your goal, interests, daily minutes, and tutor style. We bake that into every reply.",
  welcomeStep3Title: "Voice tutor + dashboard",
  welcomeStep3Body:
    "Talk to the tutor by mic. See streaks, skills, today's plan, and a growing vocab bank.",
  welcomeWithoutKey1: "Works without any API key — you'll see",
  welcomeWithoutKey2: "mock tutor mode",
  welcomeMockMode: "for live replies.",
  welcomeGroundedIn: (book) =>
    `Grounded in ${book} — the tutor only teaches from this book series.`,

  statTestQuestions: "12 questions",
  statTestQuestionsSub: "adaptive · CEFR",
  statCefr: "A1 → C2",
  statCefrSub: "6 real levels",
  statMinutes: "5–30 min",
  statMinutesSub: "per day · your choice",
  statSignup: "No sign-up",
  statSignupSub: "saved in your browser",

  howKicker: "How it works",
  howTitle: "Four steps to your personal English tutor",
  howSubtitle:
    "Everything stays in your browser. No accounts. No commitment.",
  howStep1Tag: "Step 1",
  howStep1Title: "Real CEFR test",
  howStep1Body:
    "12 adaptive questions across grammar, vocabulary, reading and listening. Difficulty moves with every answer — so we land on your true CEFR band, A1 to C2.",
  howStep1Chip: "~3 min · adaptive",
  howStep2Tag: "Step 2",
  howStep2Title: "Tune the tutor",
  howStep2Body:
    "Pick your goal (work / travel / exam / general), 2–6 interests, daily minutes, and tutor style. Every answer is shaped by this — you'll feel the difference between Friendly and Strict immediately.",
  howStep2Chip: "4 quick choices",
  howStep3Tag: "Step 3",
  howStep3Title: "Voice tutor — three modes",
  howStep3Body:
    "Type, talk to the browser, or jump into a real-time WebRTC room with a Python agent that can be interrupted mid-sentence. ElevenLabs voice for tutor replies, Whisper for transcription.",
  howStep3Chip: "Web Speech · ElevenLabs · LiveKit",
  howStep4Tag: "Step 4",
  howStep4Title: "Track progress",
  howStep4Body:
    "Streak, today's plan (warm-up → topic → drill → speak → recap), per-skill bars, and a vocab bank that auto-fills from every reply with one-tap pronunciation.",
  howStep4Chip: "Dashboard + plan + vocab",

  levelsKicker: "Six levels — six programs",
  levelsTitle: "Six CEFR levels — anchored on Murphy's *Grammar in Use*",
  levelsSubtitle:
    "Your CEFR result decides which book and which units the tutor is allowed to teach from. No invented rules, no off-book content.",
  levelsBook: (book) => `from ${book}`,
  levelA1Desc:
    "Basics of be / Present Simple, articles, plurals. Survive simple situations.",
  levelA2Desc:
    "Past Simple, comparatives, going-to future, modals can/must/should. Everyday topics.",
  levelB1Desc:
    "Present Perfect with since/for, first conditional, modals of obligation, relative clauses.",
  levelB2Desc:
    "All conditionals, passive across tenses, reported speech, modals of speculation.",
  levelC1Desc:
    "Inversion, mixed conditionals, cleft sentences, subjunctive, advanced collocations.",
  levelC2Desc:
    "Advanced inversion, ellipsis, passive of report, register switching, subtle synonymy.",

  featuresKicker: "What's inside",
  featuresTitle: "Not a ChatGPT wrapper — a real product",
  featuresSubtitle:
    "Every visible feature has matching code: prompt-grounding, fallbacks, session memory.",
  feat1Title: "Adaptive CEFR test",
  feat1Body:
    "Start at B1, ±1 difficulty per answer. Final level computed by a stable region rule — not the raw sum.",
  feat2Title: "Three voice modes",
  feat2Body:
    "Browser (Web Speech), ElevenLabs multilingual TTS, and a full WebRTC realtime room with a Python agent.",
  feat3Title: "Murphy-grounded prompt",
  feat3Body:
    "Every system prompt lists the exact Murphy units allowed at the learner's level. No invented rules.",
  feat4Title: "Session memory",
  feat4Body:
    "Discussed topics, recent mistakes, and the vocab bank are injected back into every reply — the tutor builds, not repeats.",
  feat5Title: "Off-topic guard",
  feat5Body:
    "Server-side regex + prompt directive + mock-mode redirect. Off-topic questions never derail the lesson.",
  feat6Title: "Works without keys",
  feat6Body:
    "No OpenAI / ElevenLabs / LiveKit set up? You still get a deterministic mock tutor that respects level, style and depth.",

  finalCtaTitle: "Ready to find your level?",
  finalCtaSubtitle:
    "A real CEFR test, a tutor tuned to you, voice that talks back — all in one browser tab.",
  finalCtaButton: "Take the CEFR test",

  showcaseKicker: "Live demo",
  showcaseTitle: "Watch the tutor in action",
  showcaseSubtitle:
    "A real tutor turn — short explanation, one concrete example, then a check question. Plays on loop below.",
  showcaseLive: "B1 · Friendly · Deep",
  showcaseScript: [
    {
      role: "tutor",
      text: "Hi! What would you like to work on today — tenses, articles, or something else?",
    },
    {
      role: "user",
      text: "I always mix up Present Perfect and Past Simple.",
    },
    {
      role: "tutor",
      text: "Common one. Past Simple is for finished time (yesterday, in 2019). Present Perfect connects past to now — \"I've lost my keys\" means I still don't have them. Quick check: \"I ___ him yesterday\" — saw, or have seen?",
    },
    {
      role: "user",
      text: "saw — yesterday is finished time",
    },
    {
      role: "tutor",
      text: "Exactly right. Yesterday is a closed past moment, so Past Simple. Want a trickier one with \"since\"?",
    },
  ],

  testTitle: "CEFR adaptive test",
  testProgress: (i, n) => `Question ${i} / ${n}`,
  testQuestionOfTotal: (i, n) => `${i} of ${n}`,
  testPickFirst: "Pick one of the options before moving on.",
  testSeeMyLevel: "See my level",
  testNextQuestion: "Next question",
  testBackToStart: "Back to start",
  testPrevious: "Back",
  testListening: "Listening",
  testListeningHelp: "Press play, listen, then choose what it means.",
  testListeningUnsupported:
    "Your browser doesn't support speech synthesis — the text below is shown instead.",
  testPlay: "Play",
  testStop: "Stop",
  testPreparingTest: "Preparing your test…",
  testOpenPlaceholder: "Type your answer…",
  testOpenHint: "No options — type the answer yourself.",
  testTypeAnswerFirst: "Type your answer before moving on.",
  testReadingLabel: "Read this",

  resultTitle: "Your CEFR level",
  resultOf: (a, b) => `${a} / ${b}`,
  resultPctCorrect: (n) => `${n}% correct`,
  resultConfidence: (label) => `${label} confidence`,
  resultConfidenceHigh: "High",
  resultConfidenceMedium: "Medium",
  resultConfidenceLow: "Low",
  resultNoYet: "No result yet",
  resultNoYetBody: "Take the CEFR test first to see your level.",
  resultStartTest: "Start the test",
  resultOpenTutor: "Open your tutor",
  resultPersonalize: "Personalize your tutor",
  resultRetake: "Retake the test",
  resultSkillGrammar: "Grammar",
  resultSkillVocab: "Vocab",
  resultSkillReading: "Reading",
  resultSkillListening: "Listening",
  resultSkillSpeak: "Speaking",
  resultSkillNotMeasured: "Not measured yet",
  resultWeakSpotsTitle: "Focus on next",
  resultWeakSpotsEmpty: "No clear weak spots — keep mixing skills.",

  personalizeBadge: "Personalize",
  personalizeTitle: "Tune your tutor in 4 quick steps",
  personalizeSubtitle:
    "We bake your goal, interests, time, and preferred teaching style into every reply — and into today's plan.",
  personalizeStep1: "Step 1",
  personalizeStep1Title: "What's your main goal?",
  personalizeStep2: "Step 2",
  personalizeStep2Title: "What are you interested in?",
  personalizeStep2Help:
    "Pick 2-6 topics. The tutor will use them in example sentences.",
  personalizeQuickPicks: "Quick picks",
  personalizeAddTopic: "Add a topic",
  personalizeAdd: "Add",
  personalizeStep3: "Step 3",
  personalizeStep3Title: "How much time per day?",
  personalizeStep4: "Step 4",
  personalizeStep4Title: "Tutor style",
  personalizeBackToResult: "Back to result",
  personalizeSave: "Save & open my tutor",
  personalizeGoalWork: "Work",
  personalizeGoalWorkDesc: "Emails, meetings, presentations.",
  personalizeGoalTravel: "Travel",
  personalizeGoalTravelDesc: "Airports, hotels, small talk.",
  personalizeGoalExam: "Exam",
  personalizeGoalExamDesc: "IELTS / TOEFL / CEFR practice.",
  personalizeGoalGeneral: "General",
  personalizeGoalGeneralDesc: "All-round everyday fluency.",
  personalizeMin5: "5 min",
  personalizeMin5Sub: "Tiny daily habit",
  personalizeMin15: "15 min",
  personalizeMin15Sub: "Steady progress",
  personalizeMin30: "30 min",
  personalizeMin30Sub: "Serious mode",
  personalizeStyleFriendly: "Friendly",
  personalizeStyleFriendlyDesc: "Warm, encouraging, celebrates wins.",
  personalizeStyleStrict: "Strict",
  personalizeStyleStrictDesc: "Precise and demanding. No fluff.",
  personalizeStyleSocratic: "Socratic",
  personalizeStyleSocraticDesc: "Leads with questions before answers.",
  tutorPickTitle: "Pick your tutor",
  tutorPickSubtitle: (name) => `Based on your level, we recommend ${name}`,
  tutorStatHumor: "Humor",
  tutorStatDepth: "Depth",
  tutorStatStrictness: "Strictness",
  tutorPrev: "Previous tutor",
  tutorNext: "Next tutor",
  tutorRecommendedBadge: "Recommended",
  tutorPreviewPlay: "Hear voice",
  tutorPreviewStop: "Stop",
  tutorPreviewLoading: "Loading",
  tutorSwitchHeader: "Switch tutor",
  tutorBroName: "Bro",
  tutorBroTagline: "Chill guy who happens to know grammar",
  tutorBroDesc:
    "Explains through memes, slang and real situations. Never judges. If you mess up — just shrugs and shows the right way.",
  tutorBroTags: ["No stress", "Meme style", "Always supportive"],
  tutorCoachName: "Coach",
  tutorCoachTagline: "Pushes you to your next level",
  tutorCoachDesc:
    "High-energy partner who tracks your goals and won't let you skip a day. Short drills, clear targets, weekly wins.",
  tutorCoachTags: ["Energy", "Goals", "Progress"],
  tutorProfessorName: "Professor",
  tutorProfessorTagline: "Precise, demanding, university-grade",
  tutorProfessorDesc:
    "Every reply is structured and grounded in Murphy's grammar. No fluff, no filler. Best for exam prep and serious work English.",
  tutorProfessorTags: ["Discipline", "Rules", "No fluff"],
  tutorSageName: "Sage",
  tutorSageTagline: "Asks before telling",
  tutorSageDesc:
    "Socratic teacher: instead of dropping the answer, leads you to it through questions. Slower, but you remember everything.",
  tutorSageTags: ["Questions", "Logic", "Think first"],
  tutorHypeName: "Hype",
  tutorHypeTagline: "Loud, fast, full of fire",
  tutorHypeDesc:
    "Cheers every micro-win like you scored a goal. Short bursts, no boring drills. Best when you can't open the app on your own anymore.",
  tutorHypeTags: ["Hype", "Quick wins", "Daily push"],
  tutorSnarkName: "Snark",
  tutorSnarkTagline: "Roasts your typos with love",
  tutorSnarkDesc:
    "Witty, sarcastic, never mean. Will side-eye your tenth missed article — and then nail the fix. For learners who hate fake praise more than they hate being wrong.",
  tutorSnarkTags: ["Sarcasm", "No fake praise", "Sharp"],
  tutorGentleName: "Mira",
  tutorGentleTagline: "Soft start, zero pressure",
  tutorGentleDesc:
    "Speaks slowly, never rushes, never grades you as a person. Made for first-time learners or anyone who's been scared off by strict teachers before.",
  tutorGentleTags: ["Calm", "Patient", "Zero shame"],
  tutorEdgeName: "Edge",
  tutorEdgeTagline: "Cool, sharp, brief",
  tutorEdgeDesc:
    "Husky voice with a slight edge. Never raises tone. Corrects in short sentences and weighted pauses. For learners who want gravitas, not cheerleading.",
  tutorEdgeTags: ["Controlled", "Brief", "No pep"],
  tutorVelvetName: "Velvet",
  tutorVelvetTagline: "Warm, soulful, on your side",
  tutorVelvetDesc:
    "Talks to you like a quiet room — warm British timbre, a soft 'love' here and there. Honest about errors, never preachy. For learners who do better with warmth than with rigour.",
  tutorVelvetTags: ["Warm", "Soulful", "Honest"],

  homeNeedPersonalization: "Finish personalization",
  homeNeedPersonalizationBody:
    "Set your goal, interests, daily minutes, and tutor style so we can tailor every reply.",
  homeOpenPersonalization: "Open personalization",
  chatTutor: "AI Tutor",
  chatMockMode: "Mock mode",
  chatLiveMode: "Live",
  chatTextMode: "Text",
  chatVoiceMode: "Voice",
  chatVoiceNotSupported:
    "Your browser doesn't support speech recognition. Try Chrome/Edge on desktop or Safari on iOS.",
  chatStopVoice: "Stop voice",
  chatReplayLast: "Replay last",
  chatPlaceholder: (level, style) =>
    `Ask anything about English (${level}, ${style})…`,
  chatAnswerDepth: "Answer depth",
  chatDepthQuick: "Quick",
  chatDepthDeep: "Deep",
  chatDepthQuickTitle: "Short, get-to-the-point replies",
  chatDepthDeepTitle: "Longer answers — explain the WHY",
  chatPressToSpeak: "Press to speak",
  chatListening: "Listening…",
  chatSaySomething: "Say something in English…",
  chatSourceLabel: "Source",
  chatErrorVoice: (msg) =>
    `Voice error: ${msg}. Try again or switch to text.`,
  chatRetry: "Retry",
  chatTooShort: "That's too short — give the tutor something to work with.",
  chatTypeFirst: "Type a question first.",
  chatEnterToSend: "to send",
  chatShiftEnterNewline: "for newline",
  chatLiveKitOpen: "Open Realtime Voice",
  chatLiveKitCallTitle: "Start a voice call with your tutor",
  chatLiveKitCallSubtitle:
    "Real-time conversation — talk freely, get instant feedback.",
  chatLiveKitClose: "Close Realtime Voice",
  chatLiveKitNoConfig: "Realtime Voice requires LiveKit credentials.",

  dashStreak: "Daily streak",
  dashStreakDay: (n) => (n === 1 ? "day" : "days"),
  dashToday: "Today",
  dashTodayMin: (a, b) => `${a} / ${b} min`,
  dashSkills: "Skills",
  dashPlan: "Today's plan",
  dashPlanEmpty:
    "No plan yet — finish personalization to get today's lessons.",
  dashPlanKindWarmup: "Warm-up",
  dashPlanKindTopic: "Topic",
  dashPlanKindDrill: "Drill",
  dashPlanKindSpeak: "Speak",
  dashPlanKindRecap: "Recap",
  dashPlanAskTutor: "Ask tutor",
  dashPlanAutoBadge: "auto",
  dashPlanLegend: "Tutor marks items off as you cover them. Tap the circle to override.",

  noteTitle: "Lesson note · today",
  noteEmpty: "Notes will fill in here as you chat — topic, new words, things to revisit, and a homework idea for next time.",
  noteTopicsLabel: "Topic",
  noteWordsLabel: "New words",
  noteMistakesLabel: "Things to watch",
  noteHomeworkLabel: "Next time",
  noteHomeworkDoNow: "Do it now →",
  noteMaterialsLabel: "Read more",
  noteCopy: "Copy notes",
  noteCopied: "Copied",
  dashVocab: "Vocab bank",
  dashVocabEmpty:
    "New words from your tutor will collect here automatically.",
  dashSessionMemory: "Session memory",
  dashSessionMemoryBody:
    "As you chat, the tutor remembers what we've discussed and the words you've picked up.",

  voiceMute: "Mute tutor voice",
  voiceUnmute: "Unmute tutor voice",
  voiceElevenLabs: "ElevenLabs voice",
  voiceBrowser: "Browser voice",

  leadTitle: "Keep this tutor with you",
  leadSubtitle:
    "Leave your contact and we'll send a personalized study plan + reserve your level so you don't lose it.",
  leadNameLabel: "Name",
  leadNamePlaceholder: "How should we call you?",
  leadContactLabel: "Email or phone",
  leadContactPlaceholder: "you@example.com or +1 555 123 4567",
  leadContactHint: "We'll only use it to send your plan. No spam.",
  leadSubmit: "Send my plan",
  leadDismiss: "Maybe later",
  leadSuccess: "Got it",
  leadSuccessBody:
    "Your contact is saved. We'll send your plan within 24 hours.",
  leadError: "Please fill in your name and a valid email or phone.",
  leadOpen: "Save my progress",

  voiceModeConnecting: "Connecting to your tutor…",
  voiceModeWaiting: "Waiting for the tutor…",
  voiceModeIdle: "Tap to talk",
  voiceModeListening: "Listening…",
  voiceModeSpeaking: "Speaking…",
  voiceModeThinking: "Thinking…",
  voiceModeMute: "Mute",
  voiceModeUnmute: "Unmute",
  voiceModeEnd: "End call",
  voiceModeError: "Voice service unavailable.",
};

export const ru: Dict = {
  appName: "JTS AI-репетитор",
  appTagline: "Учим английский · Голосовой тьютор",
  retake: "Пройти тест заново",
  reset: "Сбросить",
  resetConfirm:
    "Сбросить сессию? Результат теста и история чата будут очищены.",
  back: "Назад",
  next: "Дальше",
  previous: "Назад",
  send: "Отправить",
  retry: "Повторить",
  loading: "Загрузка…",
  loadingSession: "Загружаем сессию…",
  clear: "Очистить",

  stageStart: "Старт",
  stageTest: "Тест CEFR",
  stageWriting: "Письмо",
  stageResult: "Результат",
  stageTutor: "Выбор тьютора",
  stagePersonalize: "Настройка",
  stageHome: "Тьютор",

  journeyEta: "~5–7 мин до тьютора",
  journeyKicker: "Твой путь сегодня",
  journeyStep1Title: "Диагностика",
  journeyStep1Eta: "~3 мин",
  journeyStep2Title: "Настройка",
  journeyStep2Eta: "~1 мин",
  journeyStep3Title: "Тьютор",
  journeyStep3Eta: "~30 сек",
  journeyStep4Title: "Практика",
  journeyStep4Eta: "5–30 мин/день",
  journeyNextHere: "Ты здесь",
  journeyNextLabel: "Дальше",

  stageHintStep: (n, total) => `Шаг ${n} из ${total}`,
  stageHintNext: "Дальше",
  stageHintFinal: "Последний шаг",
  stageHintTestTitle: "Диагностика CEFR",
  stageHintTestBody:
    "Адаптивные вопросы по грамматике, словарю и аудированию. Сложность подстраивается под ответы.",
  stageHintWritingTitle: "Короткое письмо",
  stageHintWritingBody:
    "Один короткий текст, чтобы подтвердить уровень и дать тьютору живой пример твоего английского.",
  stageHintResultTitle: "Твой уровень",
  stageHintResultBody:
    "Вот твой CEFR-уровень, оценка по навыкам и на чём тьютор сфокусируется дальше.",
  stageHintTutorTitle: "Выбор тьютора",
  stageHintTutorBody:
    "Выбери голос и стиль, который тебе ближе. Тьютора можно сменить в любой момент.",
  stageHintPersonalizeTitle: "Настройка тьютора",
  stageHintPersonalizeBody:
    "Расскажи цель, сколько минут в день и интересы. Каждый ответ тьютора будет под это подстроен.",

  heroTagline: "Узнай свой уровень английского и продолжи с тьютором.",
  heroSubline: (n) =>
    `${n} адаптивных вопросов покажут твой уровень CEFR. Потом подстроим тьютора под тебя.`,
  learnMoreOpen: "Подробнее · уровни, фичи",
  learnMoreClose: "Скрыть",
  learnMoreHint: "Для тех, кто хочет копнуть глубже.",

  writingBadge: "Чекпоинт письма",
  writingTitle: "Короткий письменный ответ",
  writingSubtitle:
    "Тест с вариантами даёт предварительный уровень. Короткий письменный образец подтвердит его и даст тьютору живой пример твоего английского.",
  writingPlaceholder: "Напиши свой ответ здесь на английском…",
  writingMinHelper: (n) =>
    `Минимум ${n} слов. Не переусердствуй — естественный язык важнее идеальной грамматики.`,
  writingWordsLabel: (n) => {
    const lastTwo = n % 100;
    const lastOne = n % 10;
    if (lastTwo >= 11 && lastTwo <= 14) return `${n} слов`;
    if (lastOne === 1) return `${n} слово`;
    if (lastOne >= 2 && lastOne <= 4) return `${n} слова`;
    return `${n} слов`;
  },
  writingSubmit: "Отправить на оценку",
  writingSubmitting: "Читаем твой ответ…",
  writingTooShort: (n) => `Слишком коротко. Нужно минимум ${n} слов.`,
  writingEnglishOnly:
    "Пиши на английском. Здесь тьютор оценивает только английский текст.",
  writingSkip: "Пропустить — оставить уровень из теста",
  writingPromptBeginner:
    "Напиши 2–3 предложения о вчерашнем дне. Используй простые слова.",
  writingPromptIntermediate:
    "В 40–60 словах опиши фильм, книгу или поездку, которые тебе недавно понравились, — и объясни почему.",
  writingPromptAdvanced:
    "В 80–120 словах приведи аргументы за или против: «Работать из дома лучше, чем в офисе». Дай один аргумент и один контраргумент.",
  writingScoresTitle: "Разбор твоего письма",
  writingScoreGrammar: "Грамматика",
  writingScoreVocab: "Лексика",
  writingScoreCoherence: "Связность",
  writingMistakesTitle: "Над чем работать",
  writingStrengthsTitle: "Что получилось",
  writingFeedbackTitle: "Комментарий тьютора",
  writingContinue: "Перейти к результату",
  writingErrorGeneric:
    "Что-то пошло не так при оценке. Можно повторить или пропустить.",
  writingModeBadgeLive: "Оценено Gemini",
  writingModeBadgeMock: "Оценено в mock-режиме",

  tierBeginner: "Новичок",
  tierIntermediate: "Средний",
  tierAdvanced: "Продвинутый",
  resultProgramLine: (tier, level) => `Программа: ${tier} · CEFR ${level}`,
  resultLevelAdjustedNote: (from, to) =>
    `Уровень скорректирован: ${from} → ${to} по результату письменного образца.`,
  resultWritingBaselineTitle: "Образец твоего письма (его видит тьютор)",

  welcomeBadge: "AI-тьютор · Голос + Чат",
  welcomeTitle1: "Учи",
  welcomeTitle2: "английский",
  welcomeTitle3:
    "с тьютором, который слушает, определяет твой уровень и отвечает голосом.",
  welcomeSubtitle: (n) =>
    `Настоящий CEFR-тест (${n} адаптивных вопросов — грамматика и аудирование) определит уровень A1–C2. Подстроим тьютора под цель, интересы и время — и научим тебя голосом, с планом дня, стриками и копилкой слов.`,
  welcomeContinue: "Открыть тьютора",
  welcomeStart: "Пройти CEFR-тест",
  welcomeRetake: "Пройти заново",
  welcomeSavedLevel: (level) => `Сохранённый уровень на этом устройстве: ${level}.`,
  welcomePillAdaptive: "Адаптивный",
  welcomePillVoice: "Голос",
  welcomePillGrounded: "Грунтован",
  welcomePillMemory: "Память",
  welcomeHowItWorks: "Как работает",
  welcomeStepFlow: "4 шага",
  welcomeStep1Title: "Тест CEFR",
  welcomeStep1Body: (n) =>
    `${n} адаптивных вопросов: грамматика, лексика, аудирование. Определит уровень A1–C2, не «новичок/средний».`,
  welcomeStep2Title: "Настройка",
  welcomeStep2Body:
    "Скажи цель, интересы, сколько минут в день и стиль тьютора. Зашьём это во все ответы.",
  welcomeStep3Title: "Голосовой тьютор + дашборд",
  welcomeStep3Body:
    "Говори с тьютором через микрофон. Видишь стрики, прогресс по навыкам, план дня и копилку новых слов.",
  welcomeWithoutKey1: "Работает и без API key — увидишь",
  welcomeWithoutKey2: "режим мок-тьютора",
  welcomeMockMode: "для живых ответов.",
  welcomeGroundedIn: (book) =>
    `Грунтован в ${book} — тьютор учит только из этой серии книг.`,

  statTestQuestions: "12 вопросов",
  statTestQuestionsSub: "адаптивный · CEFR",
  statCefr: "A1 → C2",
  statCefrSub: "6 реальных уровней",
  statMinutes: "5–30 мин",
  statMinutesSub: "в день · на твой выбор",
  statSignup: "Без регистрации",
  statSignupSub: "всё хранится в браузере",

  howKicker: "Как это работает",
  howTitle: "Четыре шага к личному репетитору английского",
  howSubtitle:
    "Всё остаётся в браузере. Без аккаунтов. Без обязательств.",
  howStep1Tag: "Шаг 1",
  howStep1Title: "Настоящий CEFR-тест",
  howStep1Body:
    "12 адаптивных вопросов: грамматика, лексика, чтение и аудирование. После каждого ответа сложность сдвигается ±1, и мы определяем твою реальную полосу — от A1 до C2.",
  howStep1Chip: "~3 мин · адаптивный",
  howStep2Tag: "Шаг 2",
  howStep2Title: "Настройка тьютора",
  howStep2Body:
    "Выбираешь цель (работа / путешествия / экзамен / общий), 2–6 интересов, минуты в день и стиль. Это вшивается во все ответы — разницу между «Дружелюбным» и «Строгим» почувствуешь сразу.",
  howStep2Chip: "4 быстрых выбора",
  howStep3Tag: "Шаг 3",
  howStep3Title: "Голосовой тьютор — три режима",
  howStep3Body:
    "Пиши, говори с браузером или подключайся в реал-таймовую WebRTC-комнату с Python-агентом, которого можно прерывать на полуслове. Озвучка — ElevenLabs, распознавание — Whisper.",
  howStep3Chip: "Web Speech · ElevenLabs · LiveKit",
  howStep4Tag: "Шаг 4",
  howStep4Title: "Отслеживай прогресс",
  howStep4Body:
    "Стрик, план на день (разминка → тема → тренировка → говорение → итог), полоски по навыкам и копилка слов, которая сама пополняется из каждого ответа.",
  howStep4Chip: "Дашборд + план + копилка",

  levelsKicker: "Шесть уровней — шесть программ",
  levelsTitle: "Шесть уровней CEFR — на основе Murphy «Grammar in Use»",
  levelsSubtitle:
    "Результат теста решает, из какой именно книги Murphy и из каких юнитов тьютор имеет право объяснять. Никаких выдуманных правил.",
  levelsBook: (book) => `из ${book}`,
  levelA1Desc:
    "Основы: be, Present Simple, артикли, множественное. Простые ситуации.",
  levelA2Desc:
    "Past Simple, сравнительная степень, going to, модальные can/must/should.",
  levelB1Desc:
    "Present Perfect (since/for), first conditional, обязательность, relative clauses.",
  levelB2Desc:
    "Все условные, passive по всем временам, reported speech, модальные предположения.",
  levelC1Desc:
    "Инверсия, mixed conditionals, cleft, subjunctive, продвинутые коллокации.",
  levelC2Desc:
    "Сложная инверсия, эллипсис, passive of report, регистр, тонкая синонимия.",

  featuresKicker: "Что внутри",
  featuresTitle: "Не обёртка над ChatGPT — настоящий продукт",
  featuresSubtitle:
    "За каждой видимой фичей стоит код: grounding промпта, фолбэки, память сессии.",
  feat1Title: "Адаптивный CEFR-тест",
  feat1Body:
    "Старт с B1, ±1 сложности после каждого ответа. Финальный уровень — по правилу стабильной полосы, не по сумме баллов.",
  feat2Title: "Три голосовых режима",
  feat2Body:
    "Браузер (Web Speech), ElevenLabs мультиязычная озвучка и полноценная WebRTC-комната с Python-агентом.",
  feat3Title: "Murphy-grounded промпт",
  feat3Body:
    "В каждом промпте перечислены конкретные юниты Murphy, доступные на твоём уровне. Тьютор не выдумывает.",
  feat4Title: "Память сессии",
  feat4Body:
    "Обсуждённые темы, недавние ошибки и копилка слов инжектятся обратно — тьютор строит, а не повторяет.",
  feat5Title: "Защита от off-topic",
  feat5Body:
    "Серверная эвристика + директива в промпте + редирект в моке. Off-topic не сбивает урок.",
  feat6Title: "Работает без ключей",
  feat6Body:
    "Нет OpenAI / ElevenLabs / LiveKit? Получишь детерминированный мок-тьютор, который тоже уважает уровень, стиль и глубину.",

  finalCtaTitle: "Готов узнать свой уровень?",
  finalCtaSubtitle:
    "Настоящий CEFR-тест, тьютор под тебя, голос, который отвечает — всё в одной вкладке браузера.",
  finalCtaButton: "Пройти CEFR-тест",

  showcaseKicker: "Живая демонстрация",
  showcaseTitle: "Посмотри, как общается тьютор",
  showcaseSubtitle:
    "Один реальный ход тьютора — короткое объяснение, конкретный пример и проверочный вопрос. Внизу проигрывается по кругу.",
  showcaseLive: "B1 · Дружелюбный · Подробно",
  showcaseScript: [
    {
      role: "tutor",
      text: "Привет! Что хочешь разобрать — времена, артикли или что-то другое?",
    },
    {
      role: "user",
      text: "Я постоянно путаю Present Perfect и Past Simple.",
    },
    {
      role: "tutor",
      text: "Классическая пара. Past Simple — это закрытое прошлое (yesterday, in 2019). Present Perfect связывает прошлое с настоящим: \"I've lost my keys\" значит, что ключей до сих пор нет. Какой нужен в \"I ___ him yesterday\" — saw или have seen?",
    },
    {
      role: "user",
      text: "saw — потому что yesterday уже закрыто",
    },
    {
      role: "tutor",
      text: "Точно. Yesterday — конкретный закрытый момент, поэтому Past Simple. Хочешь чуть сложнее, со словом \"since\"?",
    },
  ],

  testTitle: "Адаптивный CEFR-тест",
  testProgress: (i, n) => `Вопрос ${i} / ${n}`,
  testQuestionOfTotal: (i, n) => `${i} из ${n}`,
  testPickFirst: "Выбери один из вариантов, чтобы продолжить.",
  testSeeMyLevel: "Показать уровень",
  testNextQuestion: "Следующий вопрос",
  testBackToStart: "К началу",
  testPrevious: "Назад",
  testListening: "Аудирование",
  testListeningHelp: "Нажми play, послушай и выбери, что это значит.",
  testListeningUnsupported:
    "Браузер не поддерживает озвучку — показываем текст ниже.",
  testPlay: "Играть",
  testStop: "Стоп",
  testPreparingTest: "Готовим тест…",
  testOpenPlaceholder: "Впиши ответ…",
  testOpenHint: "Без вариантов — впиши ответ сам.",
  testTypeAnswerFirst: "Впиши ответ, чтобы продолжить.",
  testReadingLabel: "Прочитай",

  resultTitle: "Твой уровень CEFR",
  resultOf: (a, b) => `${a} / ${b}`,
  resultPctCorrect: (n) => `${n}% правильно`,
  resultConfidence: (label) => `уверенность: ${label}`,
  resultConfidenceHigh: "высокая",
  resultConfidenceMedium: "средняя",
  resultConfidenceLow: "низкая",
  resultNoYet: "Результата ещё нет",
  resultNoYetBody: "Сначала пройди CEFR-тест, чтобы увидеть уровень.",
  resultStartTest: "Начать тест",
  resultOpenTutor: "Открыть тьютора",
  resultPersonalize: "Настроить тьютора",
  resultRetake: "Пройти заново",
  resultSkillGrammar: "Грамматика",
  resultSkillVocab: "Лексика",
  resultSkillReading: "Чтение",
  resultSkillListening: "Аудирование",
  resultSkillSpeak: "Речь",
  resultSkillNotMeasured: "Ещё не измерено",
  resultWeakSpotsTitle: "На чём сосредоточиться",
  resultWeakSpotsEmpty: "Явных слабых мест нет — продолжай миксовать навыки.",

  personalizeBadge: "Настройка",
  personalizeTitle: "Настрой тьютора за 4 шага",
  personalizeSubtitle:
    "Зашьём цель, интересы, время и стиль преподавания во все ответы — и в план дня.",
  personalizeStep1: "Шаг 1",
  personalizeStep1Title: "Какая у тебя цель?",
  personalizeStep2: "Шаг 2",
  personalizeStep2Title: "Что тебе интересно?",
  personalizeStep2Help:
    "Выбери 2–6 тем. Тьютор будет использовать их в примерах.",
  personalizeQuickPicks: "Быстрый выбор",
  personalizeAddTopic: "Добавить тему",
  personalizeAdd: "Добавить",
  personalizeStep3: "Шаг 3",
  personalizeStep3Title: "Сколько времени в день?",
  personalizeStep4: "Шаг 4",
  personalizeStep4Title: "Стиль тьютора",
  personalizeBackToResult: "Назад к результату",
  personalizeSave: "Сохранить и открыть тьютора",
  personalizeGoalWork: "Работа",
  personalizeGoalWorkDesc: "Письма, встречи, презентации.",
  personalizeGoalTravel: "Путешествия",
  personalizeGoalTravelDesc: "Аэропорты, отели, small talk.",
  personalizeGoalExam: "Экзамен",
  personalizeGoalExamDesc: "Подготовка к IELTS / TOEFL / CEFR.",
  personalizeGoalGeneral: "Общий",
  personalizeGoalGeneralDesc: "Повседневная беглость, всё подряд.",
  personalizeMin5: "5 мин",
  personalizeMin5Sub: "Маленькая привычка",
  personalizeMin15: "15 мин",
  personalizeMin15Sub: "Стабильный прогресс",
  personalizeMin30: "30 мин",
  personalizeMin30Sub: "Серьёзный режим",
  personalizeStyleFriendly: "Дружелюбный",
  personalizeStyleFriendlyDesc: "Тёплый, поддерживающий, хвалит.",
  personalizeStyleStrict: "Строгий",
  personalizeStyleStrictDesc: "Точный и требовательный. Без воды.",
  personalizeStyleSocratic: "Сократовский",
  personalizeStyleSocraticDesc: "Спрашивает прежде, чем рассказывает.",
  tutorPickTitle: "Выбери своего тьютора",
  tutorPickSubtitle: (name) => `Исходя из твоего уровня, рекомендуем ${name}`,
  tutorStatHumor: "Юмор",
  tutorStatDepth: "Глубина",
  tutorStatStrictness: "Строгость",
  tutorPrev: "Предыдущий",
  tutorNext: "Следующий",
  tutorRecommendedBadge: "Рекомендуем",
  tutorPreviewPlay: "Послушать",
  tutorPreviewStop: "Стоп",
  tutorPreviewLoading: "Грузим",
  tutorSwitchHeader: "Сменить тьютора",
  tutorBroName: "Бро",
  tutorBroTagline: "Расслабленный кент со знанием грамматики",
  tutorBroDesc:
    "Объясняет через мемы, сленг и реальные ситуации. Никогда не давит. Если ошибся — скажет без осуждения, по-братски.",
  tutorBroTags: ["Без стресса", "Мемный стиль", "Поддерживает"],
  tutorCoachName: "Коуч",
  tutorCoachTagline: "Двигает тебя на следующий уровень",
  tutorCoachDesc:
    "Энергичный партнёр: ведёт твои цели и не даёт пропустить день. Короткие задания, ясные ориентиры, недельный прогресс.",
  tutorCoachTags: ["Энергия", "Цели", "Прогресс"],
  tutorProfessorName: "Профи",
  tutorProfessorTagline: "Точный, требовательный, университетский",
  tutorProfessorDesc:
    "Каждый ответ структурирован и основан на Murphy. Без воды, без болтовни. Лучший выбор для экзаменов и серьёзного делового английского.",
  tutorProfessorTags: ["Дисциплина", "Правила", "Без воды"],
  tutorSageName: "Сократ",
  tutorSageTagline: "Спрашивает прежде, чем рассказывает",
  tutorSageDesc:
    "Сократовский метод: вместо готового ответа подводит тебя к нему вопросами. Дольше, но запоминается всё.",
  tutorSageTags: ["Вопросы", "Логика", "Думай сам"],
  tutorHypeName: "Хайп",
  tutorHypeTagline: "Громкий, быстрый, заряжает огнём",
  tutorHypeDesc:
    "Радуется каждой микропобеде, как голу в финале. Короткие рывки, никаких скучных дриллов. Спасает, когда самому открыть приложение уже не хочется.",
  tutorHypeTags: ["Хайп", "Быстрые победы", "Ежедневный пинок"],
  tutorSnarkName: "Снарк",
  tutorSnarkTagline: "Подкалывает твои опечатки с любовью",
  tutorSnarkDesc:
    "Остроумный, саркастичный, но не злой. Косо посмотрит на десятый пропущенный артикль — и аккуратно вправит. Для тех, кто не выносит фейковую похвалу больше, чем быть неправым.",
  tutorSnarkTags: ["Сарказм", "Без фейка", "Резкий"],
  tutorGentleName: "Мира",
  tutorGentleTagline: "Мягкий старт, ноль давления",
  tutorGentleDesc:
    "Говорит медленно, никогда не торопит, не оценивает тебя как человека. Для тех, кто учит первый раз или боится строгих преподавателей.",
  tutorGentleTags: ["Спокойный", "Терпеливый", "Без стыда"],
  tutorEdgeName: "Edge",
  tutorEdgeTagline: "Холодно, чётко, по делу",
  tutorEdgeDesc:
    "Хриплый голос с лёгкой нотой угрозы. Никогда не повышает тон. Поправляет коротко, с паузами. Для тех, кому нужна весомость, а не аплодисменты.",
  tutorEdgeTags: ["Сдержанный", "Краткий", "Без пафоса"],
  tutorVelvetName: "Velvet",
  tutorVelvetTagline: "Тепло, душевно, на твоей стороне",
  tutorVelvetDesc:
    "Говорит так, будто вы вдвоём в тихой комнате — тёплый британский тембр, мягкое 'love' иногда. Честно про ошибки, без нравоучений.",
  tutorVelvetTags: ["Тепло", "Душевно", "Честно"],

  homeNeedPersonalization: "Закончи настройку",
  homeNeedPersonalizationBody:
    "Укажи цель, интересы, минуты в день и стиль тьютора — подстроим ответы под тебя.",
  homeOpenPersonalization: "Открыть настройку",
  chatTutor: "AI-тьютор",
  chatMockMode: "Мок-режим",
  chatLiveMode: "Live",
  chatTextMode: "Текст",
  chatVoiceMode: "Голос",
  chatVoiceNotSupported:
    "Браузер не поддерживает распознавание речи. Используй Chrome/Edge или Safari на iOS.",
  chatStopVoice: "Стоп озвучка",
  chatReplayLast: "Повторить",
  chatPlaceholder: (level, style) =>
    `Спроси что угодно об английском (${level}, ${style})…`,
  chatAnswerDepth: "Глубина ответа",
  chatDepthQuick: "Кратко",
  chatDepthDeep: "Подробно",
  chatDepthQuickTitle: "Короткие, по делу ответы",
  chatDepthDeepTitle: "Подробнее — объясняем ПОЧЕМУ",
  chatPressToSpeak: "Нажми и говори",
  chatListening: "Слушаю…",
  chatSaySomething: "Скажи что-нибудь по-английски…",
  chatSourceLabel: "Источник",
  chatErrorVoice: (msg) =>
    `Голос ошибся: ${msg}. Попробуй ещё раз или переключись на текст.`,
  chatRetry: "Повторить",
  chatTooShort:
    "Слишком коротко — дай тьютору с чем работать.",
  chatTypeFirst: "Сначала напиши вопрос.",
  chatEnterToSend: "— отправить",
  chatShiftEnterNewline: "— новая строка",
  chatLiveKitOpen: "Включить Realtime-голос",
  chatLiveKitCallTitle: "Начать голосовой звонок с тьютором",
  chatLiveKitCallSubtitle:
    "Разговор в реальном времени — говори свободно, получай мгновенный фидбек.",
  chatLiveKitClose: "Выключить Realtime-голос",
  chatLiveKitNoConfig:
    "Realtime-голос требует LiveKit-credentials.",

  dashStreak: "Стрик",
  dashStreakDay: (n) => {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return "день";
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return "дня";
    return "дней";
  },
  dashToday: "Сегодня",
  dashTodayMin: (a, b) => `${a} / ${b} мин`,
  dashSkills: "Навыки",
  dashPlan: "План на сегодня",
  dashPlanEmpty:
    "Плана пока нет — закончи настройку, и появятся задания.",
  dashPlanKindWarmup: "Разминка",
  dashPlanKindTopic: "Тема",
  dashPlanKindDrill: "Тренировка",
  dashPlanKindSpeak: "Говорение",
  dashPlanKindRecap: "Подытог",
  dashPlanAskTutor: "Спросить тьютора",
  dashPlanAutoBadge: "авто",
  dashPlanLegend: "Тьютор сам отмечает пункты по ходу разговора. Нажми кружок, чтобы переопределить.",

  noteTitle: "Заметка с урока · сегодня",
  noteEmpty: "Здесь появятся заметки по ходу разговора: тема, новые слова, что подтянуть и домашка на следующий раз.",
  noteTopicsLabel: "Тема",
  noteWordsLabel: "Новые слова",
  noteMistakesLabel: "Подтянуть",
  noteHomeworkLabel: "На следующий раз",
  noteHomeworkDoNow: "Сделать сейчас →",
  noteMaterialsLabel: "Подробнее",
  noteCopy: "Скопировать",
  noteCopied: "Скопировано",
  dashVocab: "Копилка слов",
  dashVocabEmpty:
    "Новые слова от тьютора будут собираться здесь автоматически.",
  dashSessionMemory: "Память сессии",
  dashSessionMemoryBody:
    "По мере разговора тьютор помнит, что обсудили и какие слова уже встретились.",

  voiceMute: "Выключить голос тьютора",
  voiceUnmute: "Включить голос тьютора",
  voiceElevenLabs: "Голос ElevenLabs",
  voiceBrowser: "Голос браузера",

  leadTitle: "Сохрани тьютора себе",
  leadSubtitle:
    "Оставь контакт — пришлём персональный план и закрепим за тобой уровень, чтобы не потерять.",
  leadNameLabel: "Имя",
  leadNamePlaceholder: "Как тебя называть?",
  leadContactLabel: "Email или телефон",
  leadContactPlaceholder: "you@example.com или +7 700 123 4567",
  leadContactHint:
    "Используем только чтобы прислать план. Спама не будет.",
  leadSubmit: "Прислать мой план",
  leadDismiss: "Может, позже",
  leadSuccess: "Принял",
  leadSuccessBody:
    "Контакт сохранён. План пришлём в течение 24 часов.",
  leadError: "Заполни имя и валидный email или телефон.",
  leadOpen: "Сохранить прогресс",

  voiceModeConnecting: "Подключаемся к тьютору…",
  voiceModeWaiting: "Ждём тьютора…",
  voiceModeIdle: "Нажми и говори",
  voiceModeListening: "Слушаю…",
  voiceModeSpeaking: "Говорит…",
  voiceModeThinking: "Думает…",
  voiceModeMute: "Микрофон",
  voiceModeUnmute: "Вкл. микрофон",
  voiceModeEnd: "Завершить",
  voiceModeError: "Голосовой режим недоступен.",
};

export const kz: Dict = {
  appName: "JTS AI-оқытушы",
  appTagline: "Ағылшын тілін үйренеміз · Дауыс тьюторы",
  retake: "Тестті қайта тапсыру",
  reset: "Тазалау",
  resetConfirm:
    "Сессияны тазалайық па? Тест нәтижесі мен чат тарихы өшіріледі.",
  back: "Артқа",
  next: "Әрі қарай",
  previous: "Артқа",
  send: "Жіберу",
  retry: "Қайталау",
  loading: "Жүктелуде…",
  loadingSession: "Сессия жүктелуде…",
  clear: "Тазалау",

  stageStart: "Бастау",
  stageTest: "CEFR тесті",
  stageWriting: "Жазу",
  stageResult: "Нәтиже",
  stageTutor: "Тьютор таңдау",
  stagePersonalize: "Баптау",
  stageHome: "Тьютор",

  journeyEta: "~5–7 мин — тьюторға дейін",
  journeyKicker: "Бүгінгі жолың",
  journeyStep1Title: "Диагностика",
  journeyStep1Eta: "~3 мин",
  journeyStep2Title: "Баптау",
  journeyStep2Eta: "~1 мин",
  journeyStep3Title: "Тьютор",
  journeyStep3Eta: "~30 сек",
  journeyStep4Title: "Тәжірибе",
  journeyStep4Eta: "5–30 мин/күн",
  journeyNextHere: "Сен мұндасың",
  journeyNextLabel: "Келесі",

  stageHintStep: (n, total) => `${n} / ${total} қадам`,
  stageHintNext: "Келесі",
  stageHintFinal: "Соңғы қадам",
  stageHintTestTitle: "CEFR диагностикасы",
  stageHintTestBody:
    "Грамматика, лексика және тыңдалым бойынша адаптивті сұрақтар. Қиындық жауаптарыңа сай өзгереді.",
  stageHintWritingTitle: "Қысқа жазба",
  stageHintWritingBody:
    "Деңгейді нақтылау және тьюторға нақты үлгі беру үшін бір қысқа мәтін.",
  stageHintResultTitle: "Сенің деңгейің",
  stageHintResultBody:
    "Міне сенің CEFR деңгейің, дағдылар бойынша баға және тьютор алдағы уақытта неге назар аударады.",
  stageHintTutorTitle: "Тьютор таңдау",
  stageHintTutorBody:
    "Саған ыңғайлы дауыс пен стильді таңда. Кейін кез келген уақытта ауыстыруға болады.",
  stageHintPersonalizeTitle: "Тьюторды баптау",
  stageHintPersonalizeBody:
    "Мақсатыңды, күніне қанша минут және қызығушылықтарыңды айт. Әр жауап осыған бейімделеді.",

  heroTagline: "Ағылшын деңгейіңді біл — содан соң тьютормен жалғастыр.",
  heroSubline: (n) =>
    `${n} адаптивтік сұрақ CEFR деңгейіңді көрсетеді. Содан соң тьюторды саған бейімдейміз.`,
  learnMoreOpen: "Толығырақ · деңгейлер, мүмкіндіктер",
  learnMoreClose: "Жасыру",
  learnMoreHint: "Тереңірек қарағысы келетіндерге.",

  writingBadge: "Жазу чекпойнті",
  writingTitle: "Қысқа жазбаша жауап",
  writingSubtitle:
    "Варианттары бар тест алдын ала деңгейді көрсетеді. Қысқа жазба үлгісі оны растайды және тьюторға сенің ағылшыныңның тірі мысалын береді.",
  writingPlaceholder: "Жауабыңды осы жерге ағылшынша жаз…",
  writingMinHelper: (n) =>
    `Кемінде ${n} сөз. Артық тырыспа — табиғи тіл идеал грамматикадан маңыздырақ.`,
  writingWordsLabel: (n) => `${n} сөз`,
  writingSubmit: "Бағалауға жіберу",
  writingSubmitting: "Жауабыңды оқып жатырмыз…",
  writingTooShort: (n) => `Тым қысқа. Кемінде ${n} сөз керек.`,
  writingEnglishOnly:
    "Тек ағылшынша жаз. Тьютор бұл жерде ағылшын мәтінін ғана бағалайды.",
  writingSkip: "Өткізіп жіберу — тест деңгейін қалдыр",
  writingPromptBeginner:
    "Кешегі күн туралы 2–3 сөйлем жаз. Қарапайым сөздерді қолдан.",
  writingPromptIntermediate:
    "40–60 сөзбен жақында ұнаған фильм, кітап немесе саяхатты сипатта — неліктен ұнағанын түсіндір.",
  writingPromptAdvanced:
    "80–120 сөзбен «Үйден жұмыс істеу кеңседен жақсырақ» деген пікірге қарсы немесе қолдай дәлел келтір. Бір дәлел және бір қарсы дәлел бер.",
  writingScoresTitle: "Жазбаңның талдауы",
  writingScoreGrammar: "Грамматика",
  writingScoreVocab: "Сөздік қор",
  writingScoreCoherence: "Байланыстылық",
  writingMistakesTitle: "Жұмыс істейтін тұстар",
  writingStrengthsTitle: "Жақсы шыққан тұстары",
  writingFeedbackTitle: "Тьютор пікірі",
  writingContinue: "Нәтижеге өту",
  writingErrorGeneric:
    "Бағалау кезінде бірдеңе дұрыс кетпеді. Қайталауға немесе өткізіп жіберуге болады.",
  writingModeBadgeLive: "Gemini бағалады",
  writingModeBadgeMock: "Mock-режимде бағаланды",

  tierBeginner: "Бастаушы",
  tierIntermediate: "Орташа",
  tierAdvanced: "Жоғары",
  resultProgramLine: (tier, level) => `Бағдарлама: ${tier} · CEFR ${level}`,
  resultLevelAdjustedNote: (from, to) =>
    `Деңгей түзетілді: ${from} → ${to} жазбаша үлгі бойынша.`,
  resultWritingBaselineTitle: "Жазбаңның үлгісі (тьютор оны көреді)",

  welcomeBadge: "AI-тьютор · Дауыс + Чат",
  welcomeTitle1: "Ағылшынша",
  welcomeTitle2: "үйрен",
  welcomeTitle3:
    "сені тыңдайтын, деңгейіңді анықтайтын және дауыспен жауап беретін тьютормен.",
  welcomeSubtitle: (n) =>
    `Нағыз CEFR-тест (${n} адаптивті сұрақ — грамматика мен тыңдау) A1–C2 деңгейіңді анықтайды. Тьюторды мақсатыңа, қызығушылықтарыңа және уақытыңа бейімдейміз — күн жоспары, стрик және сөз қоржынымен дауыспен үйретеміз.`,
  welcomeContinue: "Тьюторды ашу",
  welcomeStart: "CEFR-тест тапсыру",
  welcomeRetake: "Қайта тапсыру",
  welcomeSavedLevel: (level) => `Осы құрылғыда сақталған деңгей: ${level}.`,
  welcomePillAdaptive: "Адаптивті",
  welcomePillVoice: "Дауыс",
  welcomePillGrounded: "Негізделген",
  welcomePillMemory: "Жад",
  welcomeHowItWorks: "Қалай жұмыс істейді",
  welcomeStepFlow: "4 қадам",
  welcomeStep1Title: "CEFR тесті",
  welcomeStep1Body: (n) =>
    `${n} адаптивті сұрақ: грамматика, лексика, тыңдау. «Бастаушы / орташа» емес, нақты A1–C2 деңгейді көрсетеді.`,
  welcomeStep2Title: "Баптау",
  welcomeStep2Body:
    "Мақсатыңды, қызығушылықтарыңды, күніне қанша минут және тьютор стилін айт. Бұл барлық жауапқа кіреді.",
  welcomeStep3Title: "Дауыс тьюторы + дашборд",
  welcomeStep3Body:
    "Микрофон арқылы тьютормен сөйлес. Стрикті, дағдылар бойынша прогрессті, күн жоспарын және жаңа сөздер қоржынын көресің.",
  welcomeWithoutKey1: "API кілтсіз де жұмыс істейді — көресің",
  welcomeWithoutKey2: "мок-тьютор режимін",
  welcomeMockMode: "тірі жауаптарға.",
  welcomeGroundedIn: (book) =>
    `${book} негізінде — тьютор тек осы кітап сериясынан үйретеді.`,

  statTestQuestions: "12 сұрақ",
  statTestQuestionsSub: "адаптивті · CEFR",
  statCefr: "A1 → C2",
  statCefrSub: "6 нақты деңгей",
  statMinutes: "5–30 мин",
  statMinutesSub: "күніне · өз қалауыңша",
  statSignup: "Тіркеусіз",
  statSignupSub: "бәрі браузерде сақталады",

  howKicker: "Бұл қалай жұмыс істейді",
  howTitle: "Жеке ағылшын тілі репетиторына төрт қадам",
  howSubtitle:
    "Бәрі браузерде қалады. Аккаунтсыз. Міндеттемесіз.",
  howStep1Tag: "1-қадам",
  howStep1Title: "Нағыз CEFR-тест",
  howStep1Body:
    "12 адаптивті сұрақ: грамматика, лексика, оқу және тыңдау. Әр жауаптан кейін қиындық ±1 ауысып, нақты деңгейіңді табамыз — A1-ден C2-ге дейін.",
  howStep1Chip: "~3 мин · адаптивті",
  howStep2Tag: "2-қадам",
  howStep2Title: "Тьюторды баптау",
  howStep2Body:
    "Мақсатыңды (жұмыс / саяхат / емтихан / жалпы), 2–6 қызығушылық, күніне минут және стильді таңдайсың. Бұл әр жауапқа кіреді — «Достық» пен «Қатаң» арасындағы айырманы бірден сезесің.",
  howStep2Chip: "4 жылдам таңдау",
  howStep3Tag: "3-қадам",
  howStep3Title: "Дауыс тьюторы — үш режим",
  howStep3Body:
    "Жаз, браузермен сөйлес немесе Python-агентпен нақты уақыттағы WebRTC бөлмесіне қосыл — оны сөздің ортасында тоқтатуға болады. Дауыс — ElevenLabs, тану — Whisper.",
  howStep3Chip: "Web Speech · ElevenLabs · LiveKit",
  howStep4Tag: "4-қадам",
  howStep4Title: "Прогресті бақыла",
  howStep4Body:
    "Стрик, күн жоспары (жаттығу → тақырып → жаттығу → сөйлеу → қорытынды), дағдылар бойынша жолақтар және әр жауаптан өзі толатын сөз қоржыны.",
  howStep4Chip: "Дашборд + жоспар + қоржын",

  levelsKicker: "Алты деңгей — алты бағдарлама",
  levelsTitle: "CEFR-дің алты деңгейі — Murphy «Grammar in Use» негізінде",
  levelsSubtitle:
    "Тест нәтижесі тьютордың қай Murphy кітабынан және қай юниттерден үйрете алатынын шешеді. Ойдан шығарылған ереже жоқ.",
  levelsBook: (book) => `${book} кітабынан`,
  levelA1Desc:
    "Негіздер: be, Present Simple, артикльдер, көпше түр. Қарапайым жағдайлар.",
  levelA2Desc:
    "Past Simple, салыстырмалы шырай, going to, модальдік can/must/should.",
  levelB1Desc:
    "Present Perfect (since/for), first conditional, міндеттілік, relative clauses.",
  levelB2Desc:
    "Барлық шартты сөйлемдер, барлық шақтағы passive, reported speech, модальдік болжам.",
  levelC1Desc:
    "Инверсия, mixed conditionals, cleft, subjunctive, дамыған коллокациялар.",
  levelC2Desc:
    "Күрделі инверсия, эллипсис, passive of report, регистр, нәзік синонимия.",

  featuresKicker: "Ішінде не бар",
  featuresTitle: "ChatGPT қабығы емес — нағыз өнім",
  featuresSubtitle:
    "Әр көрінетін фичаның артында код тұр: промптты негіздеу, фолбэктар, сессия жады.",
  feat1Title: "Адаптивті CEFR-тест",
  feat1Body:
    "B1-ден бастап, әр жауаптан кейін қиындық ±1. Соңғы деңгей — баллдың сомасынан емес, тұрақты жолақ ережесі бойынша.",
  feat2Title: "Үш дауыс режимі",
  feat2Body:
    "Браузер (Web Speech), ElevenLabs көптілді дауыс және Python-агентпен толыққанды WebRTC бөлмесі.",
  feat3Title: "Murphy-негізделген промпт",
  feat3Body:
    "Әр промптта сенің деңгейіңде қол жетімді нақты Murphy юниттері тізілген. Тьютор ойдан шығармайды.",
  feat4Title: "Сессия жады",
  feat4Body:
    "Талқыланған тақырыптар, соңғы қателер мен сөз қоржыны кері инжектіледі — тьютор қайталамайды, дамытады.",
  feat5Title: "Off-topic-тен қорғаныс",
  feat5Body:
    "Сервер эвристикасы + промпт нұсқауы + мок-режимдегі қайта бағыттау. Off-topic сабақты бұзбайды.",
  feat6Title: "Кілттерсіз де жұмыс істейді",
  feat6Body:
    "OpenAI / ElevenLabs / LiveKit жоқ па? Детерминирленген мок-тьюторды аласың — ол да деңгейді, стильді және тереңдікті сақтайды.",

  finalCtaTitle: "Деңгейіңді білуге дайынсың ба?",
  finalCtaSubtitle:
    "Нағыз CEFR-тест, саған бейімделген тьютор, жауап беретін дауыс — бәрі бір браузер қойындысында.",
  finalCtaButton: "CEFR-тест тапсыру",

  showcaseKicker: "Тірі демонстрация",
  showcaseTitle: "Тьютор қалай сөйлесетінін көр",
  showcaseSubtitle:
    "Тьютордың бір нақты қадамы — қысқа түсіндірме, нақты мысал және тексеру сұрағы. Төменде шеңбермен ойнайды.",
  showcaseLive: "B1 · Достық · Тереңірек",
  showcaseScript: [
    {
      role: "tutor",
      text: "Сәлем! Нені талдағың келеді — шақтарды, артикльдерді әлде басқа нәрсені ме?",
    },
    {
      role: "user",
      text: "Мен Present Perfect пен Past Simple-ді үнемі шатастырамын.",
    },
    {
      role: "tutor",
      text: "Классикалық жұп. Past Simple — бұл жабық өткен (yesterday, in 2019). Present Perfect өткенді осы шақпен байланыстырады: \"I've lost my keys\" дегеніміз — кілттер әлі жоқ. \"I ___ him yesterday\" сөйлеміне қайсысы керек — saw әлде have seen?",
    },
    {
      role: "user",
      text: "saw — өйткені yesterday жабылған",
    },
    {
      role: "tutor",
      text: "Дәл солай. Yesterday — нақты жабық сәт, сондықтан Past Simple. \"since\" сөзімен сәл қиынырақ алғың келе ме?",
    },
  ],

  testTitle: "Адаптивті CEFR-тест",
  testProgress: (i, n) => `Сұрақ ${i} / ${n}`,
  testQuestionOfTotal: (i, n) => `${i} / ${n}`,
  testPickFirst: "Жалғастыру үшін бір нұсқаны таңда.",
  testSeeMyLevel: "Деңгейді көрсету",
  testNextQuestion: "Келесі сұрақ",
  testBackToStart: "Басына",
  testPrevious: "Артқа",
  testListening: "Тыңдау",
  testListeningHelp: "Play бас, тыңда да, мағынасын таңда.",
  testListeningUnsupported:
    "Браузер дауыс шығаруды қолдамайды — мәтінді төменде көрсетеміз.",
  testPlay: "Ойнату",
  testStop: "Тоқтату",
  testPreparingTest: "Тест дайындалуда…",
  testOpenPlaceholder: "Жауапты жаз…",
  testOpenHint: "Нұсқасыз — жауапты өзің жаз.",
  testTypeAnswerFirst: "Жалғастыру үшін жауап жаз.",
  testReadingLabel: "Оқы",

  resultTitle: "Сенің CEFR деңгейің",
  resultOf: (a, b) => `${a} / ${b}`,
  resultPctCorrect: (n) => `${n}% дұрыс`,
  resultConfidence: (label) => `сенімділік: ${label}`,
  resultConfidenceHigh: "жоғары",
  resultConfidenceMedium: "орташа",
  resultConfidenceLow: "төмен",
  resultNoYet: "Әлі нәтиже жоқ",
  resultNoYetBody: "Деңгейді көру үшін алдымен CEFR-тестті тапсыр.",
  resultStartTest: "Тестті бастау",
  resultOpenTutor: "Тьюторды ашу",
  resultPersonalize: "Тьюторды баптау",
  resultRetake: "Қайта тапсыру",
  resultSkillGrammar: "Грамматика",
  resultSkillVocab: "Сөздік қор",
  resultSkillReading: "Оқу",
  resultSkillListening: "Тыңдау",
  resultSkillSpeak: "Сөйлеу",
  resultSkillNotMeasured: "Әлі өлшенген жоқ",
  resultWeakSpotsTitle: "Неге назар аудару керек",
  resultWeakSpotsEmpty: "Айқын әлсіз жер жоқ — дағдыларды миксер.",

  personalizeBadge: "Баптау",
  personalizeTitle: "Тьюторды 4 қадаммен баптап ал",
  personalizeSubtitle:
    "Мақсат, қызығушылық, уақыт және оқыту стилі — бәрін жауаптарға да, күн жоспарына да кіргіземіз.",
  personalizeStep1: "1-қадам",
  personalizeStep1Title: "Мақсатың қандай?",
  personalizeStep2: "2-қадам",
  personalizeStep2Title: "Не қызықтырады?",
  personalizeStep2Help:
    "2–6 тақырып таңда. Тьютор оларды мысалдарда қолданады.",
  personalizeQuickPicks: "Жылдам таңдау",
  personalizeAddTopic: "Тақырып қосу",
  personalizeAdd: "Қосу",
  personalizeStep3: "3-қадам",
  personalizeStep3Title: "Күніне қанша уақыт?",
  personalizeStep4: "4-қадам",
  personalizeStep4Title: "Тьютор стилі",
  personalizeBackToResult: "Нәтижеге қайту",
  personalizeSave: "Сақтап тьюторды ашу",
  personalizeGoalWork: "Жұмыс",
  personalizeGoalWorkDesc: "Хаттар, кездесулер, презентациялар.",
  personalizeGoalTravel: "Саяхат",
  personalizeGoalTravelDesc: "Әуежай, қонақүй, small talk.",
  personalizeGoalExam: "Емтихан",
  personalizeGoalExamDesc: "IELTS / TOEFL / CEFR дайындығы.",
  personalizeGoalGeneral: "Жалпы",
  personalizeGoalGeneralDesc: "Күнделікті еркіндік, әр нәрсе.",
  personalizeMin5: "5 мин",
  personalizeMin5Sub: "Кішкене әдет",
  personalizeMin15: "15 мин",
  personalizeMin15Sub: "Тұрақты прогресс",
  personalizeMin30: "30 мин",
  personalizeMin30Sub: "Қатаң режим",
  personalizeStyleFriendly: "Достық",
  personalizeStyleFriendlyDesc: "Жылы, қолдау көрсетеді, мақтайды.",
  personalizeStyleStrict: "Қатаң",
  personalizeStyleStrictDesc: "Дәл әрі талапшыл. Артық сөз жоқ.",
  personalizeStyleSocratic: "Сократтық",
  personalizeStyleSocraticDesc: "Айтудан бұрын сұрайды.",
  tutorPickTitle: "Өз тьюторыңды таңда",
  tutorPickSubtitle: (name) => `Деңгейіңе қарап, ${name} ұсынамыз`,
  tutorStatHumor: "Әзіл",
  tutorStatDepth: "Тереңдік",
  tutorStatStrictness: "Қатаңдық",
  tutorPrev: "Алдыңғы",
  tutorNext: "Келесі",
  tutorRecommendedBadge: "Ұсынамыз",
  tutorPreviewPlay: "Тыңдау",
  tutorPreviewStop: "Тоқтату",
  tutorPreviewLoading: "Жүктеу",
  tutorSwitchHeader: "Тьюторды ауыстыру",
  tutorBroName: "Бро",
  tutorBroTagline: "Грамматиканы білетін жайбарақат жігіт",
  tutorBroDesc:
    "Мем, сленг және нақты жағдайлар арқылы түсіндіреді. Ешқашан қысым жасамайды. Қателессең — бауырыңша, айыпсыз айтады.",
  tutorBroTags: ["Стресссіз", "Мем стилі", "Қолдау"],
  tutorCoachName: "Коуч",
  tutorCoachTagline: "Сені келесі деңгейге апарады",
  tutorCoachDesc:
    "Күшті серіктес: мақсаттарыңды ұстайды, күнді өткізіп жіберуге жол бермейді. Қысқа тапсырмалар, нақты бағдар, апталық прогресс.",
  tutorCoachTags: ["Қуат", "Мақсат", "Прогресс"],
  tutorProfessorName: "Профи",
  tutorProfessorTagline: "Дәл, талапшыл, университеттік",
  tutorProfessorDesc:
    "Әр жауап құрылымды әрі Murphy негізінде. Артық сөз жоқ. Емтиханға және салмақты іскерлік ағылшынға ең жақсы таңдау.",
  tutorProfessorTags: ["Тәртіп", "Ережелер", "Артық сөз жоқ"],
  tutorSageName: "Сократ",
  tutorSageTagline: "Айтудан бұрын сұрайды",
  tutorSageDesc:
    "Сократтық әдіс: дайын жауаптың орнына сені сұрақтармен жетелейді. Ұзағырақ, бірақ бәрі есте қалады.",
  tutorSageTags: ["Сұрақтар", "Логика", "Өзің ойла"],
  tutorHypeName: "Хайп",
  tutorHypeTagline: "Қатты, тез, отпен зарядтайды",
  tutorHypeDesc:
    "Әр шағын жеңіске финалдағы голдай қуанады. Қысқа жарқылдар, ұзақ жаттығулар жоқ. Қолыңмен қосымшаны ашқың келмей қалса — құтқарады.",
  tutorHypeTags: ["Хайп", "Жылдам жеңістер", "Күнделікті серпін"],
  tutorSnarkName: "Снарк",
  tutorSnarkTagline: "Қателеріңді жылы күлкімен сынайды",
  tutorSnarkDesc:
    "Тапқыр, әзіл-сарказмды, бірақ зұлым емес. Оныншы қалып қойған артикліңе көзімен ишара жасайды — содан кейін дәл түзейді. Жалған мақтауды дұрыс еместен де қатты жек көретіндер үшін.",
  tutorSnarkTags: ["Сарказм", "Жалған мақтау жоқ", "Өткір"],
  tutorGentleName: "Мира",
  tutorGentleTagline: "Жұмсақ старт, қысым жоқ",
  tutorGentleDesc:
    "Баяу сөйлейді, ешқашан асықтырмайды, сені адам ретінде бағаламайды. Алғаш үйренушілерге немесе қатаң ұстаздардан үркіп қалғандарға арналған.",
  tutorGentleTags: ["Жайбарақат", "Шыдамды", "Ұялшақтыққа орын жоқ"],
  tutorEdgeName: "Edge",
  tutorEdgeTagline: "Салмақты, нақты, артық сөзсіз",
  tutorEdgeDesc:
    "Сәл қылыжды дауыс, дауысын көтермейді. Қателерді қысқа сөйлеммен, паузамен түзетеді. Мақтау емес, салмақ керек дегендерге.",
  tutorEdgeTags: ["Ұстамды", "Қысқа", "Артық эмоциясыз"],
  tutorVelvetName: "Velvet",
  tutorVelvetTagline: "Жылы, шынайы, сенімен бірге",
  tutorVelvetDesc:
    "Тыныш бөлмеде екі адам сөйлескендей — жылы британдық тембр, кейде жұмсақ 'love'. Қателер жайлы шынайы айтады, ұстаздық оқытпайды.",
  tutorVelvetTags: ["Жылы", "Шынайы", "Адал"],

  homeNeedPersonalization: "Баптауды аяқта",
  homeNeedPersonalizationBody:
    "Мақсатты, қызығушылықты, күніне минут пен тьютор стилін көрсет — жауаптарды саған бейімдейміз.",
  homeOpenPersonalization: "Баптауды ашу",
  chatTutor: "AI-тьютор",
  chatMockMode: "Мок-режим",
  chatLiveMode: "Live",
  chatTextMode: "Мәтін",
  chatVoiceMode: "Дауыс",
  chatVoiceNotSupported:
    "Браузер сөйлеуді танымайды. Chrome/Edge немесе iOS Safari қолдан.",
  chatStopVoice: "Дауысты тоқтату",
  chatReplayLast: "Қайталау",
  chatPlaceholder: (level, style) =>
    `Ағылшын туралы кез келген нәрсені сұра (${level}, ${style})…`,
  chatAnswerDepth: "Жауап тереңдігі",
  chatDepthQuick: "Қысқа",
  chatDepthDeep: "Толық",
  chatDepthQuickTitle: "Қысқа, мәнді жауап",
  chatDepthDeepTitle: "Толық — НЕЛІКТЕН екенін түсіндіреміз",
  chatPressToSpeak: "Бас та сөйле",
  chatListening: "Тыңдап жатырмын…",
  chatSaySomething: "Ағылшынша бірдеңе айт…",
  chatSourceLabel: "Дереккөз",
  chatErrorVoice: (msg) =>
    `Дауыста қате: ${msg}. Қайталап көр немесе мәтінге ауыс.`,
  chatRetry: "Қайталау",
  chatTooShort:
    "Тым қысқа — тьюторға жұмыс істейтін материал бер.",
  chatTypeFirst: "Алдымен сұрақты жаз.",
  chatEnterToSend: "— жіберу",
  chatShiftEnterNewline: "— жаңа жол",
  chatLiveKitOpen: "Realtime дауысты қосу",
  chatLiveKitCallTitle: "Тьютормен дауыстық қоңырау бастау",
  chatLiveKitCallSubtitle:
    "Нақты уақыттағы әңгіме — еркін сөйлес, бірден кері байланыс ал.",
  chatLiveKitClose: "Realtime дауысты сөндіру",
  chatLiveKitNoConfig:
    "Realtime дауысқа LiveKit-credentials керек.",

  dashStreak: "Стрик",
  dashStreakDay: () => "күн",
  dashToday: "Бүгін",
  dashTodayMin: (a, b) => `${a} / ${b} мин`,
  dashSkills: "Дағдылар",
  dashPlan: "Бүгінгі жоспар",
  dashPlanEmpty:
    "Жоспар әлі жоқ — баптауды аяқта, тапсырмалар пайда болады.",
  dashPlanKindWarmup: "Жаттығу",
  dashPlanKindTopic: "Тақырып",
  dashPlanKindDrill: "Тренинг",
  dashPlanKindSpeak: "Сөйлеу",
  dashPlanKindRecap: "Қорытынды",
  dashPlanAskTutor: "Тьютордан сұрау",
  dashPlanAutoBadge: "авто",
  dashPlanLegend: "Тьютор әңгіме барысында тармақтарды өзі белгілейді. Қажет болса дөңгелекті бас.",

  noteTitle: "Сабақ жазбасы · бүгін",
  noteEmpty: "Әңгіме барысында осы жерде жазбалар пайда болады: тақырып, жаңа сөздер, не қайталау керек және келесі ретке тапсырма.",
  noteTopicsLabel: "Тақырып",
  noteWordsLabel: "Жаңа сөздер",
  noteMistakesLabel: "Қайталау керек",
  noteHomeworkLabel: "Келесі ретке",
  noteHomeworkDoNow: "Қазір орында →",
  noteMaterialsLabel: "Толығырақ",
  noteCopy: "Көшіру",
  noteCopied: "Көшірілді",
  dashVocab: "Сөз қоржыны",
  dashVocabEmpty:
    "Тьютордан жаңа сөздер мұнда автоматты түрде жиналады.",
  dashSessionMemory: "Сессия жады",
  dashSessionMemoryBody:
    "Сөйлесу барысында тьютор не талқыланғанын және қандай сөздер кездескенін есте сақтайды.",

  voiceMute: "Тьютор дауысын сөндіру",
  voiceUnmute: "Тьютор дауысын қосу",
  voiceElevenLabs: "ElevenLabs дауысы",
  voiceBrowser: "Браузер дауысы",

  leadTitle: "Тьюторды өзіңмен бірге сақта",
  leadSubtitle:
    "Байланысыңды қалдыр — жеке оқу жоспарын жіберіп, деңгейіңді жоғалтпау үшін бекітеміз.",
  leadNameLabel: "Аты-жөнің",
  leadNamePlaceholder: "Сені қалай атайық?",
  leadContactLabel: "Email немесе телефон",
  leadContactPlaceholder: "you@example.com немесе +7 700 123 4567",
  leadContactHint: "Тек жоспар жіберу үшін қолданамыз. Спам жоқ.",
  leadSubmit: "Жоспарды жіберу",
  leadDismiss: "Кейін",
  leadSuccess: "Қабылданды",
  leadSuccessBody: "Байланыс сақталды. Жоспарды 24 сағат ішінде жібереміз.",
  leadError: "Атыңды және дұрыс email немесе телефонды толтыр.",
  leadOpen: "Прогресті сақтау",

  voiceModeConnecting: "Тьюторға қосылудамыз…",
  voiceModeWaiting: "Тьюторды күтудеміз…",
  voiceModeIdle: "Бас та сөйле",
  voiceModeListening: "Тыңдап жатырмын…",
  voiceModeSpeaking: "Сөйлеп жатыр…",
  voiceModeThinking: "Ойлап жатыр…",
  voiceModeMute: "Микрофон",
  voiceModeUnmute: "Микрофонды қосу",
  voiceModeEnd: "Аяқтау",
  voiceModeError: "Дауыс режимі қол жетімсіз.",
};

export const dictionaries: Record<Lang, Dict> = { en, ru, kz };

export const I18nContext = createContext<{
  lang: Lang;
  t: Dict;
  setLang: (l: Lang) => void;
}>({
  lang: "en",
  t: en,
  setLang: () => {},
});

export function useI18n() {
  return useContext(I18nContext);
}

export function ttsLangFor(uiLang: Lang, text?: string): string {
  // Cyrillic-ish range covers both Russian and Kazakh script
  const hasCyrillic = !!text && /[Ѐ-ӿ]/.test(text);
  if (uiLang === "kz") return hasCyrillic ? "kk-KZ" : "en-US";
  if (uiLang === "ru") return hasCyrillic ? "ru-RU" : "en-US";
  return "en-US";
}
