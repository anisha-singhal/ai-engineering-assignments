import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

// HTTP tests with a stubbed model. Needs TEST_MONGO_URI=mongodb://127.0.0.1:27017
const uri = process.env.TEST_MONGO_URI;
test("profiles, practice and reviews", { skip: !uri }, async (t) => {
  process.env.GEMINI_API_KEY ||= "test";
  const { default: mongoose } = await import("mongoose");
  const { app } = await import("../app.js");
  const { llm } = await import("../services/llm.service.js");
  const { default: PracticeSet } = await import("../models/PracticeSet.js");
  const { default: AnswerReview } = await import("../models/AnswerReview.js");

  await mongoose.connect(uri, { dbName: "interview_test_" + randomUUID().replaceAll("-", "") });
  const server = app.listen(0, "127.0.0.1");
  await new Promise((r) => server.once("listening", r));
  t.after(async () => {
    server.close();
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  let calls = 0, reply = "1. Q";
  t.mock.method(llm, "invoke", async (messages) => {
    calls++;
    if (reply === "THROW") throw new Error("provider down");
    return { text: reply };
  });
  const call = async (path, body, status = 200) => {
    const res = await fetch(`http://127.0.0.1:${server.address().port}/api${path}`, {
      method: body ? "POST" : "GET", body: body && JSON.stringify(body),
      headers: { "Content-Type": "application/json" },
    });
    assert.equal(res.status, status, path);
    return res.json();
  };

  await call("/profiles", { role: "Frontend Developer", experienceLevel: "Expert", topics: ["React"] }, 400);
  await call("/profiles", { role: "Frontend Developer", experienceLevel: "Intermediate", topics: [] }, 400);
  const p = await call("/profiles", { role: "Frontend Developer", experienceLevel: "Intermediate", topics: ["JavaScript", "React"] }, 201);
  assert.equal((await call("/profiles")).length, 1);

  await call("/practice/generate", { profileId: p._id, questionCount: 11 }, 400);
  await call("/practice/generate", { profileId: p._id, questionCount: 2.5 }, 400);
  await call("/practice/generate", { profileId: "0123456789abcdef01234567", questionCount: 5 }, 404);
  await call("/practice/review", { profileId: p._id, question: "Q", answer: "  " }, 400);
  assert.equal(calls, 0, "invalid requests never reach the model");

  const set = await call("/practice/generate", { profileId: p._id, questionCount: 5 }, 201);
  assert.equal(set.questionsText, "1. Q");
  reply = "Verdict: Correct";
  await call("/practice/review", { profileId: p._id, question: "Closures?", answer: "..." }, 201);

  for (const r of ["THROW", "   "]) {
    reply = r;
    await call("/practice/generate", { profileId: p._id, questionCount: 3 }, 502);
    await call("/practice/review", { profileId: p._id, question: "Closures?", answer: "..." }, 502);
  }
  assert.equal(await PracticeSet.countDocuments(), 1, "failed calls save nothing");
  assert.equal(await AnswerReview.countDocuments(), 1);
  assert.equal((await call(`/profiles/${p._id}/reviews`)).length, 1);
  await call("/profiles/bad-id/reviews", undefined, 400);
});
