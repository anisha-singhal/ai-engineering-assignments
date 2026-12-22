import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { buildMessages } from "../services/tutor.service.js";

test("messages are system, history in order, current prompt once", () => {
  const msgs = buildMessages([{ role: "user", content: "q1" }, { role: "assistant", content: "a1" }], "q2");
  assert.deepEqual(msgs.map((m) => m.role), ["system", "user", "assistant", "user"]);
});

// HTTP + MongoDB with a stubbed model. Needs TEST_MONGO_URI=mongodb://127.0.0.1:27017
const uri = process.env.TEST_MONGO_URI;
test("MongoDB-backed history", { skip: !uri }, async (t) => {
  process.env.GEMINI_API_KEY ||= "test";
  const { default: mongoose } = await import("mongoose");
  const { app } = await import("../app.js");
  const { llm } = await import("../llm.js");
  const { default: Conversation } = await import("../models/Conversation.js");
  const { default: Message } = await import("../models/Message.js");

  const options = { dbName: "tutor_test_" + randomUUID().replaceAll("-", "") };
  await mongoose.connect(uri, options);
  const server = app.listen(0, "127.0.0.1");
  await new Promise((r) => server.once("listening", r));
  t.after(async () => {
    server.close();
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  let input;
  t.mock.method(llm, "invoke", async (messages) => {
    input = messages;
    if (messages.at(-1).content === "fail") throw new Error("provider down");
    return { text: "answer to " + messages.at(-1).content };
  });
  const call = async (method, path, body, status = 200) => {
    const res = await fetch(`http://127.0.0.1:${server.address().port}/api${path}`, {
      method, body: body && JSON.stringify(body), headers: { "Content-Type": "application/json" },
    });
    assert.equal(res.status, status, `${method} ${path}`);
    return res.json();
  };
  const chat = (conversationId, prompt, status) => call("POST", "/tutor/chat", { conversationId, prompt }, status);

  await chat("a", "first question about closures", 200);
  assert.equal(await Conversation.countDocuments(), 1);
  assert.equal(await Message.countDocuments({ conversationId: "a" }), 2);
  await chat("a", "second", 200);
  assert.equal(await Message.countDocuments({ conversationId: "a" }), 4);
  assert.equal((await Conversation.findById("a")).title, "first question about closures");

  await mongoose.disconnect(); // simulate a restart: history must come back from MongoDB
  await mongoose.connect(uri, options);
  await chat("a", "third", 200);
  assert.deepEqual(input.map((m) => m.role), ["system", "user", "assistant", "user", "assistant", "user"]);

  await chat("b", "other", 200);
  assert.equal(input.length, 2, "no messages from conversation a");

  const list = await call("GET", "/conversations");
  assert.deepEqual(list.map((c) => c.id), ["b", "a"]);
  const { messages } = await call("GET", "/conversations/a/messages");
  assert.deepEqual(messages.map((m) => m.content).slice(0, 2), ["first question about closures", "answer to first question about closures"]);
  assert.deepEqual(Object.keys(messages[0]).sort(), ["content", "role"]);
  await call("GET", "/conversations/unknown/messages", undefined, 404);
  await call("GET", "/conversations/bad%20id/messages", undefined, 400);

  await chat("b", "fail", 502);
  assert.equal(await Message.countDocuments({ conversationId: "b" }), 2, "failed turn not written");
  await chat("", "x", 400);
  await chat("b", " ", 400);
});
