import express from "express";
import { agent } from "./agent.js";

const app = express();
app.use(express.json());

app.post("/helpdesk/chat", async (req, res) => {
  const { prompt } = req.body ?? {};
  if (typeof prompt !== "string" || !prompt.trim()) {
    return res.status(400).json({ error: "A non-empty prompt is required" });
  }
  try {
    console.log(`POST /helpdesk/chat "${prompt.trim()}"`);
    const result = await agent.invoke({ messages: [{ role: "user", content: prompt.trim() }] });
    const text = result.messages.at(-1)?.text?.trim(); // final AI message only
    console.log(`  [final] ${text?.length ?? 0} chars, ${result.messages.length} messages in trace`);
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

const PORT = process.env.PORT || 3004;
app.listen(PORT, () => console.log(`University helpdesk agent on port ${PORT}`));
