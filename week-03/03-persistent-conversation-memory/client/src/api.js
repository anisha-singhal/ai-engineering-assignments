async function request(path, options) {
  const res = await fetch("/api" + path, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export const sendMessage = (conversationId, prompt) =>
  request("/tutor/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ conversationId, prompt }),
  });

export const listConversations = () => request("/conversations");
export const getMessages = (id) => request(`/conversations/${id}/messages`);
