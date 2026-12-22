# Week 1 · 06 — AI Shopping Advisor and Market Comparison Agent

LangChain agent combining **three custom catalogue tools** (+ bonus bundle calculator) with **Tavily** web search. Store facts come from JavaScript tools; Tavily is used only for external price/spec research.

> **Status:** code complete; internal-store scenarios, general question, validation and search-failure path tested with real Gemini calls. The live online-price comparison needs a Tavily API key (free at https://tavily.com) and is still **pending**.

## Setup and run

```bash
cd week-01/06-shopping-advisor
npm install
cp .env.example .env   # GEMINI_API_KEY, GEMINI_MODEL, TAVILY_API_KEY
npm test               # catalogue logic tests, no API key needed
npm start              # http://localhost:3006
```

## Endpoint

`POST /shopping/chat` — `{ "prompt": "I am a student looking for a laptop within 60000 with at least 16GB RAM. What should I buy?" }`

| Status | When |
| --- | --- |
| 200 | `{ "response": "..." }` (final AI message only) |
| 400 | prompt missing, blank or not a string; malformed JSON |
| 502 | agent/model failure or empty final answer |

## Tools

| Tool | Type | Input (Zod) |
| --- | --- | --- |
| `search_product` | custom | `productName: string` |
| `filter_products` | custom | `category: string`, `maxPrice?: number ≥ 0` (inclusive), `minRamGB?: positive int` |
| `check_stock` | custom | `productName: string` |
| `calculate_bundle_price` | custom (bonus) | `items: [{ productName, quantity 1–20 }]`, `budget?: number ≥ 0` |
| `tavily_search` | external | search query (TavilySearch, `maxResults: 5`) |

Business rules in `catalog.js`: names normalized (case/spaces, then partial match); `maxPrice` inclusive; RAM `"16GB"` parsed to 16, products without RAM (accessories) excluded when `minRamGB` is set; results always carry `stock` and `inStock`.

## Files

- `catalog.js` — data and pure functions (lookup, filter, stock, bundle total).
- `tools.js` — `tool()` + Zod wrappers (each logs `[tool executed] ...`) and the `TavilySearch` instance.
- `agent.js` — key checks, Gemini, `createAgent` with all tools; instructions set the evidence source for each claim, stock rules, link and comparison rules.
- `index.js` — validation, `agent.invoke`, logs Tavily results from the trace, returns final text.
- `test/catalog.test.js` — inclusive max price, RAM parsing, zero stock, unknown product, bundle total.

## What the model does vs what the code enforces

- **Code:** catalogue filtering, stock status, bundle arithmetic, input validation (HTTP and Zod). Out-of-stock products are flagged `inStock:false` in every result.
- **Model:** decides which tools to call (no manual keyword routing), when web search is needed, and writes the recommendation, keeping "Store" facts apart from "Online (external)" findings.

## Evidence

- [`evidence/requests.md`](evidence/requests.md) — 9 real requests: MacBook Air price (internal only), laptops ≤ 60,000 (Lenovo, ASUS, Dell with stock), Dell availability (out of stock), 16GB ≤ 60,000 (ASUS Vivobook), online comparison (search failed → disclosed, no invented price), laptop + accessories bundle (two filters + three `calculate_bundle_price` calls), "What is an operating system?" (no tool), empty and missing prompt (400).
- [`evidence/terminal-log.txt`](evidence/terminal-log.txt) — real tool calls; internal queries made no web search.
- Pending (needs key): real online-price comparison.
