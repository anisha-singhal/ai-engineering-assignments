import express from "express";
import { agent } from "./agent.js";

const app = express();
app.use(express.json());

app.post("/shopping/chat", async (req, res) => {
  const { prompt } = req.body ?? {};
  if (typeof prompt !== "string" || !prompt.trim()) {
    return res.status(400).json({ error: "A non-empty prompt is required" });
  }
  try {
    console.log(`POST /shopping/chat "${prompt.trim()}"`);
    const result = await agent.invoke({ messages: [{ role: "user", content: prompt.trim() }] });
    // Tavily is a built-in tool, so log its calls from the trace.
    for (const m of result.messages) {
      if (m.getType?.() === "tool" && m.name === "tavily_search") {
        console.log(`  [tool executed] tavily_search -> ${String(m.content).slice(0, 200)}`);
      }
    }
    const text = result.messages.at(-1)?.text?.trim();
    if (!text) return res.status(502).json({ error: "AI service returned an empty answer" });
    return res.json({ response: text });
  } catch (error) {
    console.error("Agent call failed:", error.message);
    return res.status(502).json({ error: "AI service failed" });
  }
});

app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid JSON body" });
  console.error(err.message);
  res.status(500).json({ error: "Server error" });
});

const PORT = process.env.PORT || 3006;
app.listen(PORT, () => console.log(`Shopping advisor agent on port ${PORT}`));
