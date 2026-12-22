# Week 3 · 01 — Memory-Enabled Coding Tutor

Express + LangChain (Gemini) tutor that shows, step by step, why the **application** has to manage conversation history. All three milestones live in this folder and are selected with `MEMORY_MODE`, so each can be run and evaluated on its own.

| Milestone | `MEMORY_MODE` | File | Behaviour |
| --- | --- | --- | --- |
| 1. Stateless | `stateless` | `services/memory/stateless.js` | model sees system + current message only |
| 2. Single array (intermediate) | `array` | `services/memory/array.js` | one module-level array shared by **every** ID — unsafe |
| 3. Map (final, default) | `map` | `services/memory/map.js` | `Map<conversationId, message[]>` |

## Setup and run

```bash
cd week-03/01-memory-enabled-tutor
npm install
cp .env.example .env               # GEMINI_API_KEY, GEMINI_MODEL
npm start                          # Map milestone on :8010
MEMORY_MODE=stateless npm start    # milestone 1
MEMORY_MODE=array npm start        # milestone 2
GEMINI_API_KEY=test npm test       # memory service unit tests (no API calls)
```

`LOG_MODEL_INPUT=1` prints the role and first characters of every message sent to the model (use synthetic data only).

## API contract

`POST /api/tutor/chat` — `{ "conversationId": "chat-1", "prompt": "I am a beginner learning closures. Explain with a small example." }` → **200** `{ "conversationId": "chat-1", "response": "..." }`

`DELETE /api/tutor/conversations/:id` → **204**. Reusing the ID starts with an empty history.

| Status | When |
| --- | --- |
| 400 | conversationId not 1–100 letters/digits/`-`/`_`; prompt blank or over 4000 chars; malformed JSON |
| 502 | model error or empty answer — nothing is stored |

## How the context is assembled

`services/tutor.service.js` → `buildMessages(history, prompt)` returns `[system, ...history (user/assistant in order), current user prompt]`. The current prompt is **not** stored until the model answers, so it appears exactly once in the input. After a successful non-empty answer, `saveTurn` stores the user and assistant messages together. The system prompt is never stored in history.

## Limits (by design for this milestone)

- **Not authentication:** anyone who knows or guesses an ID can read into or clear that conversation. IDs only partition history.
- **RAM lifetime:** all Map histories disappear when the server restarts (shown in the evidence).
- **Unbounded growth:** each conversation array grows forever, and every turn resends all of it, so cost and latency rise until the context limit is hit. No sliding window yet.
- **Concurrency:** two simultaneous requests on the same ID both read the same history; their turns are then appended in completion order.

## Evidence

- [`evidence/stage1-stateless.md`](evidence/stage1-stateless.md) + [terminal trace](evidence/terminal-stage1-stateless.txt) — the follow-up can't be answered; the model input has only 2 messages.
- [`evidence/stage2-array.md`](evidence/stage2-array.md) + [terminal trace](evidence/terminal-stage2-array.txt) — chat-B's model input contains chat-A's JavaScript message (shared-history leak).
- [`evidence/stage3-map.md`](evidence/stage3-map.md) + [terminal trace](evidence/terminal-stage3-map.txt) — A recalls JavaScript, B recalls Python, "simplify the previous example" uses the previous answer, clear A → 204 and empty history, B unaffected, missing ID / empty prompt / bad ID → 400, restart → history gone, provider failure → 502.
- [`evidence/unit-tests.txt`](evidence/unit-tests.txt) — Node test runner (bonus): isolation, clear one ID, array leak, message order, failure leaves history unchanged, validation.
