# Week 1 · 05 — AI Smart Expense Assistant

LangChain agent with **four independent custom tools** (plus the optional `add_expense` bonus). All totals are calculated in JavaScript; Gemini only chooses tools and explains the results.

## Setup and run

```bash
cd week-01/05-expense-assistant
npm install
cp .env.example .env   # GEMINI_API_KEY, GEMINI_MODEL
npm test               # business logic + tool schema tests, no API key needed
npm start              # http://localhost:3005
```

## Endpoint

`POST /expenses/chat` — `{ "prompt": "Where am I spending the most money and how much budget is left?", "authorizeChanges": false }`

| Status | When |
| --- | --- |
| 200 | `{ "response": "..." }` (final AI message only) |
| 400 | prompt missing/blank/not a string; `authorizeChanges` present but not a boolean; malformed JSON |
| 502 | agent/model failure or empty final answer |

## Tools

| Tool | Input (Zod) | Output |
| --- | --- | --- |
| `get_total_expenses` | `{}` | `{ totalSpent }` |
| `get_category_expenses` | `{ category: string }` | `{ found, category, amount, entries }` or not-found with the recorded categories |
| `get_expense_breakdown` | `{}` | `{ byCategory: { food: 2200, ... } }` |
| `get_budget_status` | `{ proposedAmount?: positive finite number }` | `{ budget, totalSpent, remaining }` + `remainingAfterPurchase`, `withinBudget`, `exceedsBy` when a proposed amount is given |
| `add_expense` (bonus) | `{ category: string, amount: positive finite number }` | writes only if the request had `"authorizeChanges": true` |

`get_budget_status` was extended with an optional `proposedAmount` (allowed by the guide) so "Can I spend another INR 8,000?" is answered with JavaScript arithmetic (exceeds by INR 1,500), not model arithmetic.

**Bonus authorization:** the HTTP body flag `authorizeChanges` is passed to the agent as `configurable.allowWrites`. The `add_expense` callback checks it in code, so a model instruction can't bypass it. Added expenses live in memory and reset when the server restarts.

## Files

- `expenses.js` — starter data and pure functions (`filter`/`reduce`); read-only functions never mutate the array.
- `tools.js` — the five `tool()` wrappers, each logging `[tool executed] name input -> output`.
- `agent.js` — Gemini + `createAgent` with all tools; rules: numbers only from tools, several calls for combined questions, suggestions kept separate from facts.
- `index.js` — validation, `agent.invoke`, final text extraction.
- `test/expenses.test.js` — reference table, unknown category, empty data, exceeded budget, no mutation, Zod rejections, unauthorized write refused.

## What the model does vs what the code enforces

- **Code:** every number (totals, grouping, remaining balance, overshoot), Zod input validation, the write-permission check, HTTP validation.
- **Model:** picks which tools to call (several for combined questions), turns tool JSON into sentences, and writes saving suggestions from the breakdown.

## Evidence

- [`evidence/requests.md`](evidence/requests.md) — 11 real requests: all 7 acceptance prompts (13,500 / 2,200 / shopping / 6,500 / exceeds by 1,500 / grounded suggestions / no rent records), a combined question (2 tool calls), empty prompt (400), and the bonus add with and without authorization.
- [`evidence/terminal-log.txt`](evidence/terminal-log.txt) — real tool executions with inputs and outputs.
- [`evidence/unit-tests.txt`](evidence/unit-tests.txt) — `npm test` output.
