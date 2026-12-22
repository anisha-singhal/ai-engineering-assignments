# Week 2 · 03 — AI Project Submission Review Dashboard

Independent MERN mini-app: an instructor saves a rubric, enters a synthetic submission (summary + optional code excerpt), asks Gemini for a **draft** review, then edits and **explicitly approves** the final feedback.

## Setup and run

```bash
docker run -d --name mongo-ai-eng -p 27017:27017 mongo:7   # or any local MongoDB
cd week-02/03-ai-project-reviewer/server
cp .env.example .env          # GEMINI_API_KEY, GEMINI_MODEL, MONGO_URI
npm install && npm start      # API on :8003
cd ../client && npm install && npm run dev   # UI on http://localhost:5175 (proxies /api)
```

Tests: `cd server && TEST_MONGO_URI=mongodb://127.0.0.1:27017 npm test` (throwaway database, stubbed model).

## Data and lifecycle

| Collection | Fields |
| --- | --- |
| Rubric | title, criteria `[{ name, description }]` (1–10), assignmentInstructions |
| Submission | rubricId → Rubric, projectName, summary, codeExcerpt (optional), status `pending` → `reviewed` |
| Review | submissionId → Submission, draftFeedback (AI), finalFeedback (instructor, set on approval), status `draft` → `approved`, timestamps |

Generating always creates a **new** draft, so a second draft can be compared without touching an approved review (covers the bonus). Approving sets the review to `approved` and the submission to `reviewed`.

## API contract

| Method | Path | Success | Errors |
| --- | --- | --- | --- |
| POST | `/api/rubrics` | 201 | 400 invalid fields / no criteria |
| GET | `/api/rubrics` | 200 (for the UI) | |
| POST | `/api/submissions` | 201 | 400 invalid, 404 rubric missing |
| GET | `/api/submissions` | 200 (rubric title populated) | |
| POST | `/api/submissions/:id/reviews` | 201 draft | 400 bad ID, 404 submission/rubric missing, 502 model failure/empty (nothing saved) |
| PATCH | `/api/reviews/:id/approve` `{ finalFeedback }` | 200 | 400 blank/too long, 404, **409 already approved** |
| GET | `/api/submissions/:id/reviews` | 200 drafts + approved | 400, 404 |

Database errors → 500 from the error handler in `app.js`.

## Structure

`server/models` (Rubric, Submission, Review) · `server/prompts/reviewer.prompt.js` · `server/services/llm.service.js` (reusable `generateText`) · `server/controllers/{rubrics,reviews}.js` · `client/src/pages/{Setup,Reviews}.jsx`.

## What the model does vs what JavaScript/MongoDB enforce

- **Prompt design:** rubric and instructions are marked *authoritative*; the summary and code sit in a separate block marked *untrusted data*. The model is told it has not run code or opened a repository, must not grade, and must write "Insufficient evidence" when a criterion can't be judged.
- **Model:** writes criterion-by-criterion observations, missing evidence and suggestions. It is a draft only.
- **JavaScript/MongoDB:** validation, ID/reference checks, saving only successful non-empty drafts, keeping `draftFeedback` and `finalFeedback` separate, and state transitions. Approval is a conditional update (`status: "draft"` → `"approved"`), so a repeat approval gets 409 even with two clicks at once. The AI suggests; only the instructor's explicit approve action changes application state.

## Evidence

- [`evidence/requests.md`](evidence/requests.md) — real requests with `mongosh` counts: rubric without criteria 400; mock rubric; complete / summary-only / injection submissions; missing rubric 404; three drafts (summary-only → "no code excerpt was provided" for every criterion, no invented execution; injection → noted and ignored); unknown submission 404; edit + approve 200; approve twice 409; draft and final stored separately; real provider failure → 502, count unchanged; review documents from MongoDB.
- [`evidence/screenshots/`](evidence/screenshots) — editing a draft, approved feedback after page refresh, setup form, provider error in the UI.
- [`evidence/unit-tests.txt`](evidence/unit-tests.txt) — stubbed-model lifecycle test incl. empty model answer → 502, no review.
