import express from "express";
import { agent } from "./agent.js";

const app = express();
app.use(express.json());

app.post("/expenses/chat", async (req, res) => {
  const { prompt, authorizeChanges = false } = req.body ?? {};
  if (typeof prompt !== "string" || !prompt.trim()) {
    return res.status(400).json({ error: "A non-empty prompt is required" });
  }
  if (typeof authorizeChanges !== "boolean") {
    return res.status(400).json({ error: "authorizeChanges must be a boolean when provided" });
  }
  try {
    console.log(`POST /expenses/chat "${prompt.trim()}" authorizeChanges=${authorizeChanges}`);
    const result = await agent.invoke(
      { messages: [{ role: "user", content: prompt.trim() }] },
      { configurable: { allowWrites: authorizeChanges } }, // read by add_expense, not by the model
    );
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

const PORT = process.env.PORT || 3005;
app.listen(PORT, () => console.log(`Expense assistant on port ${PORT}`));
