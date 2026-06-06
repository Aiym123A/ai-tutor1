import type { ListeningItem } from "@/lib/level-test-flow";

/**
 * LISTENING BANK (B6) — explanation format.
 *
 * `script` is spoken via TTS (Person A's voice layer) and NEVER shown. After
 * listening, the learner EXPLAINS the clip in their own words (no answer
 * options). `keyPoints` are the reference ideas the AI checks the explanation
 * against — they are graded material, never shown to the learner.
 */
export const listeningBank: ListeningItem[] = [
  {
    id: "l-a1-shop",
    cefr: "A1",
    context: "A short announcement",
    script:
      "The shop is closed on Sundays. We open again on Monday at nine o'clock in the morning.",
    keyPoints: [
      "the shop is closed on Sundays",
      "it opens again on Monday",
      "opening time is 9 a.m.",
    ],
  },
  {
    id: "l-a2-plans",
    cefr: "A2",
    context: "A friend talking about the weekend",
    script:
      "On Saturday I'm going to visit my grandmother. Then on Sunday my friends and I are going to play football in the park if the weather is good.",
    keyPoints: [
      "Saturday: visiting grandmother",
      "Sunday: playing football with friends",
      "football depends on good weather",
    ],
  },
  {
    id: "l-a2-voicemail",
    cefr: "A2",
    context: "A voicemail message",
    script:
      "Hi, it's Tom. I'm going to be about twenty minutes late because the bus didn't come. Please start the meeting without me and I'll join as soon as I can.",
    keyPoints: [
      "Tom will be about 20 minutes late",
      "the reason is the bus didn't come",
      "he asks them to start the meeting without him",
    ],
  },
  {
    id: "l-b1-cafe",
    cefr: "B1",
    context: "Someone describing a change",
    script:
      "The café used to be really quiet in the mornings, but since the new office opened next door, it's packed by eight o'clock. The owner has even had to hire two more people to keep up.",
    keyPoints: [
      "the café used to be quiet in the mornings",
      "a new office opened next door",
      "now it's very busy / crowded early",
      "the owner hired two more staff",
    ],
  },
  {
    id: "l-b1-complaint",
    cefr: "B1",
    context: "A review of a restaurant",
    script:
      "The food itself was fine, I suppose, but we waited almost an hour for a starter, and when it finally arrived the soup was cold. I don't think we'll be going back.",
    keyPoints: [
      "the food was okay / fine",
      "the service was very slow (about an hour wait)",
      "the soup arrived cold",
      "the speaker won't return / is dissatisfied",
    ],
  },
  {
    id: "l-b2-plan",
    cefr: "B2",
    context: "A colleague in a meeting",
    script:
      "Look, I'm not saying the plan is a bad idea — in principle it's excellent. My only concern is that, realistically, we simply can't afford it this quarter without cutting something else.",
    keyPoints: [
      "the speaker thinks the plan is good in principle",
      "the objection is about cost / budget, not quality",
      "they can't afford it this quarter",
      "doing it would mean cutting something else",
    ],
  },
  {
    id: "l-c1-presentation",
    cefr: "C1",
    context: "Feedback after a presentation",
    script:
      "Frankly, the presentation would have been perfectly fine if anyone had bothered to check the figures beforehand. The design was polished, the delivery was confident — and completely undermined by numbers that simply didn't add up.",
    keyPoints: [
      "the design and delivery were good",
      "the problem was the figures / numbers were wrong",
      "nobody checked the figures beforehand",
      "the errors undermined the whole presentation",
      "the speaker's tone is critical / frustrated",
    ],
  },
  {
    id: "l-c1-policy",
    cefr: "C1",
    context: "A news comment",
    script:
      "The new policy was launched with a great deal of fanfare six months ago. Yet here we are, half a year on, and not a single department has actually implemented it — though officials, of course, continue to insist the rollout is firmly on track.",
    keyPoints: [
      "the policy was launched with fanfare six months ago",
      "no department has actually implemented it",
      "officials still claim the rollout is on track",
      "implied gap between official claims and reality",
      "the speaker's tone is sceptical / ironic",
    ],
  },
];
