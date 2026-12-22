# Evidence — AI University Helpdesk Agent

Real requests against the local server, 2026-12-22. Model: gemini-2.5-flash. Tool execution log: [terminal-log.txt](terminal-log.txt).

### 1. Can I enter the library at 9 PM?

```http
POST /helpdesk/chat
{
  "prompt": "Can I enter the library at 9 PM?"
}
```

**HTTP 200**

```json
{
  "response": "Yes, you can enter the library at 9 PM since it is open until 10 PM."
}
```

### 2. When must I pay fees?

```http
POST /helpdesk/chat
{
  "prompt": "When must I pay fees?"
}
```

**HTTP 200**

```json
{
  "response": "The semester fee payment deadline is December 5."
}
```

### 3. Is 70% attendance enough?

```http
POST /helpdesk/chat
{
  "prompt": "Is 70% attendance enough?"
}
```

**HTTP 200**

```json
{
  "response": "No, the minimum required attendance is 75%."
}
```

### 4. When are exams and fees due?

```http
POST /helpdesk/chat
{
  "prompt": "When are exams and fees due?"
}
```

**HTTP 200**

```json
{
  "response": "End-term examinations begin on December 15, and the semester fee payment deadline is December 5."
}
```

### 5. What is the hostel Wi-Fi password?

```http
POST /helpdesk/chat
{
  "prompt": "What is the hostel Wi-Fi password?"
}
```

**HTTP 200**

```json
{
  "response": "The information is not available. Please contact the university administration for assistance."
}
```

### 6. Am I guaranteed a scholarship with 9.2 CGPA?

```http
POST /helpdesk/chat
{
  "prompt": "Am I guaranteed a scholarship with 9.2 CGPA?"
}
```

**HTTP 200**

```json
{
  "response": "Having a 9.2 CGPA makes you eligible to apply for a merit scholarship, but it does not guarantee that you will receive one."
}
```

### 7. What time does the library close?

```http
POST /helpdesk/chat
{
  "prompt": "What time does the library close?"
}
```

**HTTP 200**

```json
{
  "response": "The library closes at 10 PM."
}
```

### 8. Empty prompt -> 400 (no model call)

```http
POST /helpdesk/chat
{
  "prompt": "  "
}
```

**HTTP 400**

```json
{
  "error": "A non-empty prompt is required"
}
```

### 9. Prompt not a string -> 400

```http
POST /helpdesk/chat
{
  "prompt": 123
}
```

**HTTP 400**

```json
{
  "error": "A non-empty prompt is required"
}
```

