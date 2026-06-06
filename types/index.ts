export type Cefr = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export type LearningGoal = "work" | "travel" | "exam" | "general";

export type TutorStyle = "friendly" | "strict" | "socratic";

export type TutorId =
  | "bro"
  | "coach"
  | "professor"
  | "sage"
  | "hype"
  | "snark"
  | "gentle"
  | "edge"
  | "velvet";

export type LearningDepth = "quick" | "deep";

export type DailyMinutes = 5 | 15 | 30;

export type Stage =
  | "start"
  | "test"
  | "writing"
  | "result"
  | "tutor"
  | "personalize"
  | "home";

export type ChatRole = "user" | "tutor";

export type ChatChannel = "text" | "voice";

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: number;
  channel?: ChatChannel;
}

export interface TestQuestionOption {
  id: string;
  text: string;
}

export type CefrDifficulty = 1 | 2 | 3 | 4 | 5 | 6;

export type SkillTag = "grammar" | "vocab" | "reading" | "listening";

export type QuestionFormat = "mcq" | "open";

export interface TestQuestion {
  id: string;
  prompt: string;
  helper?: string;
  /** Multiple-choice options. Empty for open (typed-answer) questions. */
  options: TestQuestionOption[];
  /** Correct option id for mcq. Empty string for open questions. */
  correctOptionId: string;
  difficulty: CefrDifficulty;
  level: Cefr;
  skill: SkillTag;
  rationale: string;
  /** Audio script for listening items (spoken aloud via TTS). */
  spoken?: string;
  /** "mcq" (default) or "open" — open questions show a text input, no options. */
  format?: QuestionFormat;
  /** Accepted answers for open questions (matched case/space-insensitively). */
  acceptedAnswers?: string[];
  /** Short reading passage (e.g. 3 sentences) shown above a reading question. */
  passage?: string;
  /** Murphy source reference (book + unit) this item is grounded in. */
  unit?: string;
}

export interface AdaptiveAnswer {
  questionId: string;
  selectedOptionId: string;
  isCorrect: boolean;
  difficulty: CefrDifficulty;
  skill: SkillTag;
}

export interface SkillScores {
  grammar: number | null;
  vocab: number | null;
  reading: number | null;
  listening: number | null;
  speak: number | null;
}

export interface TestResult {
  level: Cefr;
  correctCount: number;
  totalCount: number;
  verdict: string;
  startsWith: string;
  skills: SkillScores;
  /** How sure the test is about the level, derived from answer consistency. */
  confidence?: "high" | "medium" | "low";
}

export interface WritingAssessment {
  grammarScore: number;
  vocabScore: number;
  coherenceScore: number;
  recalibratedLevel: Cefr;
  mistakes: string[];
  strengths: string[];
  feedback: string;
}

export interface WritingBaseline {
  sample: string;
  prompt: string;
  assessment: WritingAssessment;
}

export interface AssessWritingRequest {
  sample: string;
  tentativeLevel: Cefr;
  promptShown: string;
  uiLang: "en" | "ru" | "kz";
}

export interface AssessWritingResponse {
  assessment: WritingAssessment;
  mode: "live" | "mock";
  provider: LlmProvider;
}

export interface Personalization {
  goal: LearningGoal;
  interests: string[];
  minutesPerDay: DailyMinutes;
  style: TutorStyle;
  tutor?: TutorId;
}

export interface CapturedLead {
  name: string;
  contact: string;
  level: Cefr | null;
  tutor: TutorId | null;
  goal: LearningGoal | null;
  capturedAt: number;
  source: "modal" | "manual";
}

export interface PlanItem {
  id: string;
  kind: "warmup" | "topic" | "drill" | "speak" | "recap";
  title: string;
  body: string;
  done: boolean;
  autoNote?: string;
  autoDone?: boolean;
}

export interface BankedWord {
  word: string;
  hint?: string;
  addedAt: number;
}

export interface SourceCitation {
  book: string;
  units: string;
  author: string;
}

export interface SourceMaterial {
  id: string;
  title: string;
  sourceTitle: string;
  topicSummary: string;
  byLevel: Record<
    Cefr,
    {
      focus: string;
      grammar: string[];
      vocab: string[];
      tasks: string[];
      source: SourceCitation;
    }
  >;
  globalRules: { name: string; description: string }[];
  keywords: string[];
}

export interface ChatApiRequestBody {
  message: string;
  level: Cefr;
  personalization: Personalization;
  depth: LearningDepth;
  uiLang: "en" | "ru" | "kz";
  discussedTopics: string[];
  userMistakes: string[];
  history: { role: ChatRole; content: string }[];
  channel?: ChatChannel;
  writingBaseline?: WritingBaseline | null;
  skills?: SkillScores | null;
  /** Grammar units the learner is weak in (from the placement test). */
  weakUnits?: string[];
}

export type LlmProvider = "gemini" | "mock";

export interface ChatApiResponseBody {
  reply: string;
  mode: "live" | "mock";
  provider: LlmProvider;
  offTopic?: boolean;
  vocab?: BankedWord[];
  mistakes?: string[];
}
