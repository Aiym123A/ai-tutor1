import type { SourceMaterial } from "@/types";

/**
 * SECOND grounding source, used ALONGSIDE Murphy (see data/source-material.ts).
 *
 * Grounded in Oxford University Press's "English File" course
 * (Latham-Koenig, Oxenden & Lambert). Each CEFR band maps to the matching
 * English File level and the grammar/vocabulary that level's Files cover:
 *   - Beginner            → A1 (entry)
 *   - Elementary          → A1–A2
 *   - Pre-Intermediate    → A2–B1
 *   - Intermediate        → B1
 *   - Intermediate Plus / Upper-Intermediate → B1+–B2
 *   - Advanced            → C1
 * English File has no dedicated C2 level (Advanced is the top, ≈ C1), so C2
 * grounding falls back to Murphy Advanced — noted in the C2 entry below.
 *
 * As with the Murphy file, `byLevel` is PARAPHRASED coverage of the syllabus
 * published on the English File Student's Site — it is not a copy of the book's
 * exercises or audio. It tells the tutor which topics English File treats at
 * each level, in its own File order, so explanations can be cross-referenced
 * with the course many learners already use.
 */
export const englishFileMaterial: SourceMaterial = {
  id: "english-file-oup-series",
  title: "English File (Oxford University Press)",
  sourceTitle:
    "Christina Latham-Koenig, Clive Oxenden & Jerry Lambert — English File (Oxford University Press)",
  topicSummary:
    "A second curriculum used alongside Murphy: Oxford's English File course. Coverage scales with CEFR — Beginner/Elementary for A1–A2, Pre-Intermediate/Intermediate for B1, Intermediate Plus/Upper-Intermediate for B2, Advanced for C1. Topics are paraphrased from the English File Student's Site syllabus; the tutor cross-references English File Files but never reproduces its exercises or audio.",
  byLevel: {
    A1: {
      focus:
        "English File Beginner → start of Elementary. Survive the basics: names, numbers, everyday objects, simple statements and questions.",
      grammar: [
        "verb be (+ / − / ?) and subject pronouns — English File Elementary File 1",
        "possessive adjectives (my, your, his…) — Elementary File 1",
        "a / an, plurals, this / that / these / those — Beginner / Elementary File 2",
        "possessive 's — Elementary File 4",
        "present simple (I / you / we / they, then he / she / it) — Elementary Files 3–4",
        "adverbs of frequency + telling the time — Elementary File 4",
        "there is / there are — Beginner / Elementary",
      ],
      vocab: [
        "numbers, days, months, countries and nationalities",
        "jobs, family, food and drink",
        "everyday objects and common verbs (have, go, like, want)",
        "common adjectives and feelings",
      ],
      tasks: [
        "introduce yourself in 4–5 sentences",
        "describe your daily routine with the present simple",
        "ask and answer simple personal questions",
      ],
      source: {
        book: "English File Beginner / Elementary (Student's Site, 3rd ed.)",
        units: "Beginner Files 1–6; Elementary Files 1–4",
        author: "Latham-Koenig, Oxenden & Lambert (Oxford University Press)",
      },
    },
    A2: {
      focus:
        "English File Elementary → start of Pre-Intermediate. Handle predictable daily situations: routines, past stories, plans.",
      grammar: [
        "present continuous (now) vs present simple — Elementary Files 5–6",
        "past simple of be and regular / irregular verbs — Elementary Files 7–8",
        "there is / there are, some / any (countable & uncountable) — Elementary File 6",
        "comparatives and superlatives — Elementary Files 9–10",
        "be going to (plans & predictions) — Elementary File 10",
        "present perfect with ever / never (introduction) — Elementary File 11",
        "adverbs of manner — Elementary File 12",
      ],
      vocab: [
        "daily routine, free time, transport and travel",
        "shopping, money, clothes",
        "food, places in a town",
        "common phrasal verbs (get up, look for, turn on)",
      ],
      tasks: [
        "tell a 6-sentence story about last weekend",
        "compare two cities or two foods",
        "talk about your plans for next week with be going to",
      ],
      source: {
        book: "English File Elementary / Pre-Intermediate (Student's Site, 3rd ed.)",
        units: "Elementary Files 5–12; Pre-Intermediate Files 1–3",
        author: "Latham-Koenig, Oxenden & Lambert (Oxford University Press)",
      },
    },
    B1: {
      focus:
        "English File Pre-Intermediate → Intermediate. Talk about familiar topics, experiences, and plans with reasonable detail.",
      grammar: [
        "present perfect + for / since vs past simple — Pre-Int / Intermediate",
        "past simple vs past continuous (narrative) — Pre-Intermediate",
        "present perfect with just / yet / already; present perfect continuous — Intermediate",
        "future forms: will, be going to, present continuous — Pre-Int / Intermediate",
        "first and second conditionals — Intermediate",
        "have to / must / should (obligation & advice) — Pre-Int / Intermediate",
        "modals of deduction: might, can't, must — Intermediate",
        "relative clauses with who / which / that — Intermediate",
      ],
      vocab: [
        "work and study, money, holidays",
        "health and the body, feelings",
        "-ed / -ing adjectives, common collocations",
        "phrasal verbs (find out, give up, look after)",
      ],
      tasks: [
        "describe a recent trip using mixed past tenses",
        "write a 100-word email asking for information",
        "agree / disagree with an opinion and give two reasons",
      ],
      source: {
        book: "English File Pre-Intermediate / Intermediate (Student's Site, 3rd ed.)",
        units: "Pre-Intermediate Files 1–12; Intermediate Files 1–10",
        author: "Latham-Koenig, Oxenden & Lambert (Oxford University Press)",
      },
    },
    B2: {
      focus:
        "English File Intermediate Plus → Upper-Intermediate. Express ideas in detail and handle most work and social situations.",
      grammar: [
        "narrative tenses incl. past perfect — Upper-Intermediate",
        "all conditionals (zero / first / second / third) + future time clauses — Upper-Int",
        "the passive across tenses (incl. it is said / believed) — Upper-Intermediate",
        "reported speech: back-shift and reporting verbs — Upper-Intermediate",
        "gerunds and infinitives (verb patterns) — Intermediate Plus / Upper-Int",
        "used to / be used to / get used to — Upper-Intermediate",
        "modals of speculation past & present (must have, might have) — Upper-Int",
        "defining vs non-defining relative clauses — Upper-Intermediate",
      ],
      vocab: [
        "abstract topics: technology, society, the environment",
        "advanced phrasal verbs (come up with, put off, get away with)",
        "discourse markers (however, although, on the other hand)",
        "collocations for opinions (strongly agree, slightly disagree)",
      ],
      tasks: [
        "write a 200-word for / against essay",
        "summarise an article in your own words",
        "explain a complex idea using analogies",
      ],
      source: {
        book: "English File Intermediate Plus / Upper-Intermediate (Student's Site, 3rd ed.)",
        units: "Intermediate Plus Files 1–10; Upper-Intermediate Files 1–10",
        author: "Latham-Koenig, Oxenden & Lambert (Oxford University Press)",
      },
    },
    C1: {
      focus:
        "English File Advanced. Use English flexibly and effectively for social, academic, and professional purposes.",
      grammar: [
        "discourse markers and linkers (formal & informal) — Advanced",
        "the passive incl. impersonal report (it is alleged, he is said to) — Advanced",
        "conditionals incl. mixed; inversion (had I known…) — Advanced",
        "unreal uses of past tenses (wish, if only, it's time) — Advanced",
        "verb + object + infinitive / gerund; reduced relative clauses — Advanced",
        "cleft sentences (it was X who…, what I need is…) — Advanced",
        "inversion after negative adverbials (not only, hardly, never) — Advanced",
        "ellipsis and substitution — Advanced",
      ],
      vocab: [
        "register switching (formal vs informal)",
        "advanced idioms and collocations",
        "academic and business language",
        "nuance verbs and near-synonyms",
      ],
      tasks: [
        "deliver a 3-minute argument on a current topic",
        "rewrite an informal email in a formal register",
        "paraphrase a complex sentence three different ways",
      ],
      source: {
        book: "English File Advanced (Student's Site, 3rd ed.)",
        units: "Advanced Files 1–10",
        author: "Latham-Koenig, Oxenden & Lambert (Oxford University Press)",
      },
    },
    C2: {
      focus:
        "English File has no dedicated C2 level (Advanced is the top, ≈ C1). For C2, grounding stays with Murphy Advanced; the English File Advanced points below are the nearest reference.",
      grammar: [
        "advanced inversion patterns (nearest: English File Advanced)",
        "stylistic word order for emphasis (nearest: English File Advanced)",
        "ellipsis and substitution (nearest: English File Advanced)",
        "impersonal passive of report (nearest: English File Advanced)",
      ],
      vocab: [
        "low-frequency and literary lexis",
        "subtle synonym connotation",
        "fixed phrases and idioms with cultural reference",
      ],
      tasks: [
        "summarise a complex text in four sentences without losing nuance",
        "match register precisely to audience",
        "discuss connotation differences between near-synonyms",
      ],
      source: {
        book: "English File Advanced (top level; C2 is beyond English File — see Murphy Advanced)",
        units: "Advanced Files 1–10 (no dedicated C2 level)",
        author: "Latham-Koenig, Oxenden & Lambert (Oxford University Press)",
      },
    },
  },
  globalRules: [
    {
      name: "Two sources, one curriculum",
      description:
        "English File is used alongside Murphy. When both cover a topic, prefer the explanation that fits the learner's level and name the source (Murphy unit or English File File).",
    },
    {
      name: "Ground in English File",
      description:
        "Stay within the topics English File treats at the learner's level. Reference the File, but never reproduce English File exercises or audio verbatim.",
    },
  ],
  keywords: [
    "english file",
    "oxford",
    "latham-koenig",
    "oxenden",
    "lambert",
    "file",
    "beginner",
    "elementary",
    "pre-intermediate",
    "intermediate",
    "intermediate plus",
    "upper-intermediate",
    "advanced",
  ],
};
