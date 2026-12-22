# Week 1 · 03 — AI Career Research Assistant

Search-enabled agent: LangChain `createAgent()` + Gemini (`ChatGoogle`) + **Tavily Search**. It researches current requirements for a role and location, compares them with the student's skills and returns a roadmap with sources.

> **Status:** code complete; validation and search-failure tests done. The live research scenarios need a Tavily API key (free at https://tavily.com) and are still **pending** — see [evidence](evidence/requests.md).

## Setup and run

```bash
cd week-01/03-career-research
npm install
cp .env.example .env   # GEMINI_API_KEY, GEMINI_MODEL, TAVILY_API_KEY
npm start              # http://localhost:3003
```

The server refuses to start if `GEMINI_API_KEY` or `TAVILY_API_KEY` is missing.

## Endpoint

`POST /career/analyze`

```json
{
  "targetRole": "Backend Developer",
  "currentSkills": ["JavaScript", "Node.js", "Express", "MongoDB"],
  "experienceLevel": "Fresher",
  "location": "India",
  "weeksAvailable": 4
}
```

| Status | When |
| --- | --- |
| 200 | `{ "response": "..." }` with: market requirements from search, strengths, gaps and priorities, N-week roadmap, projects, source URLs |
| 400 | `targetRole` / `experienceLevel` / `location` missing or blank; `currentSkills` not an array of non-empty strings (`[]` is allowed = beginner); `weeksAvailable` (bonus, optional, default 4) not an integer 1–12 |
| 502 | model failure, empty answer, or **no successful web search** (see below) |

Try it once a Tavily key is set:

```bash
curl -s localhost:3003/career/analyze -H 'Content-Type: application/json' \
  -d '{"targetRole":"AI Engineer","currentSkills":[],"experienceLevel":"Fresher","location":"India"}' | jq -r .response
```

## Files

- `agent.js` — model, `TavilySearch({ maxResults: 5, topic: "general", searchDepth: "basic" })`, and `createAgent` with the research instructions.
- `trace.js` — walks the returned message list, logs every real tool call and tool result (with URLs) to the terminal, and counts successful searches.
- `index.js` — validation, `agent.invoke`, final-message text extraction, error handling.

## What the model does vs what the code enforces

- **Code:** validates the profile; passes it as JSON data; logs the real execution trace; returns only the final message text (never the message list or tool output); **returns 502 if no search succeeded**, so the API never returns market claims that are not backed by retrieved results (this covers both "search failed" and "model skipped the tool").
- **Model:** chooses search queries, picks repeated requirements from results, compares with the profile, writes the roadmap and cites URLs. The prompt forbids invented vacancies/statistics/links, but checking that each URL supports its claim is still a manual step (open a few links).

## Evidence

- [`evidence/requests.md`](evidence/requests.md) — 5 real requests: missing role, skills not an array, non-string skill, bad `weeksAvailable` (all 400) and a real search failure (Tavily 401 → 502 with clear message).
- [`evidence/terminal-log.txt`](evidence/terminal-log.txt) — real trace showing the agent calling `tavily_search` and the failed result.
- Pending (needs key): frontend/React, backend/Node.js, AI engineer with no skills, different location, bonus `weeksAvailable`.
