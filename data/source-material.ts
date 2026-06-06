import type { SourceMaterial } from "@/types";

/**
 * The tutor is grounded in ONE textbook series: Raymond Murphy's
 * "...Grammar in Use" (Cambridge University Press). Each CEFR band points to
 * the appropriate book in the series and the specific units the tutor is
 * allowed to teach from:
 *   - Essential Grammar in Use (red)         — elementary, A1–A2
 *   - English Grammar in Use (blue)          — intermediate, B1–B2
 *   - Advanced Grammar in Use (green)        — advanced, C1–C2
 * The byLevel slice is paraphrased coverage of those units — it's the
 * tutor's source of truth.
 */
export const sourceMaterial: SourceMaterial = {
  id: "murphy-grammar-in-use-series",
  title: "Murphy — Grammar in Use (series)",
  sourceTitle:
    "Raymond Murphy — Essential / English / Advanced Grammar in Use (Cambridge University Press)",
  topicSummary:
    "An English-learning curriculum grounded in Raymond Murphy's three Grammar in Use books. Coverage scales with CEFR: Essential (red) for A1–A2, English (blue) for B1–B2, Advanced (green) for C1–C2. The tutor only teaches from the units listed below — it never invents rules outside this scope.",
  byLevel: {
    A1: {
      focus:
        "Survive in basic situations — greetings, names, numbers, family, food, simple questions.",
      grammar: [
        "to be (am / is / are) — Murphy Essential Units 1–2",
        "Present Simple — daily routines — Units 5–7",
        "articles a / an / the — Units 67–68",
        "there is / there are — Unit 36",
        "personal and possessive pronouns — Units 60–62",
        "plurals and basic prepositions of place — Units 65, 102",
      ],
      vocab: [
        "family, jobs, days, months",
        "food and drink",
        "common verbs: have, go, like, want",
        "numbers 1-100",
        "everyday objects",
      ],
      tasks: [
        "introduce yourself in 4-5 sentences",
        "describe your room with 'there is / there are'",
        "ask 3 simple questions about a person",
      ],
      source: {
        book: "Essential Grammar in Use (red)",
        units: "Units 1–8 (be, present simple), 36 (there is/are), 60–68 (pronouns, articles)",
        author: "Raymond Murphy",
      },
    },
    A2: {
      focus:
        "Handle predictable daily situations — travel, shopping, simple past stories.",
      grammar: [
        "Past Simple (regular + common irregulars) — Murphy Essential Units 11–14",
        "Present Continuous for now — Units 3–4",
        "comparatives and superlatives — Units 89–93",
        "going to (future plans) — Units 25–27",
        "modal verbs can / must / should — Units 31–34",
        "countable vs uncountable — Units 64–66",
      ],
      vocab: [
        "travel, transport, directions",
        "shopping, money, prices",
        "weather, clothes",
        "common phrasal verbs (get up, look for, turn on)",
      ],
      tasks: [
        "tell a 6-sentence story about last weekend",
        "compare two cities or two foods",
        "role-play buying something in a shop",
      ],
      source: {
        book: "Essential Grammar in Use (red)",
        units: "Units 11–14 (past simple), 25–27 (going to), 31–34 (modals), 89–93 (comparatives)",
        author: "Raymond Murphy",
      },
    },
    B1: {
      focus:
        "Talk about familiar topics, opinions, plans, and experiences with reasonable detail.",
      grammar: [
        "Present Perfect (experience, recent past, since/for) — Murphy English Units 7–14",
        "Past Continuous vs Past Simple — Units 6, 13",
        "first conditional — Units 25, 38",
        "must / have to / don't have to — Units 31–33",
        "reported speech with say/tell (basic) — Units 47–48",
        "relative clauses with who/which/that — Units 92–95",
      ],
      vocab: [
        "work and study",
        "health and lifestyle",
        "expressing opinions and feelings",
        "common collocations (make a decision, do homework)",
      ],
      tasks: [
        "write a 100-word email asking for information",
        "describe a recent trip using mixed past tenses",
        "agree/disagree with an opinion and give 2 reasons",
      ],
      source: {
        book: "English Grammar in Use (blue)",
        units: "Units 7–14 (present perfect vs past simple), 25 (first conditional), 31–33 (modals), 47–48 (reported speech), 92–95 (relative clauses)",
        author: "Raymond Murphy",
      },
    },
    B2: {
      focus:
        "Express ideas in detail; handle most everyday and work situations with fluency.",
      grammar: [
        "all conditionals (zero, first, second, third) — Murphy English Units 38–40",
        "passive voice across tenses — Units 42–46",
        "reported speech (back-shift, reporting verbs) — Units 47–50",
        "modal verbs of speculation (must be, might have) — Units 28–30",
        "discourse markers (however, although, on the other hand) — Units 113, 115",
        "gerunds and infinitives — Units 53–66",
      ],
      vocab: [
        "abstract topics: technology, society, environment",
        "advanced phrasal verbs (come up with, put off)",
        "collocations for opinions (strongly agree, slightly disagree)",
      ],
      tasks: [
        "write a 200-word for/against essay",
        "summarise an article in your own words",
        "explain a complex idea (your job, a hobby) using analogies",
      ],
      source: {
        book: "English Grammar in Use (blue)",
        units: "Units 28–30 (modals of speculation), 38–40 (conditionals), 42–46 (passive), 47–50 (reported speech), 53–66 (verb + -ing / to)",
        author: "Raymond Murphy",
      },
    },
    C1: {
      focus:
        "Use English flexibly and effectively for social, academic, and professional purposes.",
      grammar: [
        "inversion (not only, hardly had, never have I) — Murphy Advanced Units 99–100",
        "mixed conditionals — Advanced Units 83–84",
        "cleft sentences (it was X who, what I need is) — Advanced Units 97–98",
        "subjunctive after suggest/recommend/insist — Advanced Units 80–81",
        "advanced relative clauses (whose, of which) — Advanced Units 71–72",
      ],
      vocab: [
        "register switching (formal vs informal)",
        "advanced idioms and collocations",
        "academic / business language",
        "nuance verbs (allege, postulate, contend)",
      ],
      tasks: [
        "deliver a 3-minute argument on a current topic",
        "rewrite an informal email in a formal register",
        "paraphrase a complex sentence three different ways",
      ],
      source: {
        book: "Advanced Grammar in Use (green)",
        units: "Units 71–72 (relative clauses), 80–81 (subjunctive), 83–84 (mixed conditionals), 97–100 (cleft + inversion)",
        author: "Raymond Murphy + Martin Hewings (Advanced co-author)",
      },
    },
    C2: {
      focus:
        "Near-native precision and idiomatic ease — stylistic refinement and subtle connotation.",
      grammar: [
        "advanced inversion patterns — Murphy Advanced Units 99–100",
        "stylistic word order for emphasis — Advanced Unit 98",
        "ellipsis and substitution — Advanced Units 53–54",
        "passive of report (it is alleged, he is said to) — Advanced Units 27–28",
      ],
      vocab: [
        "low-frequency lexis and literary register",
        "subtle synonyms (fatuous vs vacuous, oblique vs evasive)",
        "fixed phrases and idioms with cultural reference",
      ],
      tasks: [
        "summarise a complex podcast in 4 sentences without losing nuance",
        "match register to audience (academic, journalistic, conversational)",
        "discuss connotation differences between near-synonyms",
      ],
      source: {
        book: "Advanced Grammar in Use (green)",
        units: "Units 27–28 (passive of report), 53–54 (ellipsis), 98 (emphasis / word order), 99–100 (inversion)",
        author: "Martin Hewings",
      },
    },
  },
  globalRules: [
    {
      name: "Explain → Example → Check",
      description:
        "Every tutor turn explains a point, gives a concrete example, then asks one focused check question.",
    },
    {
      name: "Match the level",
      description:
        "Vocabulary and sentence length must match the learner's CEFR level. Don't drop B2 idioms on an A2 learner.",
    },
    {
      name: "Use interests for examples",
      description:
        "Whenever possible, the example sentence should come from the learner's stated interests (tech, travel, food, etc.).",
    },
    {
      name: "Ground in Murphy",
      description:
        "Stay within the Murphy units listed for the learner's level. If a topic isn't in those units, say so honestly — don't invent rules.",
    },
  ],
  keywords: [
    "english",
    "grammar",
    "vocabulary",
    "vocab",
    "tense",
    "tenses",
    "word",
    "words",
    "pronunciation",
    "speak",
    "speaking",
    "listen",
    "listening",
    "read",
    "reading",
    "write",
    "writing",
    "verb",
    "noun",
    "adjective",
    "adverb",
    "phrasal",
    "idiom",
    "conditional",
    "passive",
    "active",
    "preposition",
    "article",
    "the",
    "a",
    "an",
    "modal",
    "must",
    "should",
    "can",
    "would",
    "could",
    "will",
    "going to",
    "have",
    "had",
    "did",
    "do",
    "does",
    "be",
    "is",
    "are",
    "was",
    "were",
    "present",
    "past",
    "future",
    "perfect",
    "continuous",
    "simple",
    "comparative",
    "superlative",
    "collocation",
    "register",
    "formal",
    "informal",
    "cefr",
    "a1",
    "a2",
    "b1",
    "b2",
    "c1",
    "c2",
    "english test",
    "level",
    "learn",
    "lesson",
    "exercise",
    "task",
    "translation",
    "translate",
    "meaning",
    "definition",
    "murphy",
    "unit",
  ],
};
