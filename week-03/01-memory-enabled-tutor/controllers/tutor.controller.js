import { llm } from "../llm.js";
import { memory } from "../services/memory/index.js";
import { askTutor } from "../services/tutor.service.js";

export const isValidId = (id) => typeof id === "string" && /^[A-Za-z0-9_-]{1,100}$/.test(id);
export const isValidPrompt = (p) => typeof p === "string" && p.trim().length > 0 && p.length <= 4000;

export async function chat(req, res) {
  const { conversationId, prompt } = req.body ?? {};
  if (!isValidId(conversationId)) {
    return res.status(400).json({ error: "conversationId must be 1-100 letters, digits, hyphens or underscores" });
  }
  if (!isValidPrompt(prompt)) return res.status(400).json({ error: "prompt must be 1-4000 characters" });
  try {
    const response = await askTutor(llm, memory, conversationId, prompt.trim());
    res.json({ conversationId, response });
  } catch (error) {
    console.error("Tutor model call failed:", error.message);
    res.status(502).json({ error: "AI service failed. Your message was not saved; please retry." });
  }
}

export function clearConversation(req, res) {
  if (!isValidId(req.params.id)) return res.status(400).json({ error: "Invalid conversation ID" });
  memory.clear(req.params.id);
  res.status(204).end();
}
