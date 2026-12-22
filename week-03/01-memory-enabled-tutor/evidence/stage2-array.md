# Milestone 2 — single global array (MEMORY_MODE=array)

Real requests, 2026-12-22, gemini-2.5-flash. Model inputs: [terminal-stage2-array.txt](terminal-stage2-array.txt). Synthetic data. Shows why one shared array is unsafe: chat-B receives chat-A's messages.

### 1. chat-A: preference JavaScript

```http
POST /api/tutor/chat
{
  "conversationId": "chat-A",
  "prompt": "My preferred language is JavaScript."
}
```

**HTTP 200**

```json
{
  "conversationId": "chat-A",
  "response": "Got it! JavaScript is a fantastic language to start with. \n\nWhenever you are ready, let me know what you'd like to learn first—like variables, loops, or functions—and we'll take it step by step!"
}
```

### 2. chat-B: preference Python

```http
POST /api/tutor/chat
{
  "conversationId": "chat-B",
  "prompt": "My preferred language is Python."
}
```

**HTTP 200**

```json
{
  "conversationId": "chat-B",
  "response": "Noted! Python is a wonderful and beginner-friendly language to learn. \n\nSince you switched to Python, what would you like to explore first? We can look at variables, print statements, or anything else you'd like!"
}
```

### 3. chat-B asks — but the model input also contains chat-A's turn

```http
POST /api/tutor/chat
{
  "conversationId": "chat-B",
  "prompt": "Which languages have I told you about?"
}
```

**HTTP 200**

```json
{
  "conversationId": "chat-B",
  "response": "You have told me about two languages in our conversation: JavaScript and Python!"
}
```

