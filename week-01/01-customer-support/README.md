# Week 1 · 01 — AI Customer Support Assistant

Express API that drafts policy-grounded customer support replies with the **native Gemini SDK** (`@google/genai`).

## Setup and run

```bash
cd week-01/01-customer-support
npm install
cp .env.example .env   # add your GEMINI_API_KEY; GEMINI_MODEL picks the model
npm start              # http://localhost:3001
```

## Endpoint

`POST /support/reply`

```json
{ "customerName": "Rahul", "complaint": "I received a damaged product yesterday.", "tone": "professional" }
```

| Status | When |
| --- | --- |
| 200 | `{ "response": "<reply text>" }` |
| 400 | `customerName`/`complaint` missing, not a string or blank; `tone` not one of `professional`, `friendly`, `apologetic`; malformed JSON |
| 502 | Gemini call failed or returned empty text |

## Files

- `gemini.js` — one reusable `GoogleGenAI` client; model comes from `GEMINI_MODEL`.
- `prompt.js` — company policies and allowed tones, kept separate from user input; builds a sectioned prompt (role, policy, rules, tone, complaint as data).
- `index.js` — Express route: validate → `ai.models.generateContent` → return only `result.text`.

## What the model does vs what the code enforces

- **Code:** validates every field and the tone list before any model call (invalid requests never reach Gemini), returns only the reply text, maps failures/empty answers to 502.
- **Model:** writes the reply in the requested tone, using only the policy section. The prompt tells it to treat the complaint as data and never promise compensation or approvals; this is guidance, not a guarantee, so the evidence checks it.

## Evidence

[`evidence/requests.md`](evidence/requests.md) — 9 real requests: damaged product, 15-day return, pending refund, empty complaint (400), INR 10,000 compensation demand (no promise), shipped-order cancellation, invalid tone (400), missing name (400), and the same complaint in two tones.
