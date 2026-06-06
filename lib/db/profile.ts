import { getSql } from "@/lib/db/sql";

export interface ServerSkills {
  grammar: number | null;
  vocab: number | null;
  reading: number | null;
  listening: number | null;
  speak: number | null;
}

export interface ServerWriting {
  grammar: number;
  vocab: number;
  coherence: number;
  focus: string[];
  strengths: string[];
}

export interface ServerProfile {
  deviceId: string;
  level: string | null;
  lang: string | null;
  style: string | null;
  goal: string | null;
  tutor: string | null;
  interests: string[];
  minutesPerDay: number | null;
  skills: ServerSkills | null;
  writing: ServerWriting | null;
  mistakes: string[];
  topics: string[];
  vocab: string[];
}

export interface ProfileUpsert {
  level?: string | null;
  lang?: string | null;
  style?: string | null;
  goal?: string | null;
  tutor?: string | null;
  interests?: string[];
  minutesPerDay?: number | null;
  skills?: ServerSkills | null;
  writing?: ServerWriting | null;
}

const DEVICE_ID_RE = /^[A-Za-z0-9_-]{6,64}$/;

export function isValidDeviceId(id: unknown): id is string {
  return typeof id === "string" && DEVICE_ID_RE.test(id);
}

function trimText(s: unknown, max = 240): string | null {
  if (typeof s !== "string") return null;
  const t = s.trim().replace(/\s+/g, " ");
  if (!t) return null;
  return t.length > max ? t.slice(0, max - 1) + "…" : t;
}

async function ensureLearner(deviceId: string): Promise<void> {
  const sql = getSql();
  if (!sql) return;
  await sql`
    insert into learner (device_id)
    values (${deviceId})
    on conflict (device_id) do update
      set last_seen_at = now()
  `;
}

export async function upsertProfile(
  deviceId: string,
  patch: ProfileUpsert,
): Promise<void> {
  const sql = getSql();
  if (!sql) return;
  await ensureLearner(deviceId);
  await sql`
    update learner set
      level           = coalesce(${patch.level ?? null}, level),
      lang            = coalesce(${patch.lang ?? null}, lang),
      style           = coalesce(${patch.style ?? null}, style),
      goal            = coalesce(${patch.goal ?? null}, goal),
      tutor           = coalesce(${patch.tutor ?? null}, tutor),
      interests       = case
                          when ${patch.interests !== undefined}
                          then ${JSON.stringify(patch.interests ?? [])}::jsonb
                          else interests
                        end,
      minutes_per_day = case
                          when ${patch.minutesPerDay !== undefined}
                          then ${patch.minutesPerDay ?? null}
                          else minutes_per_day
                        end,
      skills          = case
                          when ${patch.skills !== undefined}
                          then ${patch.skills ? JSON.stringify(patch.skills) : null}::jsonb
                          else skills
                        end,
      writing         = case
                          when ${patch.writing !== undefined}
                          then ${patch.writing ? JSON.stringify(patch.writing) : null}::jsonb
                          else writing
                        end,
      updated_at      = now(),
      last_seen_at    = now()
    where device_id = ${deviceId}
  `;
}

export async function appendMistakes(
  deviceId: string,
  raw: string[],
): Promise<void> {
  const sql = getSql();
  if (!sql) return;
  const clean = raw.map((x) => trimText(x)).filter((x): x is string => !!x);
  if (clean.length === 0) return;
  await ensureLearner(deviceId);
  await sql`
    insert into mistake_log (device_id, mistake)
    select ${deviceId}, m
    from unnest(${clean}::text[]) as t(m)
  `;
}

export async function appendTopics(
  deviceId: string,
  raw: string[],
): Promise<void> {
  const sql = getSql();
  if (!sql) return;
  const clean = raw.map((x) => trimText(x, 120)).filter((x): x is string => !!x);
  if (clean.length === 0) return;
  await ensureLearner(deviceId);
  // Topics dedupe loosely: skip a topic if the learner already has the same
  // text in the last 50 entries, to keep "discussed topics" feed coherent.
  await sql`
    insert into topic_log (device_id, topic)
    select ${deviceId}, t.topic
    from unnest(${clean}::text[]) as t(topic)
    where not exists (
      select 1 from (
        select topic from topic_log
        where device_id = ${deviceId}
        order by created_at desc
        limit 50
      ) recent
      where recent.topic = t.topic
    )
  `;
}

export async function appendVocab(
  deviceId: string,
  words: { word: string; hint?: string | null }[],
): Promise<void> {
  const sql = getSql();
  if (!sql) return;
  const clean = words
    .map((w) => {
      const word = trimText(w.word, 80);
      const hint = trimText(w.hint ?? null, 160);
      if (!word) return null;
      return { word, hint, key: word.toLowerCase() };
    })
    .filter((x): x is { word: string; hint: string | null; key: string } => !!x);
  if (clean.length === 0) return;
  await ensureLearner(deviceId);
  for (const w of clean) {
    await sql`
      insert into vocab_bank (device_id, word, word_key, hint)
      values (${deviceId}, ${w.word}, ${w.key}, ${w.hint})
      on conflict (device_id, word_key) do nothing
    `;
  }
}

export async function loadProfile(
  deviceId: string,
): Promise<ServerProfile | null> {
  const sql = getSql();
  if (!sql) return null;
  const baseRows = (await sql`
    select level, lang, style, goal, tutor, interests, minutes_per_day,
           skills, writing
    from learner
    where device_id = ${deviceId}
  `) as Array<{
    level: string | null;
    lang: string | null;
    style: string | null;
    goal: string | null;
    tutor: string | null;
    interests: unknown;
    minutes_per_day: number | null;
    skills: unknown;
    writing: unknown;
  }>;

  if (baseRows.length === 0) return null;
  const base = baseRows[0];

  const [mistakesRows, topicsRows, vocabRows] = await Promise.all([
    sql`
      select mistake from mistake_log
      where device_id = ${deviceId}
      order by created_at desc
      limit 12
    `,
    sql`
      select topic from topic_log
      where device_id = ${deviceId}
      order by created_at desc
      limit 12
    `,
    sql`
      select word from vocab_bank
      where device_id = ${deviceId}
      order by added_at desc
      limit 30
    `,
  ]);

  return {
    deviceId,
    level: base.level,
    lang: base.lang,
    style: base.style,
    goal: base.goal,
    tutor: base.tutor,
    interests: Array.isArray(base.interests) ? (base.interests as string[]) : [],
    minutesPerDay: base.minutes_per_day,
    skills: (base.skills as ServerSkills | null) ?? null,
    writing: (base.writing as ServerWriting | null) ?? null,
    mistakes: (mistakesRows as Array<{ mistake: string }>).map(
      (r) => r.mistake,
    ),
    topics: (topicsRows as Array<{ topic: string }>).map((r) => r.topic),
    vocab: (vocabRows as Array<{ word: string }>).map((r) => r.word),
  };
}
