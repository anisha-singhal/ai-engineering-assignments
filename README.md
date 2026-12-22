# AI Engineering Assignments

Assignments for the AI Engineering course (L&D Programme), arranged by week.

**Student:** Anisha Singhal ([@anisha-singhal](https://github.com/anisha-singhal))

## Progress

| Week | Assignment | Folder | Stack | Status |
| --- | --- | --- | --- | --- |
| 1 | 01 AI Customer Support Assistant | [`week-01/01-customer-support`](week-01/01-customer-support) | Express, Gemini SDK | Done |
| 1 | 02 AI Interview Feedback System | [`week-01/02-interview-evaluator`](week-01/02-interview-evaluator) | Express, LangChain | Done |
| 1 | 03 AI Career Research Assistant | [`week-01/03-career-research`](week-01/03-career-research) | LangChain agent, Tavily | Code done; live search tests need a Tavily key |
| 1 | 04 AI University Helpdesk Agent | [`week-01/04-university-helpdesk`](week-01/04-university-helpdesk) | LangChain agent, custom tool, Zod | Done |
| 1 | 05 AI Smart Expense Assistant | [`week-01/05-expense-assistant`](week-01/05-expense-assistant) | LangChain agent, 4 tools + bonus | Done |
| 1 | 06 AI Shopping Advisor | [`week-01/06-shopping-advisor`](week-01/06-shopping-advisor) | LangChain agent, custom tools, Tavily | Done except the live online-price comparison (needs a Tavily key) |
| 2 | 01 Personalized AI Study Plan Generator | [`week-02/01-personalized-study-plan`](week-02/01-personalized-study-plan) | StudyPilot extension (MERN) | Done |
| 2 | 02 AI Interview Preparation Workspace | [`week-02/02-ai-interview-preparation`](week-02/02-ai-interview-preparation) | MERN | Done |
| 2 | 03 AI Project Submission Review Dashboard | [`week-02/03-ai-project-reviewer`](week-02/03-ai-project-reviewer) | MERN | Done |
| 3 | 01 Memory-Enabled Coding Tutor | [`week-03/01-memory-enabled-tutor`](week-03/01-memory-enabled-tutor) | Express, LangChain; stateless / array / Map | Done |
| 3 | 02 Multi-Conversation AI Chat UI | [`week-03/02-multi-chat-frontend`](week-03/02-multi-chat-frontend) | React (uses 01 backend) | Done |
| 3 | 03 Persistent AI Conversation History | [`week-03/03-persistent-conversation-memory`](week-03/03-persistent-conversation-memory) | Express, Mongoose, React | Done |

Week 3 milestones are kept separately evaluable: the Map version is `week-03/01` (tag `week3-01-map-memory`), the MongoDB version is `week-03/03` (tag `week3-03-mongodb-memory`).

## Layout

```
week-NN/<assignment>/
├── README.md          setup, run commands, API contract, model vs code responsibilities
├── package.json       (Week 2/3 full-stack apps: server/ and client/ each have one)
├── .env.example       placeholders only
├── test/              node:test tests where there is deterministic logic
└── evidence/          real request/response logs, terminal traces, screenshots
```

## Running an assignment

Requires Node.js 20+ (built with Node 24). Week 2 and Week 3 · 03 also need MongoDB; a local Docker container is enough:

```bash
docker run -d --name mongo-ai-eng -p 27017:27017 mongo:7

cd week-NN/<assignment>          # or its server/ folder
cp .env.example .env             # fill in your own keys
npm install
npm start                        # backend
npm test                         # where tests exist
cd ../client && npm install && npm run dev   # React apps
```

Keys go in a local `.env` file, which is never committed. `GEMINI_MODEL` selects the Gemini model; `TAVILY_API_KEY` is needed for Week 1 · 03 and 06.
