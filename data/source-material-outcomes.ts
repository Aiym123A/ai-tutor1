import type { SourceMaterial } from "@/types";

/**
 * THIRD grounding source, used ALONGSIDE Murphy and English File.
 *
 * Grounded in the "Outcomes" course (Hugh Dellar & Andrew Walkley,
 * National Geographic Learning / Cengage) plus the matching Beginner /
 * Pre-Intermediate student's books supplied for this project. Each CEFR band
 * maps to the matching course level:
 *   - Beginner          → A1
 *   - Elementary        → A2
 *   - Pre-Intermediate  → A2–B1
 *   - Intermediate      → B1
 *   - Upper-Intermediate→ B2
 *   - Advanced          → C1
 * The series has no dedicated C2 level (Advanced is the top, ≈ C1), so C2
 * grounding falls back to Murphy Advanced — noted in the C2 entry.
 *
 * As with the other sources, `byLevel` is PARAPHRASED coverage of the published
 * syllabus (units, grammar/vocabulary focus, communicative goals). It is NOT a
 * copy of the books' texts, exercises, word lists, or audio scripts. Outcomes is
 * strongly communicative, so the focus leans on functional "developing
 * conversations" language and collocations as well as grammar.
 */
export const outcomesMaterial: SourceMaterial = {
  id: "outcomes-ngl-series",
  title: "Outcomes (National Geographic Learning)",
  sourceTitle:
    "Hugh Dellar & Andrew Walkley — Outcomes (National Geographic Learning / Cengage)",
  topicSummary:
    "A third curriculum used alongside Murphy and English File: the communicative 'Outcomes' course (plus matching Beginner/Pre-Intermediate books). Strong on functional conversation language ('developing conversations'), collocations, and natural spoken English. Coverage scales with CEFR — Beginner/Elementary for A1–A2, Pre-Intermediate/Intermediate for B1, Upper-Intermediate for B2, Advanced for C1. Topics are paraphrased from the published syllabus; the tutor cross-references units but never reproduces the books' texts or audio.",
  byLevel: {
    A1: {
      focus:
        "Outcomes Beginner. Survive everyday encounters: meeting people, ordering, directions, simple plans and past events.",
      grammar: [
        "the verb be (+ / − / ?) and question words — Beginner Units 1–3",
        "possessive adjectives (my, your, his, her, our, their) — Beginner Unit 1",
        "present simple incl. do/don't, doesn't, does questions — Beginner Units 2–3",
        "plural / no plural, a / any — Beginner Units 2–3",
        "there is / there are, adverbs of frequency, can / can't — Beginner Units 4–5",
        "be going to for plans (I'm/we're going) — Beginner Unit 5",
        "past simple: regular & common irregular verbs, negatives, questions — Beginner Unit 6",
      ],
      vocab: [
        "numbers, people and jobs, food and drink",
        "places in town, days and times of day, directions",
        "travel and buying tickets, hotels and problems",
        "high-frequency verbs (go, take, want, like)",
      ],
      tasks: [
        "introduce yourself and check names",
        "order food and drinks in a café or restaurant",
        "ask for and give simple directions",
        "talk about plans and about what you did",
      ],
      source: {
        book: "Outcomes Beginner Student's Book (National Geographic Learning)",
        units: "Beginner Units 1–12",
        author: "Hugh Dellar & Andrew Walkley",
      },
    },
    A2: {
      focus:
        "Outcomes Elementary. Handle routine situations and short personal narratives with simple connected language.",
      grammar: [
        "present simple vs present continuous (now vs in general)",
        "past simple (all forms) and basic time linkers",
        "comparatives and superlatives",
        "quantifiers: some / any / much / many / a lot of",
        "future: be going to and will",
        "have to / should for obligation and advice",
        "present perfect with ever / never (introduction)",
      ],
      vocab: [
        "daily life, free time, food and eating out",
        "shopping, travel and holidays, health",
        "describing people and places",
        "everyday collocations and common phrasal verbs",
      ],
      tasks: [
        "describe routines and recent experiences",
        "make and respond to simple arrangements",
        "handle shopping and service situations",
        "give and ask for opinions",
      ],
      source: {
        book: "Outcomes Elementary Student's Book (National Geographic Learning)",
        units: "Elementary Units 1–16",
        author: "Hugh Dellar & Andrew Walkley",
      },
    },
    B1: {
      focus:
        "Outcomes Pre-Intermediate → Intermediate. Tell stories, manage conversations, and discuss familiar topics with growing fluency.",
      grammar: [
        "narrative tenses: past simple, past continuous, past perfect",
        "present perfect simple vs continuous; for / since",
        "future forms: will, going to, present continuous",
        "first and second conditionals",
        "modals of obligation and deduction (have to, must, might, can't)",
        "relative clauses; -ing / -ed adjectives",
        "verb patterns (gerund / infinitive); the passive (introduction)",
      ],
      vocab: [
        "collocations (adjective+noun, verb+noun) — the course's core focus",
        "work, society, media, the environment, relationships",
        "phrasal verbs and everyday idioms",
        "response expressions for natural conversation",
      ],
      tasks: [
        "tell and respond to longer anecdotes",
        "agree, disagree and respond appropriately in conversation",
        "describe problems and suggest solutions",
        "take part in a discussion and keep it going",
      ],
      source: {
        book: "Outcomes Pre-Intermediate / Intermediate Student's Book (National Geographic Learning)",
        units: "Pre-Intermediate & Intermediate Units 1–16",
        author: "Hugh Dellar & Andrew Walkley",
      },
    },
    B2: {
      focus:
        "Outcomes Upper-Intermediate. Develop arguments, handle abstract topics, and react with appropriate register.",
      grammar: [
        "all conditionals, including mixed (introduction)",
        "the passive across tenses; reporting verbs and reported speech",
        "modal perfects: must / might / should have + past participle",
        "wishes and regrets (wish / if only)",
        "cleft sentences (introduction) and emphasis",
        "reduced and non-defining relative clauses",
        "discourse markers and linking across a text",
      ],
      vocab: [
        "idiomatic collocations and fixed phrases",
        "formal vs informal register",
        "abstract and topic vocabulary (politics, science, culture)",
        "nuanced phrasal verbs",
      ],
      tasks: [
        "build and support an argument",
        "hedge and soften opinions appropriately",
        "present and debate a position",
        "summarise and react to what others say",
      ],
      source: {
        book: "Outcomes Upper-Intermediate Student's Book (National Geographic Learning)",
        units: "Upper-Intermediate Units 1–16",
        author: "Hugh Dellar & Andrew Walkley",
      },
    },
    C1: {
      focus:
        "Outcomes Advanced. Use English flexibly and precisely for social, academic, and professional purposes.",
      grammar: [
        "inversion and fronting for emphasis",
        "cleft sentences (it / what)",
        "mixed and advanced conditionals; unreal uses of tenses",
        "participle clauses and reduced relatives",
        "advanced passive and impersonal report (it is said / believed)",
        "ellipsis and substitution",
        "fine contrasts of aspect and modality",
      ],
      vocab: [
        "precise and lower-frequency lexis",
        "idioms, collocations, register and connotation",
        "academic and professional language",
        "near-synonyms and nuance",
      ],
      tasks: [
        "express nuanced opinions and stance",
        "manage complex discussion and turn-taking",
        "paraphrase precisely and switch register",
        "deliver an extended, well-organised argument",
      ],
      source: {
        book: "Outcomes Advanced Student's Book (National Geographic Learning)",
        units: "Advanced Units 1–16",
        author: "Hugh Dellar & Andrew Walkley",
      },
    },
    C2: {
      focus:
        "Outcomes has no dedicated C2 level (Advanced is the top, ≈ C1). For C2, grounding stays with Murphy Advanced; the Outcomes Advanced points below are the nearest reference.",
      grammar: [
        "advanced inversion and emphasis (nearest: Outcomes Advanced)",
        "cleft and fronting for stylistic effect (nearest: Outcomes Advanced)",
        "ellipsis and substitution (nearest: Outcomes Advanced)",
        "impersonal passive of report (nearest: Outcomes Advanced)",
      ],
      vocab: [
        "literary and low-frequency lexis",
        "subtle connotation of near-synonyms",
        "culturally loaded fixed phrases and idioms",
      ],
      tasks: [
        "summarise complex text without losing nuance",
        "match register precisely to audience and purpose",
        "discuss fine shades of meaning",
      ],
      source: {
        book: "Outcomes Advanced Student's Book (top level; C2 is beyond the series — see Murphy Advanced)",
        units: "Advanced Units 1–16 (no dedicated C2 level)",
        author: "Hugh Dellar & Andrew Walkley",
      },
    },
  },
  globalRules: [
    {
      name: "Communicative focus",
      description:
        "Outcomes leans on functional conversation language and collocations. When using it, favour natural spoken phrases and collocations, not just isolated grammar rules.",
    },
    {
      name: "Ground in Outcomes",
      description:
        "Stay within the topics the relevant Outcomes level covers, and name the unit when you cite it, but never reproduce the books' texts, exercises, or audio.",
    },
  ],
  keywords: [
    "outcomes",
    "dellar",
    "walkley",
    "national geographic learning",
    "collocation",
    "collocations",
    "developing conversations",
    "beginner",
    "elementary",
    "pre-intermediate",
    "intermediate",
    "upper-intermediate",
    "advanced",
  ],
};
