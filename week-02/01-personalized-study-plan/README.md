# Week 2 · 01 — Personalized AI Study Plan Generator (StudyPilot extension)

Extends the class **StudyPilot** app (React + Express + Mongoose + LangChain Gemini, copied from the course repo `level3/study-pilot-ai`) so a student can **preview** an AI plan for a saved goal, regenerate it, edit it, and **save it only when they confirm**.

## What changed from class StudyPilot

| File | Change |
| --- | --- |
| `server/services/plan-rules.js` | **new** — deterministic rules: ObjectId check, inclusive UTC day count, 1–30 day window, 50,000-char limit |
| `server/controllers/ai.js` | `generatePlan` refactored to share `loadPlannableGoal` / `generateOr502`; **new** `previewPlan` and `confirmPlan` |
| `server/routes/plans.js` | `POST /api/plans/preview`, `POST /api/plans/confirm` |
| `server/prompts/GoalPrompt.js` | asks for exactly N days, never more than hoursPerDay per day, plain text |
| `server/services/llm.service.js` | model from `GEMINI_MODEL` |
| `server/test/plan.test.js` | **new** — day maths + full preview/confirm HTTP flow with a stubbed model |
| `client/src/pages/PlanPreview.jsx` | **new** — preview / regenerate / edit / confirm / discard panel on the Plans page |

## Setup and run

Needs Node 20+ and a MongoDB. Local Docker is enough:

```bash
docker run -d --name mongo-ai-eng -p 27017:27017 mongo:7
cd week-02/01-personalized-study-plan/server
cp .env.example .env      # GEMINI_API_KEY, GEMINI_MODEL, MONGO_URI, JWT_SECRET (command in the file)
npm install && npm start  # API on :8001
cd ../client && npm install && npm run dev   # UI on http://localhost:5173 (proxies /api to :8001)
```

Tests: `cd server && TEST_MONGO_URI=mongodb://127.0.0.1:27017 npm test` (creates and drops a throwaway database; Gemini is stubbed). For curl/Postman, sign up first, keep the cookie, and send `X-StudyPilot: 1` on writes (class StudyPilot rule).

## API contract

`POST /api/plans/preview` — `{ "goalId": "<goal _id>" }`
→ **200** `{ "goalId", "days": 5, "availableHours": 7.5, "goalVersion": "<goal.updatedAt ISO>", "generatedPlan": "Day 1: ..." }`. Never writes to MongoDB.

`POST /api/plans/confirm` — `{ "goalId", "goalVersion", "generatedPlan" }`
→ **201** saved `StudyPlan` with `source: "ai"`. Does **not** call Gemini again; the text is the student-approved (possibly edited) draft, not verified model output.

| Status | When |
| --- | --- |
| 400 | malformed/invalid goal ID, deadline passed, more than 30 days, blank plan text or over 50,000 chars, missing goalVersion |
| 404 | goal not found (or belongs to another account) |
| 409 | confirm with a `goalVersion` that no longer matches the goal's `updatedAt` → preview again |
| 502 | Gemini error or empty answer (nothing saved) |
| 500 | database error (global error handler) |

## What the model does vs what JavaScript/MongoDB enforce

- **JavaScript/MongoDB:** the goal is always read from MongoDB (client never sends hours or deadline); days = inclusive UTC calendar days (`countPlanDays`), past or >30-day deadlines rejected **before** any model call; `availableHours = days × hoursPerDay`; preview never writes; confirm re-checks the goal, its date window and its version; only a non-blank ≤50,000-char draft is saved; failures save nothing.
- **Model:** writes the day-wise plan (objectives, time allocation, practice, revision) from the goal context. The prompt asks it to respect the hour budget, but a prompt cannot *enforce* a hard limit — that is why time allocations were checked by hand and why the student reviews the draft before saving.

## Evidence

- [`evidence/requests.md`](evidence/requests.md) — 17 real requests with `mongosh` counts: seeded React goal → 5 days / 7.5 h; preview and regenerate leave 0 plans; invalid ID 400; unknown ID 404; past deadline 400; 41 days 400; deadline today → 1-day plan; blank confirm 400; confirm 201 (count 1); goal edited → stale confirm 409 (count stays 1); real provider failure (bad model name) → 502, count unchanged; saved document from MongoDB.
- [`evidence/screenshots/`](evidence/screenshots) — loading state, preview (not saved), preview reset on goal change, past-deadline error, confirmed plan in the list.
- [`evidence/unit-tests.txt`](evidence/unit-tests.txt) — 6 passing tests incl. empty model answer → 502 with no saved plan.

Not done: the optional duplicate-confirmation (idempotency key) bonus.
