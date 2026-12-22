# Week 3 · 03 — Persistent AI Conversation History (MongoDB)

Continuation of Week 3 · 01: the Map is replaced by MongoDB, so conversations survive a server restart and can be listed and reopened by ID. The Map version stays untouched in [`../01-memory-enabled-tutor`](../01-memory-enabled-tutor) (git tag `week3-01-map-memory`); this folder is the database milestone (tag `week3-03-mongodb-memory`).

## Setup and run

```bash
docker run -d --name mongo-ai-eng -p 27017:27017 mongo:7   # or any local MongoDB
cd week-03/03-persistent-conversation-memory/server
cp .env.example .env          # GEMINI_API_KEY, GEMINI_MODEL, MONGO_URI
npm install && npm start      # API on :8011
TEST_MONGO_URI=mongodb://127.0.0.1:27017 npm test   # throwaway DB, stubbed model
# Bonus UI (Week 3 · 02 chat + history reopening):
cd ../client && npm install && npm run dev          # http://localhost:5177
```

## Data

| Collection | Fields |
| --- | --- |
| Conversation | `_id` (string conversation ID), `title` (first prompt, max 100 chars), `createdAt`, `updatedAt` |
| Message | `_id` (ObjectId), `conversationId` (string ref), `role` (user/assistant), `content`, timestamps |

Index: `{ conversationId: 1, createdAt: 1, _id: 1 }`. `conversationId` is a reference by convention; MongoDB does not enforce it as a foreign key.

## API contract

| Method | Path | Response |
| --- | --- | --- |
| POST | `/api/tutor/chat` `{ conversationId, prompt }` | `{ conversationId, response }` (unchanged from 01) |
| GET | `/api/conversations` | `[{ id, title, updatedAt }]`, most recently updated first |
| GET | `/api/conversations/:id/messages` | `{ conversationId, messages: [{ role, content }] }` oldest first; 404 if unknown |

Errors: **400** invalid ID (1–100 letters, digits, `-`, `_`) or prompt (1–4000 chars) · **404** unknown conversation on the GET route · **502** provider failure or empty answer · **500** database failure (connection timeout 5 s). The GET routes are plain database reads with no model call.

## How history becomes model input

1. `getHistory(id)` → `Message.find({ conversationId: id }).sort({ createdAt: 1, _id: 1 }).select({ role, content }).lean()`, then mapped to `{ role, content }` objects. Only that conversation's messages are read.
2. `buildMessages(history, prompt)` → `[system, ...history, current user prompt]`; the current prompt is used once and is not stored yet.
3. After a successful non-empty answer, `saveTurn` (awaited before responding):
   - `Conversation.updateOne({ _id }, { $setOnInsert: { title } }, { upsert: true })` creates metadata on the first turn and keeps the original title; `updatedAt` moves on every turn.
   - `Message.insertMany([user, assistant])`. Both can get the same `createdAt`, so `_id` (increasing ObjectIds) is the tie-breaker.
4. Database errors (500) and provider errors (502) are caught separately in the controller.

## Limitations

- **Not atomic:** metadata upsert and message insert are two writes. If the insert fails, the conversation exists without that turn (the user gets 500 and can retry). No transaction is used.
- **No authorization:** anyone who knows an ID can read it via the GET routes or continue it. IDs partition data; they don't prove ownership. Local, single-user classroom app with synthetic data only.
- **Concurrency:** two simultaneous turns on one ID both read the same history; both pairs are stored, possibly interleaved.
- **Unbounded context:** every turn resends the whole history (no sliding window or summary yet), so long chats grow in cost and can hit the model's context limit.

## Evidence

- [`evidence/requests.md`](evidence/requests.md) — real requests with `mongosh` counts: fresh ID → 1 conversation / 2 messages; second turn → 4 messages; **backend restart** then reuse ID → answer uses stored history; different ID → isolated; list (latest first); read existing (ordered) / unknown (404); invalid ID and empty prompt (400); real provider failure → 502, counts unchanged; **MongoDB stopped** → 500 for chat and list, counts unchanged; stored documents and index from MongoDB.
- [`evidence/terminal-log.txt`](evidence/terminal-log.txt) — model inputs at each step (6 messages after the restart; 2 for the other ID) and failure logs.
- [`evidence/unit-tests.txt`](evidence/unit-tests.txt) — stubbed-model test: counts, title kept, reconnect, isolation, ordering, 404/400, failed turn not written.
- [`evidence/screenshots/`](evidence/screenshots) — bonus UI: saved chats listed after a refresh and a transcript reopened from MongoDB.
