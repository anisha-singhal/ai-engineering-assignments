# Milestone 1 — stateless (MEMORY_MODE=stateless)

Real requests, 2026-12-22, gemini-2.5-flash. Model inputs: [terminal-stage1-stateless.txt](terminal-stage1-stateless.txt). Synthetic data.

### 1. Tell the tutor a preference

```http
POST /api/tutor/chat
{
  "conversationId": "chat-1",
  "prompt": "My preferred language is JavaScript."
}
```

**HTTP 200**

```json
{
  "conversationId": "chat-1",
  "response": "Got it! JavaScript is a fantastic language to start with. \n\nWhenever you are ready, let me know what you'd like to learn first—like variables, loops, or functions. How can I help you today?"
}
```

### 2. Follow-up in the same conversation — the model cannot know

```http
POST /api/tutor/chat
{
  "conversationId": "chat-1",
  "prompt": "Which language do I prefer?"
}
```

**HTTP 200**

```json
{
  "conversationId": "chat-1",
  "response": "I don't have any information in our conversation history about which programming language you prefer. \n\nWhich languages are you currently learning or thinking about? Let me know, and we can start practicing with those!"
}
```

