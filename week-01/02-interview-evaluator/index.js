import express from "express";
import { llm } from "./llm.js";
import { EVALUATOR_SYSTEM_PROMPT, buildUserMessage } from "./prompt.js";

const app = express();
app.use(express.json());

const isText = (v) => typeof v === "string" && v.trim().length > 0;
const FIELDS = ["topic", "difficulty", "question", "candidateAnswer"];

app.post("/interview/evaluate", async (req, res) => {
  const body = req.body ?? {};
  const missing = FIELDS.filter((f) => !isText(body[f])); // whitespace-only counts as empty
  if (missing.length) {
    return res.status(400).json({ error: `Non-empty string required for: ${missing.join(", ")}` });
  }
  // Bonus: optional reference answer, must be a non-empty string when present.
  if (body.referenceAnswer !== undefined && !isText(body.referenceAnswer)) {
    return res.status(400).json({ error: "referenceAnswer must be a non-empty string when provided" });
  }

  const input = Object.fromEntries(
    [...FIELDS, "referenceAnswer"].map((f) => [f, body[f]?.trim()]),
  );

  try {
    const result = await llm.invoke([
      { role: "system", content: EVALUATOR_SYSTEM_PROMPT },
      { role: "user", content: buildUserMessage(input) },
    ]);
    const text = result.text?.trim(); // AIMessage -> plain text
    if (!text) return res.status(502).json({ error: "AI service returned an empty answer" });
    return res.json({ response: text });
  } catch (error) {
    console.error("LangChain call failed:", error.message);
    return res.status(502).json({ error: "AI service failed" });
  }
});

app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid JSON body" });
  console.error(err.message);
  res.status(500).json({ error: "Server error" });
});

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => console.log(`Interview evaluator on port ${PORT}`));
