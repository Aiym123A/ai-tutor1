import type { VocabItem } from "@/lib/level-test-flow";

/**
 * VOCABULARY BANK (B4) — multiple-choice (meaning) test.
 *
 * Words span frequency bands (EVP / Oxford 3000 / NGSL). Each item is a
 * meaning-choice question. Options are kept PARALLEL — similar length and all
 * plausible — so the answer can't be guessed by length or format. Words the
 * learner gets wrong are pushed to the learner's vocab bank.
 */
export const vocabBank: VocabItem[] = [
  // A1
  {
    id: "v-a1-borrow",
    word: "borrow",
    cefr: "A1",
    meaningOptions: [
      { id: "a", text: "to take and use, then give back" },
      { id: "b", text: "to buy and keep for ever" },
      { id: "c", text: "to lose and never find" },
      { id: "d", text: "to break into small pieces" },
    ],
    correctMeaningId: "a",
  },
  {
    id: "v-a1-quiet",
    word: "quiet",
    cefr: "A1",
    meaningOptions: [
      { id: "a", text: "making very little noise" },
      { id: "b", text: "moving very quickly" },
      { id: "c", text: "costing a lot of money" },
      { id: "d", text: "feeling very hungry" },
    ],
    correctMeaningId: "a",
  },
  // A2
  {
    id: "v-a2-borrowfix",
    word: "repair",
    cefr: "A2",
    meaningOptions: [
      { id: "a", text: "to fix something that is broken" },
      { id: "b", text: "to throw away something old" },
      { id: "c", text: "to paint something a new colour" },
      { id: "d", text: "to lend something to a friend" },
    ],
    correctMeaningId: "a",
  },
  {
    id: "v-a2-onpurpose",
    word: "on purpose",
    cefr: "A2",
    meaningOptions: [
      { id: "a", text: "done deliberately, not by accident" },
      { id: "b", text: "done quickly and without care" },
      { id: "c", text: "done together with other people" },
      { id: "d", text: "done late, after the right time" },
    ],
    correctMeaningId: "a",
  },
  // B1
  {
    id: "v-b1-approach",
    word: "approach",
    cefr: "B1",
    meaningOptions: [
      { id: "a", text: "to come closer to something" },
      { id: "b", text: "to move away from something" },
      { id: "c", text: "to repeat something again" },
      { id: "d", text: "to forget something completely" },
    ],
    correctMeaningId: "a",
  },
  {
    id: "v-b1-reliable",
    word: "reliable",
    cefr: "B1",
    meaningOptions: [
      { id: "a", text: "able to be trusted or depended on" },
      { id: "b", text: "difficult to read or understand" },
      { id: "c", text: "available only at certain times" },
      { id: "d", text: "expensive but not very useful" },
    ],
    correctMeaningId: "a",
  },
  // B2
  {
    id: "v-b2-ambiguous",
    word: "ambiguous",
    cefr: "B2",
    meaningOptions: [
      { id: "a", text: "open to more than one meaning" },
      { id: "b", text: "stated in a clear, exact way" },
      { id: "c", text: "repeated far too many times" },
      { id: "d", text: "written in a foreign language" },
    ],
    correctMeaningId: "a",
  },
  {
    id: "v-b2-reluctant",
    word: "reluctant",
    cefr: "B2",
    meaningOptions: [
      { id: "a", text: "unwilling and slow to act" },
      { id: "b", text: "eager and quick to start" },
      { id: "c", text: "tired after a long effort" },
      { id: "d", text: "skilled through much practice" },
    ],
    correctMeaningId: "a",
  },
  // C1
  {
    id: "v-c1-scathing",
    word: "scathing",
    cefr: "C1",
    meaningOptions: [
      { id: "a", text: "severely and harshly critical" },
      { id: "b", text: "warm and full of praise" },
      { id: "c", text: "calm and carefully neutral" },
      { id: "d", text: "vague and hard to follow" },
    ],
    correctMeaningId: "a",
  },
  {
    id: "v-c1-impasse",
    word: "impasse",
    cefr: "C1",
    meaningOptions: [
      { id: "a", text: "a deadlock with no way forward" },
      { id: "b", text: "a quick and easy agreement" },
      { id: "c", text: "a long and friendly discussion" },
      { id: "d", text: "a small change to a plan" },
    ],
    correctMeaningId: "a",
  },
  // C2
  {
    id: "v-c2-fatuous",
    word: "fatuous",
    cefr: "C2",
    meaningOptions: [
      { id: "a", text: "silly and lacking any sense" },
      { id: "b", text: "deep and carefully reasoned" },
      { id: "c", text: "honest but rather blunt" },
      { id: "d", text: "rare and highly valued" },
    ],
    correctMeaningId: "a",
  },
  {
    id: "v-c2-disingenuous",
    word: "disingenuous",
    cefr: "C2",
    meaningOptions: [
      { id: "a", text: "insincere while seeming honest" },
      { id: "b", text: "frank and completely open" },
      { id: "c", text: "generous with time and money" },
      { id: "d", text: "careful with small details" },
    ],
    correctMeaningId: "a",
  },
];
