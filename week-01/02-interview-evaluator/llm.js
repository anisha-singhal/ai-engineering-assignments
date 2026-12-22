import "dotenv/config";
import { ChatGoogle } from "@langchain/google";

if (!process.env.GEMINI_API_KEY) throw new Error("Missing GEMINI_API_KEY in .env");

// One reusable LangChain chat model, created once at startup.
export const llm = new ChatGoogle({
  model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
  apiKey: process.env.GEMINI_API_KEY,
  temperature: 0.2, // lower variation; still not deterministic grading
});
