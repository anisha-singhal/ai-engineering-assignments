# Milestone 3 — Map keyed by conversation ID (MEMORY_MODE=map, final)

Real requests, 2026-12-22, gemini-2.5-flash. Model inputs: [terminal-stage3-map.txt](terminal-stage3-map.txt). Synthetic data.

### 1. Chat A: preference JavaScript

```http
POST /api/tutor/chat
{
  "conversationId": "chat-a",
  "prompt": "My preferred language is JavaScript."
}
```

**HTTP 200**

```json
{
  "conversationId": "chat-a",
  "response": "Got it! JavaScript is a fantastic language to start with. \n\nWhenever you're ready, let me know what you'd like to learn first—whether it's variables, functions, loops, or something else entirely. We'll take it step by step!"
}
```

### 2. Chat B: preference Python

```http
POST /api/tutor/chat
{
  "conversationId": "chat-b",
  "prompt": "My preferred language is Python."
}
```

**HTTP 200**

```json
{
  "conversationId": "chat-b",
  "response": "Got it! Python is a fantastic language to start with because it reads a lot like plain English. \n\nWhenever you are ready, let me know what you'd like to learn first—like how to print messages, store data in variables, or write your very first function!"
}
```

### 3. Chat A: which language? -> JavaScript

```http
POST /api/tutor/chat
{
  "conversationId": "chat-a",
  "prompt": "Which language do I prefer?"
}
```

**HTTP 200**

```json
{
  "conversationId": "chat-a",
  "response": "You prefer JavaScript!"
}
```

### 4. Chat B: which language? -> Python (no A history)

```http
POST /api/tutor/chat
{
  "conversationId": "chat-b",
  "prompt": "Which language do I prefer?"
}
```

**HTTP 200**

```json
{
  "conversationId": "chat-b",
  "response": "You prefer Python!"
}
```

### 5. Chat A: closure example

```http
POST /api/tutor/chat
{
  "conversationId": "chat-a",
  "prompt": "I am a beginner learning closures. Explain with a small example."
}
```

**HTTP 200**

```json
{
  "conversationId": "chat-a",
  "response": "A **closure** is a function that \"remembers\" the variables around it, even after the outer function has finished running. \n\nThink of it like a backpack the inner function carries around with it.\n\nHere is a small example:\n\n```javascript\nfunction createGreeter(name) {\n  // 'name' is in the outer function\n  return function() {\n    console.log(\"Hello, \" + name);\n  };\n}\n\nconst sayHelloToAlice = createGreeter(\"Alice\");\n\nsayHelloToAlice(); // Prints: Hello, Alice\n```\n\nEven though `createGreeter` has finished running, the inner function still remembers that `name` is `\"Alice\"`. That’s a closure!"
}
```

### 6. Chat A: simplify the previous example (uses previous assistant message)

```http
POST /api/tutor/chat
{
  "conversationId": "chat-a",
  "prompt": "Simplify the previous example even more."
}
```

**HTTP 200**

```json
{
  "conversationId": "chat-a",
  "response": "Here is a super simple closure:\n\n```javascript\nfunction outer() {\n  let message = \"Hi!\";\n  \n  return function inner() {\n    console.log(message);\n  };\n}\n\nconst myFunc = outer();\nmyFunc(); // Prints: Hi!\n```\n\nThe `inner` function is a closure because it remembers `message` from the `outer` function, even after `outer` is done!"
}
```

### 7. Clear chat A -> 204

```http
DELETE /api/tutor/conversations/chat-a
```

**HTTP 204**

```json
```

### 8. Chat A after clearing -> empty history

```http
POST /api/tutor/chat
{
  "conversationId": "chat-a",
  "prompt": "Which language do I prefer?"
}
```

**HTTP 200**

```json
{
  "conversationId": "chat-a",
  "response": "I don't have any information in our conversation history about which programming language you prefer. \n\nWhich language are you working with or thinking about learning? Let me know, and we can get started!"
}
```

### 9. Chat B after clearing A -> unaffected

```http
POST /api/tutor/chat
{
  "conversationId": "chat-b",
  "prompt": "Which language do I prefer?"
}
```

**HTTP 200**

```json
{
  "conversationId": "chat-b",
  "response": "You prefer Python!"
}
```

### 10. Missing conversationId -> 400

```http
POST /api/tutor/chat
{
  "prompt": "hi"
}
```

**HTTP 400**

```json
{
  "error": "conversationId must be 1-100 letters, digits, hyphens or underscores"
}
```

### 11. Empty prompt -> 400

```http
POST /api/tutor/chat
{
  "conversationId": "chat-a",
  "prompt": "   "
}
```

**HTTP 400**

```json
{
  "error": "prompt must be 1-4000 characters"
}
```

### 12. Invalid ID characters -> 400

```http
POST /api/tutor/chat
{
  "conversationId": "chat a/../x",
  "prompt": "hi"
}
```

**HTTP 400**

```json
{
  "error": "conversationId must be 1-100 letters, digits, hyphens or underscores"
}
```

## After restarting the backend

### 13. Chat B after restart -> Map history is gone

```http
POST /api/tutor/chat
{
  "conversationId": "chat-b",
  "prompt": "Which language do I prefer?"
}
```

**HTTP 200**

```json
{
  "conversationId": "chat-b",
  "response": "I don't have any information in our conversation history about which programming language you prefer. \n\nIf you'd like to tell me your favorite language, we can use it for our examples! Which one do you like working with?"
}
```

## Model failure

Server restarted with `GEMINI_MODEL=nonexistent-model-for-failure-test`. That the successful-turn history stays unchanged after a failure is checked in `test/memory.test.js` ("failed or empty model call leaves history unchanged"), because a restart with a broken model also empties the Map.

### 14. Provider failure -> 502

```http
POST /api/tutor/chat
{
  "conversationId": "chat-b",
  "prompt": "Which language do I prefer?"
}
```

**HTTP 502**

```json
{
  "error": "AI service failed. Your message was not saved; please retry."
}
```

