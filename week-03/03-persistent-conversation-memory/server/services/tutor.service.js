import { TUTOR_SYSTEM_PROMPT } from "../prompts/tutor.prompt.js";

// System prompt, then this conversation's history in order, then the current question once.
export function buildMessages(history, prompt) {
  return [{ role: "system", content: TUTOR_SYSTEM_PROMPT }, ...history, { role: "user", content: prompt }];
}

export async function generateReply(llm, id, history, prompt) {
  const messages = buildMessages(history, prompt);
  if (process.env.LOG_MODEL_INPUT === "1") {
    console.log(`[model input] conversation=${id} (${messages.length} messages)`);
    for (const m of messages) console.log(`   ${m.role.padEnd(9)} ${m.content.replace(/\s+/g, " ").slice(0, 90)}`);
  }
  const result = await llm.invoke(messages);
  const answer = result.text?.trim();
  if (!answer || answer.length > 30000) throw new Error("Invalid model response");
  return answer;
}
