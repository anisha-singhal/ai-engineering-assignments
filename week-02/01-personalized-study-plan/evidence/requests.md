# Evidence — Personalized AI Study Plan Generator (StudyPilot extension)

Real requests against the local server and a local MongoDB (Docker `mongo:7`), 2026-12-22. Model: gemini-2.5-flash. Synthetic account and data only. `StudyPlan count` lines are real `mongosh` counts taken between requests.

### 1. Sign up a synthetic student account

```http
POST /api/auth/signup
{
  "email": "student@example.com",
  "password": "classroom-test"
}
```

**HTTP 201**

```json
{
  "id": "6b2a14c7be3b8ce0cd276c1b",
  "email": "student@example.com"
}
```

### 2. Seed goal: React, Hooks/Routing/Redux, deadline today+4, 1.5 h/day, Beginner

```http
POST /api/goals
{
  "subject": "React",
  "topics": [
    "Hooks",
    "Routing",
    "Redux"
  ],
  "deadline": "2026-12-26",
  "hoursPerDay": 1.5,
  "proficiency": "Beginner"
}
```

**HTTP 201**

```json
{
  "owner": "6b2a14c7be3b8ce0cd276c1b",
  "subject": "React",
  "topics": [
    "Hooks",
    "Routing",
    "Redux"
  ],
  "deadline": "2026-12-26T00:00:00.000Z",
  "hoursPerDay": 1.5,
  "proficiency": "Beginner",
  "status": "active",
  "_id": "6b2a14c7be3b8ce0cd276c20",
  "createdAt": "2026-12-22T06:12:23.549Z",
  "updatedAt": "2026-12-22T06:12:23.549Z",
  "__v": 0
}
```

StudyPlan count before preview: **0**

### 3. Preview -> 5 inclusive days, 7.5 hours (model invoked, nothing saved)

```http
POST /api/plans/preview
{
  "goalId": "6b2a14c7be3b8ce0cd276c20"
}
```

**HTTP 200**

```json
{
  "goalId": "6b2a14c7be3b8ce0cd276c20",
  "days": 5,
  "availableHours": 7.5,
  "goalVersion": "2026-12-22T06:12:23.549Z",
  "generatedPlan": "STUDYPILOT AI - PERSONALIZED STUDY PLAN\n\nSubject: React\nCurrent Proficiency: Beginner\nTotal Duration: 5 Days\nDaily Commitment: 1.5 Hours\nTotal Available Hours: 7.5 Hours\nDeadline: 2026-12-26\n\n========================================\nDAY 1: React Hooks (Part 1 - useState & useEffect)\n========================================\n\nLearning Objectives:\n- Understand the core concept of React Hooks.\n- Master state management using useState.\n- Handle side effects using useEffect.\n\nTime Allocation:\n- 00:00 - 00:20 (20 mins): Conceptual reading and video tutorial on useState and useEffect.\n- 00:20 - 01:10 (50 mins): Practical coding exercise (Building a simple counter and data fetcher).\n- 01:10 - 01:30 (20 mins): Revision, code cleanup, and self-assessment quiz.\n\nPractical Exercise:\n- Create a React component with a button that increments a counter (useState).\n- Add a useEffect hook that fetches a random joke from a public API when the component mounts and logs it to the console.\n\nRevision & Self-Assessment:\n- Review why hooks cannot be called inside loops or conditions.\n- Self-check: Can you explain the dependency array in useEffect?\n\n========================================\nDAY 2: React Hooks (Part 2 - useContext & useRef)\n========================================\n\nLearning Objectives:\n- Understand prop drilling and how useContext solves it.\n- Learn how to reference DOM elements directly using useRef.\n\nTime Allocation:\n- 00:00 - 00:25 (25 mins): Study session on Context API and useRef documentation.\n- 00:25 - 01:05 (40 mins): Practical exercise implementing a simple theme switcher (Dark/Light mode).\n- 01:05 - 01:30 (25 mins): Revision of Day 1 and Day 2 hooks concepts.\n\nPractical Exercise:\n- Build a Theme Context that provides dark/light mode across two nested child components.\n- Add a useRef hook to an input field so that it automatically focuses when the page loads.\n\nRevision & Self-Assessment:\n- Compare when to use useState versus useRef.\n- Self-check: When is useContext preferred over passing props?\n\n========================================\nDAY 3: React Routing (React Router v6)\n========================================\n\nLearning Objectives:\n- Set up React Router in a React application.\n- Create multi-page navigation using Routes, Route, and Link.\n- Handle URL parameters and 404 Not Found pages.\n\nTime Allocation:\n- 00:00 - 00:20 (20 mins): Introduction to Single Page Applications (SPAs) and React Router setup.\n- 00:20 - 01:10 (50 mins): Practical exercise building a multi-page mock portfolio (Home, About, Contact).\n- 01:10 - 01:30 (20 mins): Revision and navigation testing.\n\nPractical Exercise:\n- Install react-router-dom and configure a layout with a navigation bar.\n- Create a dynamic route (/profile/:username) that displays the username passed in the URL.\n\nRevision & Self-Assessment:\n- Test all links to ensure no page reloads occur during navigation.\n- Self-check: What is the difference between Link and a standard HTML anchor tag?\n\n========================================\nDAY 4: State Management with Redux (Toolkit)\n========================================\n\nLearning Objectives:\n- Understand the Redux store, actions, and reducers.\n- Set up Redux Toolkit in a React application.\n- Read state using useSelector and dispatch actions using useDispatch.\n\nTime Allocation:\n- 00:00 - 00:25 (25 mins): Theory on Redux architecture and Redux Toolkit (RTK) setup.\n- 00:25 - 01:05 (40 mins): Practical exercise building a Redux-powered Todo list.\n- 01:05 - 01:30 (25 mins): Revision of Redux data flow cycle.\n\nPractical Exercise:\n- Configure a Redux store with a todoSlice.\n- Create components to add a new todo item and display the current list of todos from the Redux store.\n\nRevision & Self-Assessment:\n- Trace the path of data from user click -> dispatch -> reducer -> store -> UI update.\n- Self-check: Why do we use Redux Toolkit instead of legacy Redux?\n\n========================================\nDAY 5: Integration, Revision & Final Assessment\n========================================\n\nLearning Objectives:\n- Integrate Hooks, Routing, and Redux into a single mini-project.\n- Perform a comprehensive review of all topics covered.\n- Assess overall beginner proficiency.\n\nTime Allocation:\n- 00:00 - 00:15 (15 mins): Planning a mini-project layout combining Routing and Redux.\n- 00:15 - 01:05 (50 mins): Practical capstone exercise (A protected dashboard route with Redux state).\n- 01:05 - 01:30 (25 mins): Final self-assessment, Q&A review, and wrap-up.\n\nPractical Exercise:\n- Build a mini app with two routes: Login page and Dashboard page.\n- Use Redux to store user login status. Use React Router to restrict access to the Dashboard if the user is not logged in. Use useEffect to handle side effects.\n\nRevision & Self-Assessment:\n- Review notes from Days 1 through 4.\n- Complete self-assessment: Are you confident implementing useState, Routes, and Redux slices independently?"
}
```

StudyPlan count after preview: **0**

### 4. Regenerate (second preview)

```http
POST /api/plans/preview
{
  "goalId": "6b2a14c7be3b8ce0cd276c20"
}
```

**HTTP 200**

```json
{
  "goalId": "6b2a14c7be3b8ce0cd276c20",
  "days": 5,
  "availableHours": 7.5,
  "goalVersion": "2026-12-22T06:12:23.549Z",
  "generatedPlan": "STUDYPILOT AI - PERSONALIZED STUDY PLAN\n\nSubject: React\nCurrent Proficiency: Beginner\nTotal Duration: 5 Days\nDaily Commitment: 1.5 Hours\nTotal Available Hours: 7.5 Hours\nDeadline: 2026-12-26\n\n--------------------------------------------------\n\nDAY 1: React Hooks (Basics & useState/useEffect)\nTotal Time: 1.5 Hours\nPriority: High\n\nLearning Objectives:\n- Understand what React Hooks are and why they are used.\n- Master useState for local component state management.\n- Understand useEffect for handling side effects.\n\nSchedule:\n- 00:00 - 00:20 (20 mins): Introduction to Hooks. Read documentation and conceptual overview of functional components vs. hooks.\n- 00:20 - 00:50 (30 mins): Deep dive into useState. Learn syntax, state updates, and working with arrays/objects in state.\n- 00:50 - 01:20 (30 mins): Deep dive into useEffect. Learn dependency arrays, mounting, updating, and cleanup phases.\n- 01:20 - 01:35 (15 mins): Practical Exercise. Build a simple counter with step increments and a timer component using useEffect.\n- 01:35 - 01:45 (10 mins): Day 1 Revision & Self-Assessment. Quiz yourself on dependency array rules and state immutability.\n\n--------------------------------------------------\n\nDAY 2: Advanced Hooks (useContext & useReducer)\nTotal Time: 1.5 Hours\nPriority: High\n\nLearning Objectives:\n- Learn how to manage global state without prop drilling using useContext.\n- Understand complex state logic transitions using useReducer.\n\nSchedule:\n- 00:00 - 00:20 (20 mins): Conceptual overview of prop drilling and when to use Context API vs Redux.\n- 00:20 - 00:50 (30 mins): Mastering useContext. Create a theme toggle or user authentication context.\n- 00:50 - 01:15 (25 mins): Mastering useReducer. Learn actions, dispatch, and reducer function structures.\n- 01:15 - 01:35 (20 mins): Practical Exercise. Combine useContext and useReducer to build a small shopping cart state manager.\n- 01:35 - 01:45 (10 mins): Day 2 Revision & Self-Assessment. Review the differences between useState and useReducer.\n\n--------------------------------------------------\n\nDAY 3: React Routing (React Router v6 Basics)\nTotal Time: 1.5 Hours\nPriority: Medium\n\nLearning Objectives:\n- Understand Single Page Application (SPA) routing concepts.\n- Learn setup and configuration of React Router v6.\n- Implement navigation, dynamic routes, and URL parameters.\n\nSchedule:\n- 00:00 - 00:20 (20 mins): Introduction to React Router. Install package and understand BrowserRouter, Routes, and Route.\n- 00:20 - 00:50 (30 mins): Navigation and Layouts. Learn Link, NavLink, and nested layouts using Outlet.\n- 00:50 - 01:15 (25 mins): Dynamic Routes & Parameters. Learn useParams and useNavigate hooks.\n- 01:15 - 01:35 (20 mins): Practical Exercise. Create a multi-page mock portfolio site with Home, About, and a dynamic Project Detail page.\n- 01:35 - 01:45 (10 mins): Day 3 Revision & Self-Assessment. Test route navigation logic and parameter extraction.\n\n--------------------------------------------------\n\nDAY 4: Redux Toolkit (State Management Foundation)\nTotal Time: 1.5 Hours\nPriority: High\n\nLearning Objectives:\n- Understand global state architecture with Redux Toolkit (RTK).\n- Learn Store configuration, Slices, and Reducers.\n- Connect React components to the Redux store using useSelector and useDispatch.\n\nSchedule:\n- 00:00 - 00:25 (25 mins): Introduction to Redux concepts (Store, Actions, Slices) and why Redux Toolkit simplifies vanilla Redux.\n- 00:25 - 00:55 (30 mins): Creating a Slice. Write initial state, reducers, and export actions. Configure the global store.\n- 00:55 - 01:20 (25 mins): Connecting to React. Use useSelector to read state and useDispatch to trigger actions inside a component.\n- 01:20 - 01:35 (15 mins): Practical Exercise. Build a simple Todo list managed entirely through a Redux Toolkit slice.\n- 01:35 - 01:45 (10 mins): Day 4 Revision & Self-Assessment. Trace the data flow cycle from dispatching an action to UI update.\n\n--------------------------------------------------\n\nDAY 5: Integration, Revision & Comprehensive Practice\nTotal Time: 1.5 Hours\nPriority: High\n\nLearning Objectives:\n- Integrate Hooks, Routing, and Redux into a cohesive mental model.\n- Identify weak areas through a final self-assessment project.\n\nSchedule:\n- 00:00 - 00:30 (30 mins): Comprehensive Revision. Review core concepts of Hooks (Day 1-2), Routing (Day 3), and Redux Toolkit (Day 4).\n- 00:30 - 01:20 (50 mins): Capstone Practical Exercise. Build a mini-application (e.g., a mini e-commerce product catalog with Routing for pages, Redux for cart management, and Custom Hooks for fetching data).\n- 01:20 - 01:30 (10 mins): Final Self-Assessment. Evaluate your confidence level across all three topics and list areas for future practice.\n\n--------------------------------------------------\nEnd of Study Plan. Good luck with your React mastery!"
}
```

StudyPlan count after regenerate: **0**

### 5. Invalid goal ID -> 400

```http
POST /api/plans/preview
{
  "goalId": "abc"
}
```

**HTTP 400**

```json
{
  "error": "A valid goal ID is required"
}
```

### 6. Unknown goal ID -> 404

```http
POST /api/plans/preview
{
  "goalId": "0123456789abcdef01234567"
}
```

**HTTP 404**

```json
{
  "error": "Study goal not found"
}
```

### 7. Create a goal whose deadline has passed

```http
POST /api/goals
{
  "subject": "Old exam",
  "topics": [
    "Revision"
  ],
  "deadline": "2026-12-20",
  "hoursPerDay": 1
}
```

**HTTP 201**

```json
{
  "owner": "6b2a14c7be3b8ce0cd276c1b",
  "subject": "Old exam",
  "topics": [
    "Revision"
  ],
  "deadline": "2026-12-20T00:00:00.000Z",
  "hoursPerDay": 1,
  "proficiency": "Beginner",
  "status": "active",
  "_id": "6b2a14e4be3b8ce0cd276c2f",
  "createdAt": "2026-12-22T06:12:52.975Z",
  "updatedAt": "2026-12-22T06:12:52.975Z",
  "__v": 0
}
```

### 8. Past deadline -> 400, no model invocation

```http
POST /api/plans/preview
{
  "goalId": "6b2a14e4be3b8ce0cd276c2f"
}
```

**HTTP 400**

```json
{
  "error": "Study goal deadline has already passed"
}
```

### 9. Create a goal 41 days away

```http
POST /api/goals
{
  "subject": "Long course",
  "topics": [
    "Everything"
  ],
  "deadline": "2027-01-31",
  "hoursPerDay": 1
}
```

**HTTP 201**

```json
{
  "owner": "6b2a14c7be3b8ce0cd276c1b",
  "subject": "Long course",
  "topics": [
    "Everything"
  ],
  "deadline": "2027-01-31T00:00:00.000Z",
  "hoursPerDay": 1,
  "proficiency": "Beginner",
  "status": "active",
  "_id": "6b2a14e5be3b8ce0cd276c36",
  "createdAt": "2026-12-22T06:12:53.036Z",
  "updatedAt": "2026-12-22T06:12:53.036Z",
  "__v": 0
}
```

### 10. Over 30 days -> 400, no model invocation

```http
POST /api/plans/preview
{
  "goalId": "6b2a14e5be3b8ce0cd276c36"
}
```

**HTTP 400**

```json
{
  "error": "AI plans currently support up to 30 days"
}
```

### 11. Create a goal due today

```http
POST /api/goals
{
  "subject": "JavaScript basics",
  "topics": [
    "Closures"
  ],
  "deadline": "2026-12-22",
  "hoursPerDay": 2
}
```

**HTTP 201**

```json
{
  "owner": "6b2a14c7be3b8ce0cd276c1b",
  "subject": "JavaScript basics",
  "topics": [
    "Closures"
  ],
  "deadline": "2026-12-22T00:00:00.000Z",
  "hoursPerDay": 2,
  "proficiency": "Beginner",
  "status": "active",
  "_id": "6b2a14e5be3b8ce0cd276c3d",
  "createdAt": "2026-12-22T06:12:53.094Z",
  "updatedAt": "2026-12-22T06:12:53.094Z",
  "__v": 0
}
```

### 12. Deadline today -> one-day plan

```http
POST /api/plans/preview
{
  "goalId": "6b2a14e5be3b8ce0cd276c3d"
}
```

**HTTP 200**

```json
{
  "goalId": "6b2a14e5be3b8ce0cd276c3d",
  "days": 1,
  "availableHours": 2,
  "goalVersion": "2026-12-22T06:12:53.094Z",
  "generatedPlan": "STUDYPILOT AI - PERSONALIZED STUDY PLAN\n\nSubject: JavaScript Basics (Closures)\nDeadline: 2026-12-22\nTotal Available Hours: 2\nCurrent Proficiency: Beginner\n\n---\n\nDAY 1 (TODAY)\n\nTotal Allocated Time: 2 Hours\nFocus: Understanding and implementing JavaScript Closures from scratch.\n\nLearning Objectives:\n- Define what a closure is in JavaScript.\n- Understand lexical scope and how inner functions access outer variables.\n- Write a basic working example of a closure.\n- Identify practical use cases (e.g., data privacy/encapsulation).\n\nSchedule Breakdown:\n\n0:00 - 0:30 | Core Concept Introduction & Lexical Scope\n- Activity: Read beginner-friendly explanations and view code examples of lexical scope.\n- Details: Understand that an inner function always has access to the variables and parameters of its outer function, even after the outer function has returned.\n\n0:30 - 1:00 | Deep Dive into Closures\n- Activity: Study how closures work under the hood.\n- Details: Focus on why closures are created, how state is preserved between function calls, and common syntax patterns.\n\n1:00 - 1:30 | Practical Exercises\n- Activity: Hands-on coding.\n- Details: \n  1. Write a function `createCounter()` that uses a closure to maintain a private count variable with `increment()` and `getCount()` methods.\n  2. Write a greeting generator function that uses a closure to remember a specific name prefix.\n\n1:30 - 1:45 | Revision Session\n- Activity: Code review and concept reinforcement.\n- Details: Trace through the execution of your practical exercises line-by-line. Explain out loud why the inner function retains access to the outer scope.\n\n1:45 - 2:00 | Self-Assessment\n- Activity: Knowledge check.\n- Details: Write a short paragraph in your own words explaining what a closure is and why it is useful, without looking at your notes. Test your code one final time to ensure no syntax errors.\n\n---\nEnd of Study Plan. Good luck with your JavaScript journey!"
}
```

### 13. Confirm with blank text -> 400

```http
POST /api/plans/confirm
{
  "goalId": "6b2a14c7be3b8ce0cd276c20",
  "goalVersion": "2026-12-22T06:12:23.549Z",
  "generatedPlan": "   "
}
```

**HTTP 400**

```json
{
  "error": "Provide goalVersion and a non-blank plan of at most 50000 characters"
}
```

### 14. Confirm the approved preview (request #4's text) -> 201

```http
POST /api/plans/confirm
{ "goalId": "6b2a14c7be3b8ce0cd276c20", "goalVersion": "2026-12-22T06:12:23.549Z", "generatedPlan": "<text from request #4>" }
```

**HTTP 201**

```json
{
  "_id": "6b2a14f4be3b8ce0cd276c47",
  "goalId": "6b2a14c7be3b8ce0cd276c20",
  "source": "ai",
  "title": "AI Study Plan: React",
  "generatedPlan": "STUDYPILOT AI - PERSONALIZED STUDY PLAN\n\nSubject: React\nCurrent Proficiency: Beginner\nTotal Duration: 5 Days\nDaily Commitment: 1.5 Hours\nTotal Available Hours: 7.5 Hours\nDeadline: 2026-12-26\n\n--------…"
}
```

StudyPlan count after confirm: **1**

### 15. Edit the goal after the preview (hoursPerDay 1.5 -> 2)

```http
PATCH /api/goals/6b2a14c7be3b8ce0cd276c20
{
  "hoursPerDay": 2
}
```

**HTTP 200**

```json
{
  "_id": "6b2a14c7be3b8ce0cd276c20",
  "owner": "6b2a14c7be3b8ce0cd276c1b",
  "subject": "React",
  "topics": [
    "Hooks",
    "Routing",
    "Redux"
  ],
  "deadline": "2026-12-26T00:00:00.000Z",
  "hoursPerDay": 2,
  "proficiency": "Beginner",
  "status": "active",
  "createdAt": "2026-12-22T06:12:23.549Z",
  "updatedAt": "2026-12-22T06:13:08.840Z",
  "__v": 0
}
```

### 16. Confirm the old preview again -> 409 (stale)

**HTTP 409**

```json
{
  "error": "This goal changed after the preview. Generate a new preview."
}
```

StudyPlan count after stale confirm: **1**

### 17. Provider failure -> 502, nothing saved

Server restarted with `GEMINI_MODEL=nonexistent-model-for-failure-test` so the real Gemini API rejects the call.

StudyPlan count before: **1**

### Preview with failing provider

```http
POST /api/plans/preview
{
  "goalId": "6b2a14c7be3b8ce0cd276c20"
}
```

**HTTP 502**

```json
{
  "error": "AI service could not generate a plan. Try again."
}
```

StudyPlan count after: **1**

### Saved plan in MongoDB (mongosh, plan text truncated)

```json
[
  {
    "_id": "6b2a14f4be3b8ce0cd276c47",
    "goalId": "6b2a14c7be3b8ce0cd276c20",
    "title": "AI Study Plan: React",
    "source": "ai",
    "createdAt": "2026-12-22T06:13:08.560Z",
    "generatedPlan": "STUDYPILOT AI - PERSONALIZED STUDY PLAN\n\nSubject: React\nCurrent Proficiency: Beginner\nTotal Duration: 5 Days\nDaily Commi"
  }
]
```

Empty model answer -> 502 with no saved plan is covered by the stubbed-model test in `server/test/plan.test.js` (see [unit-tests.txt](unit-tests.txt)), because a real model cannot be forced to return empty text.
