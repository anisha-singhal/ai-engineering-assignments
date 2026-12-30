# Evidence — AI Career Research Assistant

Real requests against the local server, 2026-12-22. Model: gemini-2.5-flash.

**Sections 1–5 below were captured without a Tavily key** (validation and search-failure tests). The server was started with `TAVILY_API_KEY=invalid-key-to-simulate-search-failure`, so every search returns Tavily's real 401 error. This exercises validation and the *search failure* acceptance test. The four research scenarios (frontend, backend, AI engineer, different location) were run later with a real key; see *Live search runs* at the end.

### 1. Missing target role -> 400 (no model call)

```http
POST /career/analyze
{
  "currentSkills": [
    "JavaScript"
  ],
  "experienceLevel": "Fresher",
  "location": "India"
}
```

**HTTP 400**

```json
{
  "error": "Non-empty string required for: targetRole"
}
```

### 2. currentSkills not an array -> 400

```http
POST /career/analyze
{
  "targetRole": "Backend Developer",
  "currentSkills": "JavaScript, Node.js",
  "experienceLevel": "Fresher",
  "location": "India"
}
```

**HTTP 400**

```json
{
  "error": "currentSkills must be an array of non-empty strings (an empty array is allowed)"
}
```

### 3. currentSkills contains a non-string -> 400

```http
POST /career/analyze
{
  "targetRole": "Backend Developer",
  "currentSkills": [
    "JavaScript",
    42
  ],
  "experienceLevel": "Fresher",
  "location": "India"
}
```

**HTTP 400**

```json
{
  "error": "currentSkills must be an array of non-empty strings (an empty array is allowed)"
}
```

### 4. Bonus: invalid weeksAvailable -> 400

```http
POST /career/analyze
{
  "targetRole": "Backend Developer",
  "currentSkills": [],
  "experienceLevel": "Fresher",
  "location": "India",
  "weeksAvailable": 0
}
```

**HTTP 400**

```json
{
  "error": "weeksAvailable must be an integer from 1 to 12 when provided"
}
```

### 5. Search failure (invalid Tavily key) -> clear error, no invented evidence

```http
POST /career/analyze
{
  "targetRole": "Backend Developer",
  "currentSkills": [
    "JavaScript",
    "Node.js",
    "Express",
    "MongoDB"
  ],
  "experienceLevel": "Fresher",
  "location": "India"
}
```

**HTTP 502**

```json
{
  "error": "Web search failed or returned no results, so no grounded market analysis could be produced. Try again later."
}
```

## Live search runs (real Tavily key), 2026-12-30

Server trace with tool calls and result URLs: `evidence/terminal-log-live.txt`.

### L1. Frontend role, React skills

```http
POST /career/analyze
{
  "targetRole": "Frontend Developer",
  "currentSkills": [
    "HTML",
    "CSS",
    "JavaScript",
    "React"
  ],
  "experienceLevel": "Fresher",
  "location": "India"
}
```

**HTTP 200**

1. Current market requirements (from search)
Based on current job market data and fresher openings for Frontend Developers in India, employers consistently look for:
- Core Foundations: Strong command of semantic HTML5, CSS3 (Flexbox, Grid, responsive design), and modern JavaScript ES6+ (arrow functions, array methods, async/await, closures, and the event loop).
- Framework Expertise: React is the most dominant framework requested across fresher listings, with expectations around hooks (useState, useEffect), component lifecycles, and routing.
- Tooling & Version Control: Git and GitHub workflows (commits, pull requests, clear READMEs) and browser developer tools.
- Ecosystem Add-ons: Growing expectations for TypeScript basics, utility CSS frameworks like Tailwind CSS, API integration (fetching REST endpoints), and deployment platforms like Vercel or Netlify.
- Verification Signals: A strong GitHub profile, live deployed projects, and structured portfolios carry immense weight for fresher screening.

2. Your existing strengths
You already possess the core foundational stack that puts you past the absolute starting line:
- HTML & CSS: Basic page structure and layout styling.
- JavaScript: The essential scripting language for web behavior.
- React: Familiarity with the most heavily demanded framework in the Indian job market.

3. Skill gaps and priorities
To transition from a basic skill set to an interview-ready fresher profile, focus on closing these specific gaps:
- Advanced JavaScript & Internals: Move beyond syntax to understanding closures, the event loop, and asynchronous JavaScript handling.
- TypeScript: Essential for modern React codebases and frequently tested in live coding rounds.
- State Management & Routing: Moving beyond simple component state to multi-page routing and global state handling (Context API / Redux Toolkit).
- Engineering Tooling: Standardizing Git workflows, writing clean READMEs, and deploying apps to production (Vercel/Netlify).

4. 4-week learning roadmap
- Week 1: JavaScript Deep Dive & ES6+ Mastery
  - Focus: Closures, event loop, promises, async/await, array higher-order methods (.map, .filter, .reduce), and DOM manipulation edge cases.
  - Action: Solve 10-15 JavaScript coding problems focusing on logic and native ES6 features.
- Week 2: TypeScript & Modern React Patterns
  - Focus: Introduction to TypeScript (interfaces, types, generics, props typing) and advanced React hooks (custom hooks, useMemo, useCallback, useContext).
  - Action: Convert a prior JavaScript/React mini-project into TypeScript.
- Week 3: Routing, API Integration & State Management
  - Focus: Implementing React Router for multi-page apps, handling loading/error states for REST API fetches, and basic state management.
  - Action: Build a functional CRUD application that consumes a public API (e.g., Weather or E-commerce product catalog).
- Week 4: Production Polish, Testing & Deployment
  - Focus: Responsive design check (Flexbox/Grid), adding Tailwind CSS for styling efficiency, writing a clean GitHub README, and deploying via Vercel or Netlify.
  - Action: Finalize, test, and deploy your capstone project, linking it prominently on your resume and GitHub profile.

5. Project recommendations
- Project 1: Dynamic E-Commerce Product Store & Filter
  - Description: A responsive product listing application fetching data from a public mock API. Features include search bars, category multi-filtering, sorting, and a shopping cart with local storage persistence built using React and TypeScript.
- Project 2: Dashboard Analytics App with API Integration
  - Description: A multi-page dashboard application using React Router. It fetches real-time or mock metrics data, visualizes it with lightweight charts, and features dark/light mode toggle backed by Context API and Tailwind CSS. Deployed live on Vercel.

6. Sources (URLs actually retrieved)
- https://resumepakad.me/blog/frontend-developer-skills-for-freshers
- https://academy.kspl.tech/skills/frontend-developer
- https://myinternships.in/it-jobs/frontend-developer-jobs-in-india
- https://studojo.com/reports/frontend-developer-jobs-for-freshers-india-2026
- https://jobs.dailypharmajobs.in/razorpay-recruitment-2026-frontend-engineer-bangalore

### L2. Backend role, Node.js skills

```http
POST /career/analyze
{
  "targetRole": "Backend Developer",
  "currentSkills": [
    "JavaScript",
    "Node.js",
    "Express",
    "MongoDB"
  ],
  "experienceLevel": "Fresher",
  "location": "India"
}
```

**HTTP 200**

1. Current market requirements (from search)
Based on recent job listings for Junior / Fresher Backend Developer roles in India focusing on the Node.js ecosystem, employers frequently require:
- Core Technical Stack: Node.js, Express.js, JavaScript (ES6+), and NoSQL databases like MongoDB (with Mongoose).
- API Development & Architecture: Designing, building, and documenting secure RESTful APIs.
- Authentication & Security: Implementation of JSON Web Tokens (JWT), role-based access control (RBAC), and secure middleware practices.
- Version Control & Collaboration: Working proficiency with Git version control workflows.
- Additional/Bonus Skills mentioned in fresher or junior postings: TypeScript, SQL basics, Docker, Redis, and deployment basics.

2. Your existing strengths
Your current profile aligns very well with the foundational tech stack demanded by the market:
- JavaScript (ES6+) fundamentals
- Node.js runtime environment
- Express.js framework for routing and middleware
- MongoDB database management

3. Skill gaps and priorities
To bridge the gap from your current profile to competitive junior backend candidate standards, focus on these priorities:
- High Priority: Authentication (JWT, hashing passwords with bcrypt) and secure API patterns.
- High Priority: Git and GitHub version control workflow (branching, commits, pull requests).
- Medium Priority: Basic validation (e.g., Joi or express-validator) and error handling middleware.
- Medium Priority: Introduction to TypeScript or relational databases (SQL) as secondary advantages.

4. 4-week learning roadmap
- Week 1: Git, GitHub, and Advanced Express Architecture
  - Focus: Set up Git workflows, repository management, and structure an Express project cleanly using an MVC (Model-View-Controller) architecture pattern rather than keeping everything in one file.
- Week 2: Security, Authentication, and Authorization
  - Focus: Implement user registration and login endpoints. Learn password hashing with bcrypt and session/state management using JSON Web Tokens (JWT) and secure middleware.
- Week 3: Data Validation, Error Handling, and Mongoose Modeling
  - Focus: Add robust request validation using libraries like Joi or express-validator, implement centralized error-handling middleware, and design relational references (populate) in MongoDB/Mongoose.
- Week 4: API Testing, Documentation, and Deployment
  - Focus: Test endpoints using Postman, write basic documentation, and deploy your backend service to a free cloud platform like Render or Railway connected to a cloud MongoDB instance (MongoDB Atlas).

5. Project recommendations
- Project 1: Secure Task Manager / Notes API with User Auth
  - Description: Build a backend API where users can sign up, log in securely with JWT, and perform CRUD operations on private notes or tasks. 
  - Why it helps: Directly hits the core market expectations of Express routing, MongoDB integration, and JWT authentication.
- Project 2: E-Commerce Product & Inventory Backend Service
  - Description: Create an API that supports user roles (Customer vs. Admin), product catalog filtering/pagination, and an order management workflow.
  - Why it helps: Demonstrates advanced database querying, middleware design, and role-based access control (RBAC).

6. Sources
- https://www.jobleads.com/in/job/junior-backend-developer-node-js--india--ed78a9858262f9f81929257244d20f0bf
- https://careerscan.in/jobs/backend-developer-node-js-express-muhgh2bt-80416-e080
- https://www.shine.com/jobs/backend-developer-nodejs-mongodb/arihant-capital-markets-ltd/18400064
- https://www.placementindia.com/job-search/mongodb-fresher-jobs.htm
- https://talentoindia.com/jobs/nexus-tech-edge-nodejs-developer

### L3. AI Engineer, no AI skills

```http
POST /career/analyze
{
  "targetRole": "AI Engineer",
  "currentSkills": [],
  "experienceLevel": "Fresher",
  "location": "India"
}
```

**HTTP 200**

1. Current market requirements (from search)
Based on current job market data for AI Engineers in India, hiring requirements heavily emphasize a mix of foundational software engineering and specialized artificial intelligence tooling. 
- Programming and Core Tools: Python is mandatory (cited in ~71% of requirements), alongside SQL/PostgreSQL, Git, Linux, and RESTful API development (using frameworks like FastAPI).
- Generative AI & LLM Architecture: High demand for working knowledge of orchestration frameworks like LangChain, LlamaIndex, and CrewAI. 
- Data & Vector Handling: Requirements frequently include Retrieval-Augmented Generation (RAG) pipelines, document chunking, embeddings generation, and vector database management (ChromaDB, Pinecone, Qdrant, FAISS).
- Traditional ML & Math Fundamentals: Core machine learning concepts, data preprocessing, and familiarity with deep learning libraries (TensorFlow or PyTorch) are cited as foundational baselines.

2. Your existing strengths
- Experience Level: Fresher
- Current Skills: None listed (Starting fresh from the ground up allows for an unhindered focus on modern, application-layer AI engineering stacks).

3. Skill gaps and priorities
Because you are beginning with an empty skill set, your primary gaps span the entire required stack. To become competitive for entry-level AI Engineer roles, your priorities should be:
- Priority 1: Python programming, data handling (NumPy/Pandas), and basic SQL/databases.
- Priority 2: Core Machine Learning libraries and basic API development (FastAPI).
- Priority 3: Modern Generative AI tooling, including prompt engineering, LLM integration, LangChain, and RAG pipelines with vector databases.
- Priority 4: Developer tooling such as Git and containerization basics.

4. 4-week learning roadmap
- Week 1: Python Foundations and Data Handling
  - Focus: Master core Python syntax, data structures, error handling, and asynchronous patterns. Learn basic data manipulation libraries like NumPy and Pandas, and review basic SQL querying.
- Week 2: APIs, Version Control, and Traditional ML Basics
  - Focus: Learn how to build simple REST APIs using FastAPI. Set up Git and GitHub for version control. Understand foundational machine learning concepts and supervised/unsupervised learning workflows using Scikit-Learn.
- Week 3: Large Language Models and Prompt Engineering
  - Focus: Understand how LLM APIs work (e.g., OpenAI, open-source models via Hugging Face). Practice advanced prompt engineering, output formatting, and cost/latency management.
- Week 4: Generative AI Frameworks and RAG Pipelines
  - Focus: Build Retrieval-Augmented Generation (RAG) workflows. Learn document loading, chunking, embeddings generation, and connect them to a vector database (such as ChromaDB or Pinecone) using orchestration frameworks like LangChain or LlamaIndex.

5. Project recommendations
- Project 1: Full-Stack RAG Q&A Application
  - Description: Build an application that ingests a custom set of PDF documents (e.g., company manuals or textbooks), chunks and embeds them into a vector database (ChromaDB), and uses LangChain to answer user queries accurately based strictly on those documents. Wrap it in a clean FastAPI backend.
- Project 2: AI-Powered Autonomous Agent Workflow
  - Description: Create a simple multi-step agent using CrewAI or basic ReAct loops that takes a user prompt, decides whether it needs to search the web or query a SQL database, executes the tool, and synthesizes a final structured report.

6. Sources (URLs actually retrieved)
- https://www.atozcontentsharing.com/ai-jobs-in-india-2026-freshers
- https://aiiispune.org/blogs/how-ai-engineers-are-hired-india-2026
- https://rezifi.com/blog/how-to-get-an-ai-job-as-a-fresher-in-india
- https://wininlifeacademy.com/ai-jobs-for-freshers-in-india
- https://faceprep.in/article/ai-engineer-vs-data-scientist-vs-ml-engineer-indian-fresher-2026

### L4. Different target location

```http
POST /career/analyze
{
  "targetRole": "Backend Developer",
  "currentSkills": [
    "JavaScript",
    "Node.js"
  ],
  "experienceLevel": "Fresher",
  "location": "Berlin, Germany"
}
```

**HTTP 200**

1. Current market requirements (from search)
Based on recent job listings for junior and entry-level backend developer roles in Berlin, employers frequently look for:
- Core programming proficiency in backend languages, prominently including Node.js (JavaScript), Python, Java, or .NET/C#.
- Database management skills covering relational databases (such as PostgreSQL, MySQL) and familiarity with NoSQL options (such as MongoDB).
- Ability to design, build, test, and consume RESTful APIs using tools like Postman, Swagger, or OpenAPI.
- Version control tools, primarily Git, for collaborative software development.
- Foundational knowledge of cloud environments, containerization tools like Docker, and cloud platforms like AWS.
- General software engineering concepts including agile methodologies, clean architecture, and basic logging or monitoring practices.

2. Your existing strengths
- JavaScript: Gives you a solid baseline for working with modern web technologies and full-stack environments.
- Node.js: Directly aligns with market listings looking for JavaScript-based backend development.

3. Skill gaps and priorities
- Databases: You need hands-on experience connecting Node.js applications to databases, specifically relational SQL databases (PostgreSQL/MySQL) and non-relational ones (MongoDB).
- API Design & Testing: Formalizing how to structure REST APIs (HTTP verbs, proper status codes, routing) and testing them using tools like Postman.
- Containerization & Deployment: Learning the basics of Docker and cloud environments (such as AWS) to containerize and run backend services.
- Version Control: Standardizing Git workflows for collaborative projects.

4. 4-week learning roadmap
- Week 1: REST API Development with Node.js & Express
  - Focus on setting up an Express server, structuring clean routing, implementing request/response handling, proper HTTP status codes, and testing endpoints via Postman or OpenAPI.
- Week 2: Database Integration (SQL & NoSQL)
  - Learn to integrate PostgreSQL or MongoDB with Node.js using an ORM/ODM (like Mongoose or Prisma), performing basic CRUD operations, and handling database schemas.
- Week 3: Authentication, Security & Error Handling
  - Implement environment variables, input validation, proper error-handling middleware, and authentication workflows (such as JWT or session-based auth).
- Week 4: Containerization and Version Control Essentials
  - Learn basic Git branching and collaboration workflows, write a Dockerfile to containerize your Node.js application, and run it locally in a container environment.

5. Project recommendations
- Project 1: Task Management REST API
  - Build a secure backend API using Node.js, Express, and MongoDB or PostgreSQL. Include user authentication (JWT), input validation, complete CRUD routes for tasks, and document the endpoints with Postman/Swagger.
- Project 2: Containerized E-Commerce Backend Service
  - Create a backend service for a simple storefront (products, categories, orders) connected to a database, and package the entire app inside a Docker container so it can be spun up seamlessly with a single command.

6. Sources
- https://de.linkedin.com/jobs/view/junior-backend-developer-m-w-d-at-freiheit-software-4344442333
- https://internshala.com/fresher-jobs/information-technology-jobs-in-berlin/work-from-home/page-2
- https://de.indeed.com/q-junior-backend-developer-english-l-berlin-jobs.html
- https://www.stepstone.de/jobs/junior-backend-developer/in-berlin
- https://de.indeed.com/q-junior-backend-developer-l-berlin-jobs.html

### L5. Bonus: weeksAvailable

```http
POST /career/analyze
{
  "targetRole": "Frontend Developer",
  "currentSkills": [
    "JavaScript"
  ],
  "experienceLevel": "Fresher",
  "location": "India",
  "weeksAvailable": 6
}
```

**HTTP 200**

1. Current market requirements (from search)
Based on current job listings and recruitment data for fresher Frontend Developers in India, employers consistently look for the following core skills:
- HTML5 and CSS3 (including Flexbox, Grid, semantic markup, and responsive design)
- JavaScript ES6+ (DOM manipulation, event handling, asynchronous JavaScript with promises and async/await, and deep understanding of JS fundamentals/internals)
- Modern Frontend Frameworks (React is dominant, frequently requested alongside Next.js or alternatives like Angular)
- Version Control (Git and GitHub: commits, branches, pull requests, and README documentation)
- API Integration (Calling REST APIs and handling JSON data using fetch or axios)
- Additional tools and practices: Tailwind CSS or CSS frameworks, Chrome DevTools, basic deployment (Vercel, Netlify), and demonstrable live projects via a portfolio or GitHub profile.

2. Your existing strengths
- JavaScript: You already possess foundational knowledge in JavaScript, which is cited as the single most critical and heavily tested skill across entry-level frontend listings.

3. Skill gaps and priorities
- HTML5, CSS3, & Responsive Design: Missing from your current skill set; required to build layouts and pass machine-coding rounds without relying entirely on UI libraries.
- Frontend Framework (React): Essential for the vast majority of Indian fresher frontend roles.
- Version Control (Git & GitHub): Needed to track code and showcase your projects to recruiters.
- API Integration: Required for building dynamic applications that fetch real-time data.

4. 6-week learning roadmap
- Week 1: HTML5, CSS3 & Responsive Design (Semantic tags, Flexbox, CSS Grid, media queries, and mobile-first layouts).
- Week 2: Advanced JavaScript ES6+ & DOM Manipulation (Arrow functions, array methods like map/filter/reduce, closures, event listeners, fetch API, and async/await).
- Week 3: Git, GitHub & Tooling (Git commands, branching workflows, GitHub repository setup, package managers, and using Chrome DevTools).
- Week 4: Introduction to React (Components, props, state management using useState, and side effects using useEffect).
- Week 5: React Routing & API Integration (React Router for multi-page behavior, fetching data from public APIs, handling loading/error states).
- Week 6: Portfolio Polish & Deployment (Building a responsive UI, deploying to Vercel/Netlify, and writing clear README files for your GitHub portfolio).

5. Project recommendations
- Project 1 (Weather or Recipe Search App): A single-page application built with JavaScript that fetches data from a public REST API, displays search results dynamically, and handles loading/error states.
- Project 2 (Personal Portfolio & React Task Tracker): A React-based task management app featuring component modularity, local storage state persistence, and client-side routing, deployed live on Vercel with your projects linked in a clean GitHub repository.

6. Sources (URLs actually retrieved)
- https://resumepakad.me/blog/frontend-developer-skills-for-freshers
- https://academy.kspl.tech/skills/frontend-developer
- https://myinternships.in/it-jobs/frontend-developer-jobs-in-india
- https://studojo.com/reports/frontend-developer-jobs-for-freshers-india-2026
- https://jobs.dailypharmajobs.in/razorpay-recruitment-2026-frontend-engineer-bangalore
