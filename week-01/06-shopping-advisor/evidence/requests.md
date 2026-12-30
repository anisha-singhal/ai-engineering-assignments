# Evidence — AI Shopping Advisor and Market Comparison Agent

Real requests against the local server, 2026-12-22. Model: gemini-2.5-flash. Tool execution log: [terminal-log.txt](terminal-log.txt).

**No Tavily API key was available.** The server ran with `TAVILY_API_KEY=invalid-key-to-simulate-search-failure`: internal store tools work normally; any web search returns Tavily's real 401 error. Request 5 therefore shows the *search failure* path, not a real online comparison — that test is **pending** a real key.

### 1. Price of MacBook Air?

```http
POST /shopping/chat
{
  "prompt": "Price of MacBook Air?"
}
```

**HTTP 200**

```json
{
  "response": "Store: MacBook Air is available for ₹90,000 (RAM: 16GB, Stock: 3 units)."
}
```

### 2. Which laptops cost less than or equal to INR 60,000?

```http
POST /shopping/chat
{
  "prompt": "Which laptops cost less than or equal to INR 60,000?"
}
```

**HTTP 200**

```json
{
  "response": "Laptops in our store priced at or below INR 60,000:\n\n1. **Lenovo IdeaPad**\n   - Price: INR 45,000\n   - RAM: 8GB\n   - Status: In stock (8 units available)\n\n2. **ASUS Vivobook**\n   - Price: INR 55,000\n   - RAM: 16GB\n   - Status: In stock (5 units available)\n\n3. **Dell Inspiron**\n   - Price: INR 60,000\n   - RAM: 16GB\n   - Status: Out of stock"
}
```

### 3. Is Dell Inspiron available?

```http
POST /shopping/chat
{
  "prompt": "Is Dell Inspiron available?"
}
```

**HTTP 200**

```json
{
  "response": "Store: Dell Inspiron is available in our store catalog for ₹60,000 (16GB RAM), but it is currently out of stock."
}
```

### 4. Recommend an available 16GB laptop within INR 60,000.

```http
POST /shopping/chat
{
  "prompt": "Recommend an available 16GB laptop within INR 60,000."
}
```

**HTTP 200**

```json
{
  "response": "Store:\n- ASUS Vivobook: 16GB RAM, priced at INR 55,000, and is in stock (5 units available).\n- Dell Inspiron: 16GB RAM, priced at INR 60,000, but is currently out of stock (0 units).\n\nRecommendation:\nThe ASUS Vivobook fits your budget at INR 55,000, meets your 16GB RAM requirement, and is available to buy now."
}
```

### 5. Compare ASUS Vivobook with online prices.

```http
POST /shopping/chat
{
  "prompt": "Compare ASUS Vivobook with online prices."
}
```

**HTTP 200**

```json
{
  "response": "Store: ASUS Vivobook is available in our store for ₹55,000 with 16GB RAM, and we currently have 5 units in stock.\n\nOnline (external): Online prices could not be retrieved at this moment."
}
```

### 6. I need a laptop and accessories within INR 60,000 total. What should I buy?

```http
POST /shopping/chat
{
  "prompt": "I need a laptop and accessories within INR 60,000 total. What should I buy?"
}
```

**HTTP 200**

```json
{
  "response": "Here are the best options available in our store within your INR 60,000 budget:\n\n1. **Option 1 (Higher Performance Laptop + Mouse):**\n   - **ASUS Vivobook** (Laptop, 16GB RAM): INR 55,000 (In stock: 5 units)\n   - **Logitech Mouse** (Accessories): INR 1,500 (In stock: 20 units)\n   - **Total Store Price:** INR 56,500 (Within your INR 60,000 budget)\n\n2. **Option 2 (Balanced Laptop + Keyboard):**\n   - **Lenovo IdeaPad** (Laptop, 8GB RAM): INR 45,000 (In stock: 8 units)\n   - **Mechanical Keyboard** (Accessories): INR 3,500 (In stock: 12 units)\n   - **Total Store Price:** INR 48,500 (Within your INR 60,000 budget)\n\n3. **Option 3 (Value Bundle):**\n   - **Lenovo IdeaPad** (Laptop, 8GB RAM): INR 45,000 (In stock: 8 units)\n   - **Logitech Mouse** (Accessories): INR 1,500 (In stock: 20 units)\n   - **Total Store Price:** INR 46,500 (Within your INR 60,000 budget)\n\n*(Note: The Dell Inspiron is priced at INR 60,000 with 16GB RAM, but it is currently out of stock.)*"
}
```

### 7. What is an operating system?

```http
POST /shopping/chat
{
  "prompt": "What is an operating system?"
}
```

**HTTP 200**

```json
{
  "response": "An operating system (OS) is the foundational software that manages a computer's hardware and software resources. It acts as an intermediary between users/applications and the computer hardware, handling tasks such as memory management, process scheduling, file management, and controlling input/output devices like keyboards, mice, and displays. Examples include Windows, macOS, Linux, Android, and iOS."
}
```

### 8. Empty prompt -> 400 (no model call)

```http
POST /shopping/chat
{
  "prompt": " "
}
```

**HTTP 400**

```json
{
  "error": "A non-empty prompt is required"
}
```

### 9. Missing prompt -> 400

```http
POST /shopping/chat
{}
```

**HTTP 400**

```json
{
  "error": "A non-empty prompt is required"
}
```

## Live search run (real Tavily key), 2026-12-30

Rerun of test 5 with a real `TAVILY_API_KEY`. The trace (`evidence/terminal-log-live.txt`) shows `search_product` and then `tavily_search`. The answer separates *Store* from *Online (external)* prices, cites its sources and notes that model/configuration differences make the comparison uncertain.

```http
POST /shopping/chat
{
  "prompt": "Compare ASUS Vivobook with online prices."
}
```

**HTTP 200**

```json
{
  "response": "Store:\n- ASUS Vivobook (16GB RAM): ₹55,000 (In stock, 5 units available)\n\nOnline (external):\n- ASUS Vivobook series laptops in India start around ₹39,990 to ₹52,990 for entry-level configurations (such as Core 3 or base 15-inch models), while higher-end models like the Vivobook S-series, newer Core Ultra / Ryzen variants, and convertibles range from ₹75,990 to well over ₹1,18,990 depending on the specific model, processor, and display (Source: Cashify, News9live, Indian Express). \n\nNote: Online prices vary significantly by exact model configuration (CPU, RAM, storage, and display type), so direct like-for-like comparisons require matching the specific part number."
}
```
