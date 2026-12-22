import express from "express";
import { ai, model } from "./gemini.js";
import { buildPrompt, TONES } from "./prompt.js";

const app = express();
app.use(express.json());

const isText = (v) => typeof v === "string" && v.trim().length > 0;

app.post("/support/reply", async (req, res) => {
  const { customerName, complaint, tone } = req.body ?? {};

  // Validate before any paid model call.
  if (!isText(customerName) || !isText(complaint)) {
    return res.status(400).json({ error: "customerName and complaint must be non-empty strings" });
  }
  if (!TONES.includes(tone)) {
    return res.status(400).json({ error: `tone must be one of: ${TONES.join(", ")}` });
  }

  try {
    const result = await ai.models.generateContent({
      model,
      contents: buildPrompt({ customerName: customerName.trim(), complaint: complaint.trim(), tone }),
      config: { temperature: 0.3 },
    });
    const text = result.text?.trim();
    if (!text) return res.status(502).json({ error: "AI service returned an empty answer" });
    return res.json({ response: text });
  } catch (error) {
    console.error("Gemini call failed:", error.message);
    return res.status(502).json({ error: "AI service failed" });
  }
});

// Malformed JSON bodies -> 400 instead of Express's default HTML error.
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid JSON body" });
  console.error(err.message);
  res.status(500).json({ error: "Server error" });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Customer support API on port ${PORT} (model: ${model})`));
