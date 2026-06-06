import type { Cefr, LearningGoal, TutorId, TutorStyle } from "@/types";

export interface TutorStats {
  humor: number;
  depth: number;
  strictness: number;
}

export interface TutorDef {
  id: TutorId;
  emoji: string;
  image: string;
  hasImage: boolean;
  style: TutorStyle;
  stats: TutorStats;
  gradient: { from: string; to: string };
  haloFrom: string;
  haloTo: string;
  recommendedFor: { levels?: Cefr[]; goals?: LearningGoal[] };
  // ElevenLabs public voice ID, used by text chat TTS via /api/tts.
  elevenLabsVoiceId: string;
  // Short display label of the accent the ElevenLabs voice has. Shown on the
  // tutor card so the learner knows what they'll hear in text chat.
  accent: { flag: string; label: string };
  // Gemini Live API voice name, used by the LiveKit realtime agent.
  // One of: Aoede (F), Kore (F), Leda (F), Puck (M), Charon (M), Fenrir (M).
  // Note: Gemini Live voices don't carry accents — they're all standard
  // American-ish English. Real accent variety only lives in text chat.
  geminiLiveVoice: string;
  // Short in-character sample played when the learner taps "preview voice"
  // on the tutor picker. Same voiceId as the elevenLabsVoiceId above. Kept
  // in English because the voice (not the words) is the demo — learners on
  // RU/KZ UI still benefit from hearing target-language tone.
  voiceSample: string;
}

export const TUTORS: TutorDef[] = [
  {
    id: "bro",
    emoji: "😎",
    image: "/tutors/bro.png",
    hasImage: true,
    style: "friendly",
    stats: { humor: 85, depth: 35, strictness: 15 },
    gradient: { from: "#a78bfa", to: "#c4b5fd" },
    haloFrom: "rgba(167,139,250,0.40)",
    haloTo: "rgba(196,181,253,0.25)",
    recommendedFor: { levels: ["A1", "A2"] },
    // Charlie — Australian male, casual conversational
    elevenLabsVoiceId: "IKne3meq5aSn9XLyUdCD",
    accent: { flag: "🇦🇺", label: "Australian" },
    geminiLiveVoice: "Puck",
    voiceSample:
      "Yeah so — I'm Bro. Low-key, no stress. We'll make English easy together. Ready when you are.",
  },
  {
    id: "coach",
    emoji: "⚡",
    image: "/tutors/coach.png",
    hasImage: true,
    style: "friendly",
    stats: { humor: 65, depth: 60, strictness: 65 },
    gradient: { from: "#7c5cf5", to: "#a78bfa" },
    haloFrom: "rgba(124,92,245,0.42)",
    haloTo: "rgba(167,139,250,0.25)",
    recommendedFor: { levels: ["B1", "B2"] },
    // Matilda — American female, friendly warm young
    elevenLabsVoiceId: "XrExE9yKIg1WjnnlVkGX",
    accent: { flag: "🇺🇸", label: "American" },
    geminiLiveVoice: "Leda",
    voiceSample:
      "Alright, let's go — I'm Coach. Every sentence is a rep. Set up, lock in, and we build momentum together.",
  },
  {
    id: "professor",
    emoji: "🎓",
    image: "/tutors/professor.png",
    hasImage: true,
    style: "strict",
    stats: { humor: 15, depth: 90, strictness: 90 },
    gradient: { from: "#5742d2", to: "#6957e6" },
    haloFrom: "rgba(87,66,210,0.42)",
    haloTo: "rgba(105,87,230,0.25)",
    recommendedFor: { goals: ["exam", "work"] },
    // Daniel — British male, deep authoritative (RP)
    elevenLabsVoiceId: "onwK4e9ZLuTAKqWW03F9",
    accent: { flag: "🇬🇧", label: "British" },
    geminiLiveVoice: "Charon",
    voiceSample:
      "Observe that I am the Professor. We shall examine grammar with precision. Every rule justified, every claim earned.",
  },
  {
    id: "sage",
    emoji: "🦉",
    image: "/tutors/sage.png",
    hasImage: true,
    style: "socratic",
    stats: { humor: 35, depth: 95, strictness: 55 },
    gradient: { from: "#8d77f4", to: "#a78bfa" },
    haloFrom: "rgba(141,119,244,0.40)",
    haloTo: "rgba(167,139,250,0.25)",
    recommendedFor: { levels: ["C1", "C2"] },
    // George — British male, raspy elder ("wise philosopher" timbre)
    elevenLabsVoiceId: "JBFqnCBsd6RMkjVDRZzb",
    accent: { flag: "🇬🇧", label: "British (elder)" },
    geminiLiveVoice: "Fenrir",
    voiceSample:
      "Before we begin — what do you hope to discover today? I'm Sage. I'll ask before I tell. Take your time.",
  },
  {
    id: "hype",
    emoji: "🔥",
    image: "/tutors/hype.png",
    hasImage: true,
    style: "friendly",
    stats: { humor: 80, depth: 45, strictness: 40 },
    gradient: { from: "#ec4899", to: "#a78bfa" },
    haloFrom: "rgba(236,72,153,0.40)",
    haloTo: "rgba(167,139,250,0.25)",
    recommendedFor: {},
    // Liam — American male, articulate young (energetic)
    elevenLabsVoiceId: "TX3LPaxmHKxFdv7VOQHJ",
    accent: { flag: "🇺🇸", label: "American (young)" },
    geminiLiveVoice: "Puck",
    voiceSample:
      "LET'S GO! I'm Hype. Short. Fast. Punchy. We win the small reps. Lock in — go.",
  },
  {
    id: "snark",
    emoji: "😏",
    image: "/tutors/snark.png",
    hasImage: true,
    style: "strict",
    stats: { humor: 75, depth: 70, strictness: 70 },
    gradient: { from: "#6d28d9", to: "#a78bfa" },
    haloFrom: "rgba(109,40,217,0.40)",
    haloTo: "rgba(167,139,250,0.22)",
    recommendedFor: {},
    // Charlotte — English-Swedish female, sensual (gives that wry European
    // half-smile timbre that fits a sarcastic persona)
    elevenLabsVoiceId: "XB0fDUnXU5powFXDhCwa",
    accent: { flag: "🇸🇪", label: "British/Swedish" },
    geminiLiveVoice: "Kore",
    voiceSample:
      "Oh look — another learner. I'm Snark. I'll tease the typos, never you. Shall we?",
  },
  {
    id: "gentle",
    emoji: "🌸",
    image: "/tutors/gentle.png",
    hasImage: true,
    style: "friendly",
    stats: { humor: 35, depth: 55, strictness: 5 },
    gradient: { from: "#c4b5fd", to: "#e9d5ff" },
    haloFrom: "rgba(196,181,253,0.40)",
    haloTo: "rgba(233,213,255,0.25)",
    recommendedFor: {},
    // Lily — British female, warm soft
    elevenLabsVoiceId: "pFZP5JQG7iQjIQuC4Bku",
    accent: { flag: "🇬🇧", label: "British (soft)" },
    geminiLiveVoice: "Aoede",
    voiceSample:
      "Hello, lovely. I'm Mira. We'll go gently, no pressure, no rush. Just you and me, learning softly.",
  },
  {
    id: "edge",
    emoji: "🎩",
    image: "/tutors/edge.png",
    hasImage: true,
    style: "strict",
    stats: { humor: 30, depth: 80, strictness: 85 },
    gradient: { from: "#1f1d2e", to: "#4a3c5f" },
    haloFrom: "rgba(31,29,46,0.45)",
    haloTo: "rgba(74,60,95,0.25)",
    recommendedFor: { levels: ["B1", "B2", "C1"] },
    // Callum — Husky Trickster, gravelly with unsettling edge.
    // No truly Birmingham voice in the public library; this captures the
    // controlled-menace vibe better than any British male we have free.
    elevenLabsVoiceId: "N2lVS1w4EtoT3dr4eOWO",
    accent: { flag: "🪒", label: "Husky, low" },
    geminiLiveVoice: "Charon",
    voiceSample:
      "Right. Listen. I'm Edge. Short sentences. Weighted pauses. We do this properly — or not at all.",
  },
  {
    id: "velvet",
    emoji: "🥃",
    image: "/tutors/velvet.png",
    hasImage: true,
    style: "friendly",
    stats: { humor: 55, depth: 65, strictness: 30 },
    gradient: { from: "#7c2d40", to: "#d4a574" },
    haloFrom: "rgba(124,45,64,0.40)",
    haloTo: "rgba(212,165,116,0.25)",
    recommendedFor: {},
    // Alice — British female, clear engaging educator. Closest available
    // for warm, confident, soulful British female. Not actually Adele —
    // just the closest match in our library.
    elevenLabsVoiceId: "Xb7hH8MSUJpSbSDYk0k2",
    accent: { flag: "🇬🇧", label: "British (soul)" },
    geminiLiveVoice: "Leda",
    voiceSample:
      "Alright love, I'm Velvet. We'll do this together — warm, honest, no rush. Tell me when you're ready, darling.",
  },
];

export const TUTOR_BY_ID: Record<TutorId, TutorDef> = TUTORS.reduce(
  (acc, t) => {
    acc[t.id] = t;
    return acc;
  },
  {} as Record<TutorId, TutorDef>,
);

export function getRecommendedTutor(
  level: Cefr | null,
  goal: LearningGoal = "general",
): TutorId {
  // Goal takes precedence (exam/work → professor).
  for (const t of TUTORS) {
    if (t.recommendedFor.goals?.includes(goal)) return t.id;
  }
  if (level) {
    for (const t of TUTORS) {
      if (t.recommendedFor.levels?.includes(level)) return t.id;
    }
  }
  return "coach";
}
