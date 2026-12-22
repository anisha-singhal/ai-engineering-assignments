import React, { useState } from "react";
import { sendMessage } from "./api.js";

const newChat = () => ({ id: crypto.randomUUID(), title: "New chat", messages: [] });

export default function App() {
  // Lazy initializer: the first chat ID is created once, not on every render or request.
  const [first] = useState(newChat);
  const [chats, setChats] = useState(() => ({ [first.id]: first })); // id -> { id, title, messages }
  const [order, setOrder] = useState(() => [first.id]);
  const [activeId, setActiveId] = useState(first.id);
  const [prompt, setPrompt] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const active = chats[activeId]; // visible transcript is derived from the active ID

  function startChat() {
    const chat = newChat();
    setChats((all) => ({ ...all, [chat.id]: chat }));
    setOrder((ids) => [chat.id, ...ids]);
    setActiveId(chat.id);
    setError("");
  }

  function selectChat(id) {
    setActiveId(id);
    setError("");
  }

  async function send(e) {
    e.preventDefault();
    const text = prompt.trim();
    if (!text || pending) return;
    const originId = activeId; // captured before awaiting, so the reply goes to the right chat
    setPending(true);
    setError("");
    try {
      const { response } = await sendMessage(originId, text);
      setChats((all) => {
        const chat = all[originId];
        return {
          ...all,
          [originId]: {
            ...chat,
            title: chat.messages.length ? chat.title : text.slice(0, 40),
            messages: [...chat.messages, { role: "user", content: text }, { role: "assistant", content: response }],
          },
        };
      });
      setPrompt("");
    } catch (err) {
      setError(err.message); // nothing is added to the transcript on failure
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="layout">
      <aside>
        <div className="brand">Tutor <span>Chats</span></div>
        <button onClick={startChat} disabled={pending}>+ New chat</button>
        <nav aria-label="Chats">
          {order.map((id) => (
            <button key={id} className={id === activeId ? "active" : ""} disabled={pending} onClick={() => selectChat(id)}>
              {chats[id].title}
            </button>
          ))}
        </nav>
        <small>CHATS LIVE IN THIS PAGE ONLY — A REFRESH CLEARS THEM</small>
      </aside>
      <main>
        <h1>{active.title}</h1>
        <small>Conversation ID: {active.id}</small>
        <section className="panel messages" role="log">
          {!active.messages.length && <p>No messages yet.</p>}
          {active.messages.map((m, i) => (
            <div className="bubble" key={i}>
              <strong>{m.role === "user" ? "You" : "Tutor"}</strong>
              <p>{m.content}</p>
            </div>
          ))}
          {pending && <p role="status">Tutor is thinking…</p>}
        </section>
        {error && <div role="alert" className="error">{error}</div>}
        <form onSubmit={send}>
          <textarea aria-label="Message" maxLength={4000} value={prompt} disabled={pending}
            placeholder="Ask a coding question…" onChange={(e) => setPrompt(e.target.value)} />
          <div className="actions">
            <button disabled={pending || !prompt.trim()}>Send</button>
          </div>
        </form>
      </main>
    </div>
  );
}
