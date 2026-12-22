import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

// Check the key exists without ever printing it.
if (!process.env.GEMINI_API_KEY) throw new Error("Missing GEMINI_API_KEY in .env");

// One reusable client for every request.
export const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { timeout: 30000 },
});
export const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
