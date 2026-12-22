import test from "node:test";
import assert from "node:assert/strict";
import * as map from "../services/memory/map.js";
import * as array from "../services/memory/array.js";
import { askTutor, buildMessages } from "../services/tutor.service.js";
import { isValidId, isValidPrompt } from "../controllers/tutor.controller.js";

const turn = (u, a) => [{ role: "user", content: u }, { role: "assistant", content: a }];

test("Map memory isolates conversations and clears one ID only", () => {
  map.saveTurn("a", ...turn("I like JavaScript", "Noted"));
  map.saveTurn("b", ...turn("I like Python", "Noted"));
  assert.equal(map.getHistory("a")[0].content, "I like JavaScript");
  assert.equal(map.getHistory("b").length, 2);
  map.clear("a");
  assert.deepEqual(map.getHistory("a"), []);
  assert.equal(map.getHistory("b").length, 2);
  assert.deepEqual(map.getHistory("never-seen"), []);
});

test("array memory leaks history across IDs (why it is unsafe)", () => {
  array.saveTurn("a", ...turn("secret A", "ok"));
  assert.equal(array.getHistory("b")[0].content, "secret A");
  array.clear();
});

test("messages are system, history in order, current prompt once", () => {
  const msgs = buildMessages(turn("q1", "a1"), "q2");
  assert.deepEqual(msgs.map((m) => m.role), ["system", "user", "assistant", "user"]);
  assert.equal(msgs.filter((m) => m.content === "q2").length, 1);
});

test("failed or empty model call leaves history unchanged", async () => {
  map.clear("c");
  map.saveTurn("c", ...turn("q1", "a1"));
  const failing = { invoke: async () => { throw new Error("down"); } };
  const empty = { invoke: async () => ({ text: "  " }) };
  await assert.rejects(askTutor(failing, map, "c", "q2"));
  await assert.rejects(askTutor(empty, map, "c", "q2"));
  assert.equal(map.getHistory("c").length, 2);
  await askTutor({ invoke: async () => ({ text: "a2" }) }, map, "c", "q2");
  assert.equal(map.getHistory("c").length, 4);
});

test("ID and prompt validation", () => {
  for (const ok of ["chat-1", "A_b-9", "x".repeat(100)]) assert.ok(isValidId(ok));
  for (const bad of [undefined, "", "x".repeat(101), "has space", "../etc", 42]) assert.equal(isValidId(bad), false);
  assert.equal(isValidPrompt("  "), false);
  assert.equal(isValidPrompt("x".repeat(4001)), false);
});
