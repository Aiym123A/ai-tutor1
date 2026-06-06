# JTS AI Tutor

Прототип AI-репетитора английского для тестового задания **just to study · AI Developer**.

🌐 **Демо:** https://jts-ai-tutor.vercel.app
📦 **Стек:** Next.js 16 · TypeScript · Tailwind · Google Gemini · LiveKit
⏱ **Срок:** 2 дня, как в ТЗ

---

## Что это

Пользователь приходит «с нуля» и проходит через 6 этапов:

| Шаг | Что происходит |
| --- | --- |
| **1. Welcome** | Лендинг с описанием и кнопкой «Take the CEFR test». |
| **2. CEFR-тест** | 12 адаптивных вопросов: grammar / vocab / reading / listening. Сложность ±1 после каждого ответа. |
| **3. Writing-чекпоинт** | Пишет открытый ответ под свой уровень. **Gemini оценивает через structured JSON** — баллы по 3 критериям, конкретные ошибки, рекалибровка уровня ±1. |
| **4. Результат** | CEFR-уровень (A1–C2) **+ Tier-программа (Beginner / Intermediate / Advanced)** + образец письма. |
| **5. Персонализация** | Цель, интересы, минут/день, стиль тьютора. |
| **6. Тьютор** | Чат + голос. Учит по Murphy *Grammar in Use*. Помнит контекст. Формула ответа: объясняет → пример → встречный вопрос. |

UI на **русском и английском** (переключатель в шапке).

---

## Соответствие ТЗ — чек-лист

### Core (обязательное)

| Пункт ТЗ | Где в коде |
| --- | --- |
| 3–5 вопросов на уровень (адаптивный — плюс) | 12 вопросов с шагом ±1 — [`lib/scoring.ts`](lib/scoring.ts) |
| Понятный вердикт: новичок / средний / продвинутый | Tier-маппинг A1–A2 / B1–B2 / C1–C2 — [`lib/tier.ts`](lib/tier.ts) |
| Уровень реально влияет на дальнейший контент | `level` инжектится в system-prompt тьютора + в writing-prompt — [`lib/prompts.ts`](lib/prompts.ts) |
| AI-тьютор: объясняет, пример, проверяет понимание | Жёсткий шаблон «Explain → Example → Follow-up» в промпте |
| Ответы опираются на материал, не на «общие знания» | Юниты Murphy вшиты в system-prompt — [`data/source-material.ts`](data/source-material.ts) |
| Если вопрос не по теме — мягко возвращает | Два слоя: серверная эвристика `isLikelyOnTopic` + инструкция в промпте |
| Диалоговый формат с уточняющими вопросами | История последних 12 сообщений идёт в Gemini как `contents` |
| Персонализация под уровень | Разные `levelGuidance` на каждый CEFR (от «one idea per sentence» до «academic register») |
| Память сессии | `discussedTopics` + `userMistakes` + `bankedVocab` в zustand persist; всё в system-prompt |
| **Бонус:** «хочу быстро / хочу глубоко» | Quick/Deep toggle прямо в чате — [`components/DepthToggle.tsx`](components/DepthToggle.tsx) |
| **Бонус:** родной язык пользователя | Тьютор может вставить русский для сложных слов; UI на RU/EN |
| **Бонус:** открытый ответ с проверкой через LLM | Writing-чекпоинт через structured JSON — [`app/api/assess-writing/route.ts`](app/api/assess-writing/route.ts) |

### Обработка краёв (из ТЗ EVALUATION)

| Кейс | Поведение |
| --- | --- |
| Нет `GEMINI_API_KEY` | Mock-режим: детерминированные ответы, тоже адаптируются под уровень/стиль — [`lib/mock-tutor.ts`](lib/mock-tutor.ts), [`lib/mock-writing.ts`](lib/mock-writing.ts) |
| Gemini упал / timeout | Перехват в try/catch → mock-ответ с пометкой «live tutor temporarily unavailable» |
| Пустой ввод | 400 + сообщение пользователю |
| Слишком длинное (> 1500 символов) | 400 |
| Вопрос не по теме | Эвристика помечает off-topic + промпт мягко возвращает к материалу |

---

## Тема и материал

Тьютор учит по **Raymond Murphy — *Grammar in Use*** (Cambridge):

- *Essential Grammar in Use* (red) — A1–A2
- *English Grammar in Use* (blue) — B1–B2
- *Advanced Grammar in Use* (green) — C1–C2

Под каждый CEFR-уровень в [`data/source-material.ts`](data/source-material.ts) прописаны **конкретные юниты**, из которых тьютор имеет право объяснять. Юниты подаются в system-prompt как единственный источник правды — модель не выдумывает за их пределами.

---

## Как запустить

Нужен **Node.js 18+**. Все API-ключи опциональны — без них работает mock-режим.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Открой http://localhost:3000.

### Переменные окружения (все опциональные)

| Ключ | Зачем |
| --- | --- |
| `GEMINI_API_KEY` | Живой тьютор + оценка письма. Бесплатный тир: 1500 запросов/день, без карты. Без ключа — детерминированный mock. |
| `GEMINI_MODEL` | По умолчанию `gemini-flash-latest`. |
| `ELEVENLABS_API_KEY` | Качественный TTS (multilingual). Без — голос браузера. |
| `LIVEKIT_URL` / `_API_KEY` / `_API_SECRET` | Реал-таймовый WebRTC-голос. Без них кнопка скрыта. |

### Команды

```bash
npm run dev    # dev-сервер
npm run build  # production build (включает type-check)
npm run lint   # ESLint
```

### Опционально: реал-таймовый голос

Поднимается отдельным Python-воркером (LiveKit Agents + Gemini Live API). Подробно — [`agent/README.md`](agent/README.md). Для проверки основного флоу не требуется.

---

## Стек и почему

- **Next.js 16 (App Router) + TypeScript** — современный SSR/API в одном фреймворке.
- **Google Gemini** (`gemini-flash-latest`) — выбран из-за бесплатного тира 1500/день без карты, нативного structured JSON и хорошей поддержки русского. Через REST API напрямую, без SDK — меньше зависимостей.
- **Tailwind v4** + кастомные дизайн-токены под бренд JTS.
- **Zustand + persist** — простое хранилище сессии в localStorage. Без БД и без аутентификации (это прототип).
- **ElevenLabs** — TTS через серверный proxy `/api/tts`. Multilingual-модель звучит на русском заметно лучше браузерного.
- **LiveKit + Gemini Live API** — реал-таймовый голос с прерываниями. Python-воркер на `livekit-agents` объединяет STT + LLM + TTS + VAD в одной модели.
- **framer-motion**, **lucide-react** — анимации и иконки.

---

## Ключевые решения

**Адаптивный тест из 12 вопросов вместо 3–5 фиксированных.**
ТЗ называет адаптивность плюсом. 12 вопросов покрывают 4 навыка и стабильно дают CEFR-полосу. Старт с B1, после каждого ответа сложность ±1. Финальный уровень — самая высокая полоса, где было ≥2 верных, с поправкой на ошибки внизу.

**CEFR + Tier-маппинг одновременно.**
ТЗ просит «новичок / средний / продвинутый». Я сделал 6 CEFR-уровней (внутри — для подбора юнитов и сложности) **+** Tier-ярлык (снаружи — как уровень общается с пользователем). На результате теста видны оба: «Intermediate program · CEFR B1».

**Writing-чекпоинт через structured JSON вместо отдельной IELTS-секции.**
ТЗ называет «открытый ответ с проверкой через LLM» одним из допустимых форматов. Я закрыл его **одним стратегическим заданием**, которое:
1. Подтверждает уровень из MC-теста (рекалибровка ±1).
2. Создаёт **writing-baseline**, который инжектится в system-prompt тьютора. Тьютор знает реальный уровень письма ученика **с первого сообщения** и работает над конкретными ошибками. Это закрывает «как ты хранишь контекст» и «видна ли разница для разных пользователей» одной фичей.

Запрос: `responseMimeType: "application/json"` + строгая `responseSchema`. Гарантированно валидный JSON, а не regex по тексту.

**Source grounding через prompt, без RAG.**
Корпус маленький (~350 юнитов в 3 книгах). Векторы тут не дают прироста качества, только сложности. Срез учебника под уровень + жёсткая директива «учи только из этих юнитов» вшиваются прямо в system-prompt.

**Mock-режим без API-ключа.**
Приложение никогда не падает. Если ключа нет или Gemini ответил ошибкой — отдаём детерминированный mock, который тоже адаптируется к уровню/стилю/глубине. Это страховка ревьюера и одновременно ответ на «обработка краёв» из EVALUATION.

**Off-topic защита в два слоя.**
Серверная эвристика `isLikelyOnTopic` ловит явный off-topic ещё до модели — мгновенный редирект в mock-режиме. Сверху — инструкция в промпте на случай, если эвристика пропустила.

**Quick / Deep toggle прямо в чате.**
Бонус «хочу быстро / хочу глубоко» из ТЗ. Переключается между сообщениями, а не фиксируется в персонализации — так удобнее. Влияет на длину ответа и наличие блока «почему».

**Vocab bank через `[[VOCAB: …]]` в ответе.**
Честно: это хак. В каждом live-ответе модель приписывает строку с новыми словами, сервер её парсит и удаляет из видимого ответа. Сделано так, чтобы не делать второй вызов Gemini ради одного списка слов. В TODO — перенести на structured JSON и для тьюторских ответов тоже.

---

## AI-инструменты, которыми пользовался

ТЗ просит указать честно — главный пункт по этой секции. Поэтому подробно.

### Основной инструмент

**Claude Code** (Anthropic CLI, агент в терминале) — основной драйвер проекта.
Через него сделано подавляющее большинство кода и решений:

- Скелет Next.js 16 App Router (`app/page.tsx`, layout, роутинг этапов).
- Адаптивный движок теста: банк вопросов, scoring с шагом ±1, рекалибровка
  по верным/неверным ответам на верхних/нижних полосах ([`lib/scoring.ts`](lib/scoring.ts)).
- Все system-prompts для тьютора, включая level/style/depth/channel-секции,
  off-topic правила, инъекцию writing-baseline ([`lib/prompts.ts`](lib/prompts.ts)).
- Writing-чекпоинт целиком: API-роут со structured JSON через
  `responseMimeType + responseSchema`, mock-fallback на эвристиках, UI с
  баллами/ошибками/сильными сторонами.
- CEFR → Tier маппинг ([`lib/tier.ts`](lib/tier.ts)).
- LiveKit-интеграция (JWT-роут, клиентский `VoiceRoom`) и Python-агент на
  Gemini Live для real-time голоса.
- Zustand-store с persist, дашборд (streak, plan, vocab bank, skills).
- Двуязычный i18n (RU/EN) — словари + `useI18n()` хук.
- Дебаг новых правил Next 16 (например `react-hooks/set-state-in-effect`),
  type-чек, миграция API-роутов под новый App Router.

**UI/UX Pro Max skill** (плагин Claude Code) — стартовая дизайн-система.
Через него собрана базовая палитра (violet + cyan), типографика (DM Sans +
Space Grotesk), мягкие тени и радиусы. Дальше я адаптировал под бренд JTS
(градиент в кнопках, фирменный лендинг, дашборд-карточки).

### LLM и прочее

**Google Gemini** (`gemini-flash-latest`) — собственно LLM в проде.
Вызывается через REST API напрямую, без SDK. Используется в двух режимах:

- Обычная генерация — ответы тьютора ([`lib/gemini.ts`](lib/gemini.ts) → `generateLiveReplyGemini`).
- Structured JSON — оценка письма с `responseSchema` ([`lib/gemini.ts`](lib/gemini.ts) → `generateStructuredJson`).

**Google AI Studio** (aistudio.google.com) — веб-плейграунд Gemini.
Использовал для:
- Получения API-ключа (бесплатный тир 1500/день, без карты).
- Прогона system-prompts вручную, проверки качества ответов до того, как
  вшивать в код.
- Тестирования `responseSchema` для structured JSON — сначала на playground,
  потом перенёс рабочую схему в [`app/api/assess-writing/route.ts`](app/api/assess-writing/route.ts).

**Cambridge / Raymond Murphy — *Grammar in Use*** — источник учебного
материала. Использовал оглавления книг (A1–C2) для составления списка
доступных юнитов и шкалы сложности тестовых вопросов.

### Чем НЕ пользовался — и почему

- **LangChain / LlamaIndex / RAG / векторные базы** — корпус маленький
  (~350 юнитов в 3 книгах). Векторы тут не дают прироста качества, только
  усложняют деплой. Всё лежит структурированно в [`data/source-material.ts`](data/source-material.ts).
- **SDK Anthropic / OpenAI / Google AI** — Gemini вызывается через
  чистый `fetch` к REST API. Меньше зависимостей, легче деплой на Vercel.
- **Cursor / GitHub Copilot / v0 / Lovable / Windsurf** — не использовал.
  Весь проект через Claude Code в терминале.
- **OpenAI** — не подключал. Хотя ТЗ это разрешает, остановился на Gemini
  из-за бесплатного тира без карты и нативного structured JSON.

---

## Что бы доделал при наличии времени

1. **Streaming-ответы тьютора** — сейчас весь ответ приходит одним куском. Gemini поддерживает `streamGenerateContent`, можно прикрутить SSE + typewriter за час.
2. **Speaking-секция с автогрейдингом** — writing сделан через structured JSON; осталось добавить speaking: запись через MediaRecorder → Whisper → та же JSON-рубрика. Сейчас «говорить с тьютором» работает через LiveKit, но без рубрики оценки.
3. **Структурированный JSON для ответов тьютора** — заменить `[[VOCAB:]]` regex на `{answer, vocab[]}` через `responseSchema`. Надёжнее.
4. **Spaced repetition над копилкой слов** — превратить vocab bank в SRS-колоду и подкинуть в план дня.
5. **Эвал-харнесс** — JSON `{question, level, expected}` с прогоном на каждом коммите, чтобы не регрессировать off-topic-защиту и шаблон Explain → Example → Follow-up.
6. **Демо-видео 1–2 минуты** — по ТЗ требуется как часть submission.
7. **Заменить `window.confirm`** — единственное место, где UI ломает бренд.

---

## Структура проекта

```
app/
  layout.tsx                  # шрифты + I18nProvider
  page.tsx                    # роутинг этапов: start → test → writing → result → personalize → home
  api/
    chat/route.ts             # POST — ответы тьютора (Gemini или mock)
    assess-writing/route.ts   # POST — structured JSON оценка письменного образца
    tts/route.ts              # POST — proxy в ElevenLabs
    livekit/token/route.ts    # GET — JWT для LiveKit-комнаты
agent/
  agent.py                    # Python-воркер: Gemini Live (STT + LLM + TTS + VAD)
components/
  AppShell.tsx                # шапка (бренд, прогресс этапов, lang, reset), футер
  StartScreen.tsx             # лендинг
  LevelTest.tsx               # адаптивный тест с TTS-аудированием
  WritingCheck.tsx            # writing-чекпоинт + UI оценки
  TestResult.tsx              # CEFR-бейдж + Tier-программа + writing baseline
  PersonalizeScreen.tsx       # 4 шага: цель / интересы / минуты / стиль
  HomeStage.tsx               # дашборд + чат (текст / голос / LiveKit)
  VoiceRoom.tsx               # LiveKit-комната с BarVisualizer
  DepthToggle, LangToggle, LevelBadge, MessageBubble, ChatInput, …
  dashboard/                  # StreakCard, SkillsCard, PlanCard, VocabCard
data/
  source-material.ts          # Murphy-курс A1–C2 с конкретными юнитами
  level-test.ts               # банк вопросов
lib/
  scoring.ts                  # адаптивный драйвер теста + CEFR
  tier.ts                     # CEFR → Beginner/Intermediate/Advanced
  store.ts                    # zustand persist (уровень, writingBaseline, план, лексика…)
  prompts.ts                  # сборка system-prompt (+ writing-baseline injection)
  gemini.ts                   # Gemini REST API: текст + structured JSON (responseSchema)
  mock-tutor.ts               # детерминированный fallback тьютора
  mock-writing.ts             # детерминированный fallback оценки письма
  voice.ts                    # speakSmart() — ElevenLabs → браузерный fallback
  i18n.ts                     # словари RU / EN
  plan.ts                     # генератор плана на день
types/
  index.ts                    # общие типы
```

---

_Сделано в рамках тестового задания **just to study · AI Developer**._
