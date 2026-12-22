import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";

// Only this conversation's messages, oldest first, as plain { role, content } objects.
export async function getHistory(conversationId) {
  const rows = await Message.find({ conversationId })
    .sort({ createdAt: 1, _id: 1 })
    .select({ role: 1, content: 1, _id: 0 })
    .lean();
  return rows.map(({ role, content }) => ({ role, content }));
}

// Called only after a successful answer. Two writes, NOT atomic: if the second
// fails, the conversation metadata exists without this turn's messages.
export async function saveTurn(conversationId, prompt, answer) {
  await Conversation.updateOne(
    { _id: conversationId },
    { $setOnInsert: { title: prompt.slice(0, 100) } }, // title set on first turn only
    { upsert: true, timestamps: true },                 // updatedAt bumps every turn
  );
  // insertMany keeps array order; ObjectIds are increasing, so user sorts before assistant.
  await Message.insertMany([
    { conversationId, role: "user", content: prompt },
    { conversationId, role: "assistant", content: answer },
  ]);
}

export async function listConversations() {
  const rows = await Conversation.find().sort({ updatedAt: -1, _id: 1 }).lean();
  return rows.map(({ _id, title, updatedAt }) => ({ id: _id, title, updatedAt }));
}

export const conversationExists = (id) => Conversation.exists({ _id: id });
