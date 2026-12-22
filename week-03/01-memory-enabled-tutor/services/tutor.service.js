import { TUTOR_SYSTEM_PROMPT } from "../prompts/tutor.prompt.js";

// System prompt, then this conversation's history in order, then the current question once.
export function buildMessages(history, prompt) {
  return [{ role: "system", content: TUTOR_SYSTEM_PROMPT }, ...history, { role: "user", content: prompt }];
}

function logInput(id, messages) {
  if (process.env.LOG_MODEL_INPUT !== "1") return;
  console.log(`[model input] conversation=${id} (${messages.length} messages)`);
  for (const m of messages) console.log(`   ${m.role.padEnd(9)} ${m.content.replace(/\s+/g, " ").slice(0, 90)}`);
}

// Stores the turn only after a successful, non-empty answer.
export async function askTutor(llm, memory, id, prompt) {
  const messages = buildMessages(memory.getHistory(id), prompt);
  logInput(id, messages);
  const result = await llm.invoke(messages);
  const answer = result.text?.trim();
  if (!answer) throw new Error("Empty model response");
  memory.saveTurn(id, { role: "user", content: prompt }, { role: "assistant", content: answer });
  return answer;
}
