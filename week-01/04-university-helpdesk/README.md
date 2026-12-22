# Week 1 · 04 — AI University Helpdesk Agent

LangChain agent (`createAgent` + Gemini) with **one custom tool**, `get_university_information`, that looks up fictional university policies. No Tavily: university facts come only from the tool.

## Setup and run

```bash
cd week-01/04-university-helpdesk
npm install
cp .env.example .env   # GEMINI_API_KEY, GEMINI_MODEL
npm test               # lookup + tool tests, no API key needed
npm start              # http://localhost:3004
```

## Endpoint

`POST /helpdesk/chat` — `{ "prompt": "What happens if my attendance is 70%?" }`

| Status | When |
| --- | --- |
| 200 | `{ "response": "..." }` (final AI message only) |
| 400 | prompt missing, not a string or blank; malformed JSON |
| 502 | agent/model failure or empty final answer |

## Tool contract

| Name | Input (Zod) | Output |
| --- | --- | --- |
| `get_university_information` | `{ topic: string }` (min length 1) | `{found:true, topic, information}` or `{found:false, topic, message}` listing the available topics |

Matching is a plain JavaScript lookup: trim + lowercase, exact topic match. Each execution is logged as `[tool executed] get_university_information topic="..."`.

## Files

- `university.js` — starter data, `getUniversityInformation()` lookup, and the `tool()` wrapper with Zod schema.
- `agent.js` — Gemini model + `createAgent` with the tool. The system prompt lists topic **names** only, not the policies, so the agent must call the tool.
- `index.js` — validation, `agent.invoke`, final-message extraction.
- `test/university.test.js` — lookup normalization, unknown topic, Zod rejection of a non-string topic.

## What the model does vs what the code enforces

- **Code:** stores the facts, does the lookup, validates tool input with Zod, validates the HTTP prompt, returns only the final text. Changing `universityInformation` changes answers immediately, with no retraining.
- **Model:** maps paraphrases to a topic, decides how many tool calls to make, and phrases the answer. It is told not to guarantee scholarships or invent consequences.

## Evidence

- [`evidence/requests.md`](evidence/requests.md) — 9 real requests: all six acceptance prompts, a paraphrase ("What time does the library close?"), empty prompt and non-string prompt (400).
- [`evidence/terminal-log.txt`](evidence/terminal-log.txt) — real tool executions; "exams and fees" triggered two calls (`examination`, `fees`).
- [`evidence/unit-tests.txt`](evidence/unit-tests.txt) — `npm test` output.
- Note: for the hostel Wi-Fi question the model answered "not available" without calling the tool, because no listed topic matches; no policy was invented.
