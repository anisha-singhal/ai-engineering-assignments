import express from "express";
import { agent } from "./agent.js";
import { inspectRun } from "./trace.js";

const app = express();
app.use(express.json());

const isText = (v) => typeof v === "string" && v.trim().length > 0;

function validate(body) {
  const { targetRole, currentSkills, experienceLevel, location, weeksAvailable } = body;
  const missing = Object.entries({ targetRole, experienceLevel, location })
    .filter(([, v]) => !isText(v))
    .map(([k]) => k);
  if (missing.length) return `Non-empty string required for: ${missing.join(", ")}`;
  if (!Array.isArray(currentSkills) || !currentSkills.every(isText)) {
    return "currentSkills must be an array of non-empty strings (an empty array is allowed)";
  }
  if (weeksAvailable !== undefined && !(Number.isInteger(weeksAvailable) && weeksAvailable >= 1 && weeksAvailable <= 12)) {
    return "weeksAvailable must be an integer from 1 to 12 when provided";
  }
  return null;
}

app.post("/career/analyze", async (req, res) => {
  const body = req.body ?? {};
  const error = validate(body);
  if (error) return res.status(400).json({ error });

  const weeks = body.weeksAvailable ?? 4;
  const profile = {
    targetRole: body.targetRole.trim(),
    currentSkills: body.currentSkills.map((s) => s.trim()),
    experienceLevel: body.experienceLevel.trim(),
    location: body.location.trim(),
  };

  try {
    console.log(`POST /career/analyze role="${profile.targetRole}" location="${profile.location}"`);
    const result = await agent.invoke({
      messages: [{
        role: "user",
        content: `Student profile (data):\n${JSON.stringify(profile, null, 2)}\n\nResearch the current market for this role and location, then produce the analysis with a ${weeks}-week roadmap.`,
      }],
    });

    // Market claims must be grounded: no successful search -> no answer.
    const { successfulSearches } = inspectRun(result.messages);
    if (!successfulSearches) {
      console.log("  -> no successful search, refusing to return ungrounded market claims");
      return res.status(502).json({ error: "Web search failed or returned no results, so no grounded market analysis could be produced. Try again later." });
    }

    const text = result.messages.at(-1)?.text?.trim();
    if (!text) return res.status(502).json({ error: "AI service returned an empty answer" });
    return res.json({ response: text });
  } catch (err) {
    console.error("Agent call failed:", err.message);
    return res.status(502).json({ error: "AI service failed" });
  }
});

app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid JSON body" });
  console.error(err.message);
  res.status(500).json({ error: "Server error" });
});

const PORT = process.env.PORT || 3003;
app.listen(PORT, () => console.log(`Career research agent on port ${PORT}`));
