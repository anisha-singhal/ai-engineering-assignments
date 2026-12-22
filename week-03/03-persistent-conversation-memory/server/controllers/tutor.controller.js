import { llm } from "../llm.js";
import { generateReply } from "../services/tutor.service.js";
import { getHistory, saveTurn, listConversations, conversationExists } from "../services/history.service.js";

export const isValidId = (id) => typeof id === "string" && /^[A-Za-z0-9_-]{1,100}$/.test(id);
export const isValidPrompt = (p) => typeof p === "string" && p.trim().length > 0 && p.length <= 4000;

const dbError = (res, error) => {
  console.error("Database error:", error.message);
  res.status(500).json({ error: "Database error. Nothing was saved." });
};

export async function chat(req, res) {
  const { conversationId, prompt } = req.body ?? {};
  if (!isValidId(conversationId)) {
    return res.status(400).json({ error: "conversationId must be 1-100 letters, digits, hyphens or underscores" });
  }
  if (!isValidPrompt(prompt)) return res.status(400).json({ error: "prompt must be 1-4000 characters" });
  const text = prompt.trim();

  // Keep database failures (500) separate from provider failures (502).
  let history;
  try {
    history = await getHistory(conversationId);
  } catch (error) {
    return dbError(res, error);
  }

  let response;
  try {
    response = await generateReply(llm, conversationId, history, text);
  } catch (error) {
    console.error("Tutor model call failed:", error.message);
    return res.status(502).json({ error: "AI service failed. Your message was not saved; please retry." });
  }

  try {
    await saveTurn(conversationId, text, response); // awaited: no success before the write
  } catch (error) {
    return dbError(res, error);
  }
  res.json({ conversationId, response });
}

export async function listAll(req, res) {
  try {
    res.json(await listConversations());
  } catch (error) {
    dbError(res, error);
  }
}

export async function messages(req, res) {
  const { id } = req.params;
  if (!isValidId(id)) return res.status(400).json({ error: "Invalid conversation ID" });
  try {
    if (!(await conversationExists(id))) return res.status(404).json({ error: "Conversation not found" });
    res.json({ conversationId: id, messages: await getHistory(id) });
  } catch (error) {
    dbError(res, error);
  }
}
