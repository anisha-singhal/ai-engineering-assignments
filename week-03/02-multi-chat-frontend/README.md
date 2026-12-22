# Week 3 · 02 — Multi-Conversation AI Chat UI

React (Vite) chat client for the Week 3 · 01 tutor backend. **New chat** creates a separate conversation with its own UUID; switching chats restores that chat's local transcript, and every request sends the active chat's ID so the Map-backed backend keeps histories apart.

## Setup and run

```bash
# Terminal 1 — backend from assignment 01 (Map milestone)
cd week-03/01-memory-enabled-tutor && npm install && npm start      # :8010
# Terminal 2 — this UI
cd week-03/02-multi-chat-frontend && npm install && npm run dev     # http://localhost:5176 (proxies /api to :8010)
```

## Contract used

`POST /api/tutor/chat` `{ "conversationId": "<UUID>", "prompt": "..." }` → `{ "conversationId": "<same UUID>", "response": "..." }` (no change to the backend).

## React state (`src/App.jsx`)

| State | Purpose |
| --- | --- |
| `chats` | object keyed by ID: `{ id, title, messages }` |
| `order` | list order for the sidebar (newest first) |
| `activeId` | selected chat; the visible transcript is derived as `chats[activeId]` |
| `prompt`, `pending`, `error` | input, loading and error states |

- IDs come from `crypto.randomUUID()` in a **lazy `useState` initializer** (first chat) and in the **New chat** handler — never per request.
- Title = first message (40 chars), no LLM call.
- `send` captures `originId` before `await`, then appends both messages to `chats[originId]` with an immutable update. While a request is pending, Send, New chat and chat switching are disabled.
- On error (e.g. backend 502) the error is shown and nothing is added to the transcript; the typed text stays in the box.
- No MongoDB or browser storage: a refresh clears the chat list (the backend Map still holds the turns until it restarts, but the UI no longer knows the IDs).

**UI state vs server RAM vs model input:** the React `chats` object is only what this tab displays; the backend Map is what the server remembers per ID; the model input is built fresh on each request from the Map entry for the ID that was sent (see `backend-model-inputs.txt`).

## Evidence (real browser run with Playwright, gemini-2.5-flash)

| Acceptance test | Evidence |
| --- | --- |
| Chat A, two messages → same UUID | `network-log-ok.json`: both requests use `36b9b737-…`; screenshot 1 |
| New chat B → new ID, blank transcript | screenshot 2 (`d81cb065-…`) |
| B asks about A → no A history | `backend-model-inputs.txt`: B's model input has 2 messages; screenshot 3 |
| Switch back to A → restored, follow-ups use A's ID | screenshot 4; 4th request in `network-log-ok.json` uses A's ID, model input has 6 messages |
| Switch during loading → blocked | screenshot 5; `network-log-ok.json` note: switch button disabled = true |
| Backend 502 → error visible, no fake reply | screenshot 6; `network-log-fail.json` (status 502); `backend-failure-log.txt` |
| Refresh → chat list gone, no persistence claimed | screenshot 7 |

Not done: optional delete/clear-chat bonus.
