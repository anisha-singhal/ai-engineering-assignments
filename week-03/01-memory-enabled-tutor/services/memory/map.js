// Milestone 3: one history array per conversation ID.
// Lives in server RAM: lost on restart and grows without limit.
const conversations = new Map();

export const getHistory = (id) => [...(conversations.get(id) ?? [])]; // unseen ID -> empty history

export function saveTurn(id, user, assistant) {
  if (!conversations.has(id)) conversations.set(id, []);
  conversations.get(id).push(user, assistant);
}

export const clear = (id) => conversations.delete(id);
