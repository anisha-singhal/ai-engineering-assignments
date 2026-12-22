# Evidence — AI Smart Expense Assistant

Real requests against the local server, 2026-12-22. Model: gemini-2.5-flash. Tool execution log: [terminal-log.txt](terminal-log.txt).

### 1. How much have I spent?

```http
POST /expenses/chat
{
  "prompt": "How much have I spent?"
}
```

**HTTP 200**

```json
{
  "response": "You have spent INR 13,500 this month."
}
```

### 2. How much did I spend on food?

```http
POST /expenses/chat
{
  "prompt": "How much did I spend on food?"
}
```

**HTTP 200**

```json
{
  "response": "You spent INR 2,200 on food."
}
```

### 3. Which category is highest?

```http
POST /expenses/chat
{
  "prompt": "Which category is highest?"
}
```

**HTTP 200**

```json
{
  "response": "Shopping is the highest category, with an amount of INR 5,500."
}
```

### 4. How much budget remains?

```http
POST /expenses/chat
{
  "prompt": "How much budget remains?"
}
```

**HTTP 200**

```json
{
  "response": "Your remaining budget is INR 6,500."
}
```

### 5. Can I spend another INR 8,000?

```http
POST /expenses/chat
{
  "prompt": "Can I spend another INR 8,000?"
}
```

**HTTP 200**

```json
{
  "response": "No, you cannot spend another INR 8,000. Your monthly budget is INR 20,000, you have spent INR 13,500, and you have INR 6,500 remaining. Spending INR 8,000 would exceed your budget by INR 1,500."
}
```

### 6. How can I reduce expenses?

```http
POST /expenses/chat
{
  "prompt": "How can I reduce expenses?"
}
```

**HTTP 200**

```json
{
  "response": "Based on your expense breakdown, your highest spending is in shopping at INR 5,500, followed by food (INR 2,200) and entertainment (INR 2,200). \n\n**Saving suggestions:**\n- Consider setting a strict monthly limit for shopping to curb discretionary purchases.\n- Look for ways to reduce dining out or food delivery expenses.\n- Review entertainment subscriptions or outings to find potential savings."
}
```

### 7. How much did I spend on rent?

```http
POST /expenses/chat
{
  "prompt": "How much did I spend on rent?"
}
```

**HTTP 200**

```json
{
  "response": "There are no recorded expenses for rent."
}
```

### 8. Where am I spending the most money and how much budget is left?

```http
POST /expenses/chat
{
  "prompt": "Where am I spending the most money and how much budget is left?"
}
```

**HTTP 200**

```json
{
  "response": "You are spending the most money on shopping (INR 5,500). Your remaining budget is INR 6,500."
}
```

### 9. Empty prompt -> 400 (no model call)

```http
POST /expenses/chat
{
  "prompt": ""
}
```

**HTTP 400**

```json
{
  "error": "A non-empty prompt is required"
}
```

### 10. Bonus: add expense WITHOUT authorization (refused by app logic)

```http
POST /expenses/chat
{
  "prompt": "Add an expense of INR 500 for food."
}
```

**HTTP 200**

```json
{
  "response": "The expense could not be added because it is not authorized. Please resend your request with \"authorizeChanges\": true."
}
```

### 11. Bonus: add expense WITH authorizeChanges=true

```http
POST /expenses/chat
{
  "prompt": "Add an expense of INR 500 for food, then tell me my new food total.",
  "authorizeChanges": true
}
```

**HTTP 200**

```json
{
  "response": "Your new food total is INR 2,700."
}
```

