# Evidence — AI Career Research Assistant

Real requests against the local server, 2026-12-22. Model: gemini-2.5-flash.

**No Tavily API key was available when this evidence was captured.** The server was started with `TAVILY_API_KEY=invalid-key-to-simulate-search-failure`, so every search returns Tavily's real 401 error. This exercises validation and the *search failure* acceptance test. The four research scenarios (frontend, backend, AI engineer, different location) are listed at the end as **pending** until a real key is added.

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

### Pending — need a real Tavily key

These acceptance tests need live search and were **not run**. After adding `TAVILY_API_KEY` to `.env`, run them with the commands in the README and save the response plus the terminal trace (`[model -> tool call]` / `[tool result]` lines with URLs) here.

| Scenario | Request |
| --- | --- |
| Frontend role, React skills | `{"targetRole":"Frontend Developer","currentSkills":["HTML","CSS","JavaScript","React"],"experienceLevel":"Fresher","location":"India"}` |
| Backend role, Node.js skills | `{"targetRole":"Backend Developer","currentSkills":["JavaScript","Node.js","Express","MongoDB"],"experienceLevel":"Fresher","location":"India"}` |
| AI Engineer, no AI skills | `{"targetRole":"AI Engineer","currentSkills":[],"experienceLevel":"Fresher","location":"India"}` |
| Different target location | `{"targetRole":"Backend Developer","currentSkills":["JavaScript","Node.js"],"experienceLevel":"Fresher","location":"Berlin, Germany"}` |
| Bonus: weeksAvailable | `{"targetRole":"Frontend Developer","currentSkills":["JavaScript"],"experienceLevel":"Fresher","location":"India","weeksAvailable":6}` |
