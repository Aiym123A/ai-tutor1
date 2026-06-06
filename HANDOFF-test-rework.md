# Level test rework — hand-off notes

## What changed
- **17-question adaptive test.** `data/level-test.ts` → `TEST_TOTAL_QUESTIONS = 17`.
- **Grammar grounded in Murphy.** Every grammar item carries a `unit` field
  mapped one-to-one to `data/source-material.ts` (Essential → A1–A2,
  English → B1–B2, Advanced → C1–C2). ~42 grammar items across the 6 bands.
- **Listening = comprehension**, not "what you heard": meaning / attitude /
  sarcasm / main point. See `listeningQuestions`.
- **Reading = 3-sentence mini-texts** asking for inference / main idea /
  author attitude (`readingQuestions`, rendered from the `passage` field).
- **Open questions (no options)** to remove guessing: `format: "open"` +
  `acceptedAnswers[]`, graded by normalised text match. Scheduled at 3 slots
  (1 grammar, 1 listening, 1 reading); falls back to MCQ if no open item sits
  near the learner's level.

## How scoring works (`lib/scoring.ts`)
- Continuous ability estimate `theta` (1=A1 … 6=C2), Elo / 1-PL update after
  each answer. Next item is picked closest to `theta` (most informative), with
  a warm-up cap so beginners aren't shown C1 items early.
- Skill plan is fixed by `SCHEDULE` (grammar ×9 spine, listening ×3, reading
  ×3, vocab ×2); difficulty inside each slot is adaptive.
- **Final level** = `determineLevel(answers)` — highest band the learner held
  (≥2 correct at-or-above it and ≥50% there). This avoids the half-band upward
  bias you get from rounding theta. Verified by Monte-Carlo: deterministic
  A1→A1, A2→A2, B1→B1, B2→B2, C1→C1, perfect→C2.
- **Confidence** (high/medium/low) is derived from accumulated Fisher
  information and shown as a badge on the result screen.

## Speaking — left for you
Speaking is intentionally untouched. After the test, the flow still goes to the
existing `"writing"` stage (`components/LevelTest.tsx`, finish branch) and
`skills.speak` stays `null` (`bucketScores` in `lib/scoring.ts`). The voice
infra already exists (`components/VoiceRoom.tsx`, `agent/agent.py`). To wire
speaking in: replace the post-test stage and populate `skills.speak`.

## Verify
    ./node_modules/.bin/tsc --noEmit      # clean
    ./node_modules/.bin/eslint .          # clean for touched files
