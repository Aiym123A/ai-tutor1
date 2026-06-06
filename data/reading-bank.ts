import type { ReadingPassage } from "@/lib/level-test-flow";

/**
 * READING BANK (B5).
 *
 * 3–4 sentence mini-texts. Questions test interpretation (inference / main idea
 * / author attitude / purpose), NOT word-spotting. Distractors: the correct
 * answer is a reworded inference; wrong answers are "too literal", "too
 * general", or "plausible but not stated".
 */
export const readingBank: ReadingPassage[] = [
  {
    id: "r-a1-shop",
    cefr: "A1",
    passage: "Tom is hungry. There is no food at home. He is going to the shop.",
    question: "Why is Tom going to the shop?",
    questionType: "inference",
    options: [
      { id: "a", text: "To buy food." },
      { id: "b", text: "To meet a friend." },
      { id: "c", text: "To go to work." },
      { id: "d", text: "To sleep." },
    ],
    correctOptionId: "a",
  },
  {
    id: "r-a2-maria",
    cefr: "A2",
    passage:
      "Maria moved to a new city last month. She still doesn't know many people there. But she has already joined a running club.",
    question: "What does the writer mean?",
    questionType: "inference",
    options: [
      { id: "a", text: "Maria has lived there for years." },
      { id: "b", text: "Maria is trying to meet new people." },
      { id: "c", text: "Maria wants to move away again." },
      { id: "d", text: "Maria doesn't like sport." },
    ],
    correctOptionId: "b",
  },
  {
    id: "r-b1-cafe",
    cefr: "B1",
    passage:
      "The café used to be quiet in the mornings. Since the new office opened next door, it's been packed by eight o'clock. The owner has had to hire two more staff.",
    question: "What is the writer's main point?",
    questionType: "main_idea",
    options: [
      { id: "a", text: "The café has become much busier." },
      { id: "b", text: "The café is going to close." },
      { id: "c", text: "The coffee quality has dropped." },
      { id: "d", text: "The owner wants to move the café." },
    ],
    correctOptionId: "a",
  },
  {
    id: "r-b1-tom",
    cefr: "B1",
    passage:
      "Tom checked the weather three times before the trip. He packed an umbrella, a raincoat, and spare socks. He even booked a hotel with indoor parking.",
    question: "What can we infer about Tom?",
    questionType: "inference",
    options: [
      { id: "a", text: "Tom is careless." },
      { id: "b", text: "Tom expects bad weather and likes to be prepared." },
      { id: "c", text: "Tom is travelling somewhere hot." },
      { id: "d", text: "Tom dislikes travelling." },
    ],
    correctOptionId: "b",
  },
  {
    id: "r-b2-report",
    cefr: "B2",
    passage:
      "The report promises 'revolutionary' results. Yet it cites no data, names no researchers, and was published by the company selling the product. Readers may wish to keep their expectations modest.",
    question: "What is the author's attitude?",
    questionType: "author_attitude",
    options: [
      { id: "a", text: "Enthusiastic and convinced" },
      { id: "b", text: "Skeptical of the report's claims" },
      { id: "c", text: "Neutral and uninterested" },
      { id: "d", text: "Confused by the topic" },
    ],
    correctOptionId: "b",
  },
  {
    id: "r-b2-job",
    cefr: "B2",
    passage:
      "Despite his lack of experience, he was offered the role on the strength of his portfolio. The interviewers were impressed less by what he had done than by what he clearly could do.",
    question: "What is the main idea?",
    questionType: "main_idea",
    options: [
      { id: "a", text: "He got the role for his potential, not his track record." },
      { id: "b", text: "He was rejected for lacking experience." },
      { id: "c", text: "His portfolio was weak." },
      { id: "d", text: "He had years of experience." },
    ],
    correctOptionId: "a",
  },
  {
    id: "r-c1-minister",
    cefr: "C1",
    passage:
      "The minister welcomed the committee's findings warmly. She thanked them for their 'thorough and independent' work. The government, she added, would 'study the recommendations carefully in due course'.",
    question: "What is implied, though not stated directly?",
    questionType: "inference",
    options: [
      { id: "a", text: "The government will act immediately." },
      { id: "b", text: "The minister may be politely avoiding any firm commitment." },
      { id: "c", text: "The committee's work was poor." },
      { id: "d", text: "The minister wrote the report herself." },
    ],
    correctOptionId: "b",
  },
  {
    id: "r-c1-policy",
    cefr: "C1",
    passage:
      "The new policy was announced with great fanfare. Six months on, not a single department has implemented it. Officials insist the rollout is 'on track'.",
    question: "What is implied?",
    questionType: "inference",
    options: [
      { id: "a", text: "The policy is working well." },
      { id: "b", text: "There is a gap between official claims and reality." },
      { id: "c", text: "The policy has been cancelled." },
      { id: "d", text: "Departments are eager to adopt it." },
    ],
    correctOptionId: "b",
  },
];
