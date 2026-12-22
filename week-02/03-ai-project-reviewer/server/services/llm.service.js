import "dotenv/config";
import { ChatGoogle } from "@langchain/google";

if (!process.env.GEMINI_API_KEY) throw new Error("Missing GEMINI_API_KEY in .env");

export const llm = new ChatGoogle({
  model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
  apiKey: process.env.GEMINI_API_KEY,
  temperature: 0.2,
});

// Reusable invocation layer: system + user message in, plain text out.
// Throws on provider errors and on empty answers; callers map that to 502.
export async function generateText(systemPrompt, userPrompt) {
  const result = await llm.invoke([
    { role: "system", content: systemPrompt },
    { role: "user", content: userPrompt },
  ]);
  const text = result.text?.trim();
  if (!text) throw new Error("Empty model response");
  return text;
}
