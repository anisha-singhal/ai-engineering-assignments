# Evidence — Persistent AI Conversation History (MongoDB)

Real requests against the local API and local MongoDB (Docker `mongo:7`), 2026-12-22. Model: gemini-2.5-flash. Synthetic data. Count lines are real `mongosh` queries; model inputs are in [terminal-log.txt](terminal-log.txt).

Counts at start: **conversations=0, messages=0**

### 1. Fresh ID, first successful turn

```http
POST /api/tutor/chat
{
  "conversationId": "7c1e2b9a-3f4d-4e8a-9b1c-2d3e4f5a6b7c",
  "prompt": "My preferred language is JavaScript. I am a beginner learning closures."
}
```

**HTTP 200**

```json
{
  "conversationId": "7c1e2b9a-3f4d-4e8a-9b1c-2d3e4f5a6b7c",
  "response": "Welcome to JavaScript! Closures can feel tricky at first, but we will take it step-by-step. \n\nIn JavaScript, a **closure** is a function that remembers and can access variables from its outer (enclosing) scope, even after that outer function has finished running. \n\nThink of it like a backpack. The inner function carries a backpack of variables it needed from the outside world.\n\nHere is a simple example:\n\n```javascript\nfunction createGreeter(name) {\n  // 'name' is a variable in the outer function\n  \n  return function() {\n    console.log(\"Hello, \" + name);\n  };\n}\n\nconst sayHello = createGreeter(\"Alex\");\nsayHello(); // Outputs: Hello, Alex\n```\n\nEven though `createGreeter` has finished running, the inner function still remembers `name` (\"Alex\") because of a closure!\n\nDo you have any questions about this example?"
}
```

Counts: **conversations=1, messages=2** (one conversation, two messages)

### 2. Second turn with the same ID

```http
POST /api/tutor/chat
{
  "conversationId": "7c1e2b9a-3f4d-4e8a-9b1c-2d3e4f5a6b7c",
  "prompt": "Show me a tiny closure example."
}
```

**HTTP 200**

```json
{
  "conversationId": "7c1e2b9a-3f4d-4e8a-9b1c-2d3e4f5a6b7c",
  "response": "Here is a very tiny closure example:\n\n```javascript\nfunction outer() {\n  let message = \"Hi!\";\n  \n  return function inner() {\n    console.log(message);\n  };\n}\n\nconst run = outer();\nrun(); // Outputs: Hi!\n```\n\nHere, `inner` is the closure. It remembers the `message` variable from `outer`, even after `outer` has finished running."
}
```

Counts: **conversations=1, messages=4** (same metadata, four messages)

**Backend restarted.**

### 3. After restart, reuse the ID — stored history informs the answer

```http
POST /api/tutor/chat
{
  "conversationId": "7c1e2b9a-3f4d-4e8a-9b1c-2d3e4f5a6b7c",
  "prompt": "Which language do I prefer, and what topic am I learning?"
}
```

**HTTP 200**

```json
{
  "conversationId": "7c1e2b9a-3f4d-4e8a-9b1c-2d3e4f5a6b7c",
  "response": "You prefer **JavaScript**, and you are learning about **closures**."
}
```

### 4. Different ID — none of the first conversation's messages in context

```http
POST /api/tutor/chat
{
  "conversationId": "0f9e8d7c-6b5a-4c3d-8e2f-1a0b9c8d7e6f",
  "prompt": "Which language do I prefer?"
}
```

**HTTP 200**

```json
{
  "conversationId": "0f9e8d7c-6b5a-4c3d-8e2f-1a0b9c8d7e6f",
  "response": "I don't have any information in our conversation history about which programming language you prefer! \n\nOnce you tell me, we can start writing some simple code in it together. Which language would you like to use?"
}
```

### 5. List conversations (latest activity first)

```http
GET /api/conversations
```

**HTTP 200**

```json
[
  {
    "id": "0f9e8d7c-6b5a-4c3d-8e2f-1a0b9c8d7e6f",
    "title": "Which language do I prefer?",
    "updatedAt": "2026-12-22T06:29:07.271Z"
  },
  {
    "id": "7c1e2b9a-3f4d-4e8a-9b1c-2d3e4f5a6b7c",
    "title": "My preferred language is JavaScript. I am a beginner learning closures.",
    "updatedAt": "2026-12-22T06:28:57.860Z"
  }
]
```

### 6. Read an existing conversation (chronological)

```http
GET /api/conversations/7c1e2b9a-3f4d-4e8a-9b1c-2d3e4f5a6b7c/messages
```

**HTTP 200**

```json
{
  "conversationId": "7c1e2b9a-3f4d-4e8a-9b1c-2d3e4f5a6b7c",
  "messages": [
    {
      "role": "user",
      "content": "My preferred language is JavaScript. I am a beginner learning closures."
    },
    {
      "role": "assistant",
      "content": "Welcome to JavaScript! Closures can feel tricky at first, but we will take it step-by-step. \n\nIn JavaScript, a **closure** is a function that remembers and can access variables from its outer (enclosing) scope, even after that outer function has finished running. \n\nThink of it like a backpack. The inner function carries a backpack of variables it needed from the outside world.\n\nHere is a simple example:\n\n```javascript\nfunction createGreeter(name) {\n  // 'name' is a variable in the outer function\n  \n  return function() {\n    console.log(\"Hello, \" + name);\n  };\n}\n\nconst sayHello = createGreeter(\"Alex\");\nsayHello(); // Outputs: Hello, Alex\n```\n\nEven though `createGreeter` has finished running, the inner function still remembers `name` (\"Alex\") because of a closure!\n\nDo you have any questions about this example?"
    },
    {
      "role": "user",
      "content": "Show me a tiny closure example."
    },
    {
      "role": "assistant",
      "content": "Here is a very tiny closure example:\n\n```javascript\nfunction outer() {\n  let message = \"Hi!\";\n  \n  return function inner() {\n    console.log(message);\n  };\n}\n\nconst run = outer();\nrun(); // Outputs: Hi!\n```\n\nHere, `inner` is the closure. It remembers the `message` variable from `outer`, even after `outer` has finished running."
    },
    {
      "role": "user",
      "content": "Which language do I prefer, and what topic am I learning?"
    },
    {
      "role": "assistant",
      "content": "You prefer **JavaScript**, and you are learning about **closures**."
    }
  ]
}
```

### 7. Read an unknown conversation -> 404

```http
GET /api/conversations/does-not-exist/messages
```

**HTTP 404**

```json
{
  "error": "Conversation not found"
}
```

### 8. Invalid ID -> 400

```http
POST /api/tutor/chat
{
  "conversationId": "bad id!",
  "prompt": "hi"
}
```

**HTTP 400**

```json
{
  "error": "conversationId must be 1-100 letters, digits, hyphens or underscores"
}
```

### 9. Empty prompt -> 400

```http
POST /api/tutor/chat
{
  "conversationId": "7c1e2b9a-3f4d-4e8a-9b1c-2d3e4f5a6b7c",
  "prompt": ""
}
```

**HTTP 400**

```json
{
  "error": "prompt must be 1-4000 characters"
}
```

### 10. Provider failure -> 502, no turn written

Server restarted with `GEMINI_MODEL=nonexistent-model-for-failure-test`.

Counts before: **conversations=2, messages=8**

### Chat with failing provider

```http
POST /api/tutor/chat
{
  "conversationId": "0f9e8d7c-6b5a-4c3d-8e2f-1a0b9c8d7e6f",
  "prompt": "Explain arrays."
}
```

**HTTP 502**

```json
{
  "error": "AI service failed. Your message was not saved; please retry."
}
```

Counts after: **conversations=2, messages=8**

### 11. Database unavailable -> controlled 500, no false success

`docker stop mongo-ai-eng` while the API is running:

### Chat while MongoDB is down

```http
POST /api/tutor/chat
{
  "conversationId": "0f9e8d7c-6b5a-4c3d-8e2f-1a0b9c8d7e6f",
  "prompt": "Explain arrays."
}
```

**HTTP 500**

```json
{
  "error": "Database error. Nothing was saved."
}
```

### List while MongoDB is down

```http
GET /api/conversations
```

**HTTP 500**

```json
{
  "error": "Database error. Nothing was saved."
}
```

MongoDB started again. Counts: **conversations=2, messages=8** (unchanged)

### Stored documents (mongosh)

```json
{
  "conversations": [
    {
      "_id": "7c1e2b9a-3f4d-4e8a-9b1c-2d3e4f5a6b7c",
      "__v": 0,
      "createdAt": "2026-12-22T06:28:31.074Z",
      "title": "My preferred language is JavaScript. I am a beginner learning closures.",
      "updatedAt": "2026-12-22T06:28:57.860Z"
    },
    {
      "_id": "0f9e8d7c-6b5a-4c3d-8e2f-1a0b9c8d7e6f",
      "__v": 0,
      "createdAt": "2026-12-22T06:29:07.271Z",
      "title": "Which language do I prefer?",
      "updatedAt": "2026-12-22T06:29:07.271Z"
    }
  ],
  "messages": [
    {
      "_id": "6b2a18b380419debe4b71c0f",
      "conversationId": "0f9e8d7c-6b5a-4c3d-8e2f-1a0b9c8d7e6f",
      "role": "user",
      "createdAt": "2026-12-22T06:29:07.276Z",
      "content": "Which language do I prefer?"
    },
    {
      "_id": "6b2a18b380419debe4b71c10",
      "conversationId": "0f9e8d7c-6b5a-4c3d-8e2f-1a0b9c8d7e6f",
      "role": "assistant",
      "createdAt": "2026-12-22T06:29:07.276Z",
      "content": "I don't have any information in our conversation history abo"
    },
    {
      "_id": "6b2a188f91d05c614eeb4d3e",
      "conversationId": "7c1e2b9a-3f4d-4e8a-9b1c-2d3e4f5a6b7c",
      "role": "user",
      "createdAt": "2026-12-22T06:28:31.082Z",
      "content": "My preferred language is JavaScript. I am a beginner learnin"
    },
    {
      "_id": "6b2a188f91d05c614eeb4d3f",
      "conversationId": "7c1e2b9a-3f4d-4e8a-9b1c-2d3e4f5a6b7c",
      "role": "assistant",
      "createdAt": "2026-12-22T06:28:31.083Z",
      "content": "Welcome to JavaScript! Closures can feel tricky at first, bu"
    },
    {
      "_id": "6b2a189991d05c614eeb4d43",
      "conversationId": "7c1e2b9a-3f4d-4e8a-9b1c-2d3e4f5a6b7c",
      "role": "user",
      "createdAt": "2026-12-22T06:28:41.482Z",
      "content": "Show me a tiny closure example."
    },
    {
      "_id": "6b2a189991d05c614eeb4d44",
      "conversationId": "7c1e2b9a-3f4d-4e8a-9b1c-2d3e4f5a6b7c",
      "role": "assistant",
      "createdAt": "2026-12-22T06:28:41.482Z",
      "content": "Here is a very tiny closure example:\n\n```javascript\nfunction"
    },
    {
      "_id": "6b2a18a980419debe4b71c0a",
      "conversationId": "7c1e2b9a-3f4d-4e8a-9b1c-2d3e4f5a6b7c",
      "role": "user",
      "createdAt": "2026-12-22T06:28:57.868Z",
      "content": "Which language do I prefer, and what topic am I learning?"
    },
    {
      "_id": "6b2a18a980419debe4b71c0b",
      "conversationId": "7c1e2b9a-3f4d-4e8a-9b1c-2d3e4f5a6b7c",
      "role": "assistant",
      "createdAt": "2026-12-22T06:28:57.868Z",
      "content": "You prefer **JavaScript**, and you are learning about **clos"
    }
  ],
  "indexes": [
    {
      "_id": 1
    },
    {
      "conversationId": 1,
      "createdAt": 1,
      "_id": 1
    }
  ]
}
```
