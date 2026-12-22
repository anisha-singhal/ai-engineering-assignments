import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { countPlanDays, dayRangeError } from "../services/plan-rules.js";

const DAY = 86400000;

test("inclusive UTC calendar days", () => {
  const now = new Date("2026-12-22T18:30:00Z");
  assert.equal(countPlanDays(new Date("2026-12-22T00:00:00Z"), now), 1); // deadline today
  assert.equal(countPlanDays(new Date("2026-12-26T00:00:00Z"), now), 5); // four days later
  assert.equal(countPlanDays(new Date("2026-12-21T23:59:00Z"), now), 0);
  assert.equal(dayRangeError(0), "Study goal deadline has already passed");
  assert.match(dayRangeError(31), /30 days/);
  assert.equal(dayRangeError(30), null);
});

// HTTP flow with a stubbed model. Needs a local test MongoDB: TEST_MONGO_URI=mongodb://127.0.0.1:27017
const uri = process.env.TEST_MONGO_URI;
test("preview / confirm HTTP flow", { skip: !uri }, async (t) => {
  process.env.JWT_SECRET = randomUUID() + randomUUID();
  process.env.GEMINI_API_KEY ||= "test";
  const { default: express } = await import("express");
  const { default: cookieParser } = await import("cookie-parser");
  const { default: mongoose } = await import("mongoose");
  const { default: auth, apiGuard, requireUser } = await import("../routes/auth.js");
  const { default: goals } = await import("../routes/goals.js");
  const { default: plans } = await import("../routes/plans.js");
  const { default: StudyPlan } = await import("../models/StudyPlan.js");
  const { llm } = await import("../services/llm.service.js");

  const dbName = "plan_test_" + randomUUID().replaceAll("-", "");
  await mongoose.connect(uri, { dbName });
  const app = express();
  app.use(express.json(), cookieParser(), apiGuard);
  app.use("/auth", auth);
  app.use(requireUser);
  app.use("/goals", goals);
  app.use("/plans", plans);
  app.use((err, req, res, next) => res.status(err.name === "CastError" ? 400 : 500).json({ error: err.name }));
  const server = app.listen(0, "127.0.0.1");
  await new Promise((r) => server.once("listening", r));
  t.after(async () => {
    server.close();
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  let calls = 0;
  let answer = "Day 1: Hooks (1.5h)";
  t.mock.method(llm, "invoke", async () => { calls++; return { text: answer }; });

  let cookie = "";
  async function request(path, body, status, method = body ? "POST" : "GET") {
    const res = await fetch(`http://127.0.0.1:${server.address().port}${path}`, {
      method, body: body && JSON.stringify(body),
      headers: { "Content-Type": "application/json", "X-StudyPilot": "1", Cookie: cookie },
    });
    if (res.headers.has("set-cookie")) cookie = res.headers.get("set-cookie").split(";")[0];
    assert.equal(res.status, status, path);
    return res.status === 204 ? null : res.json();
  }

  await request("/auth/signup", { email: "student@example.com", password: "classroom-test" }, 201);
  const goal = await request("/goals", {
    subject: "React", topics: ["Hooks", "Routing", "Redux"], proficiency: "Beginner",
    deadline: new Date(Date.now() + 4 * DAY), hoursPerDay: 1.5,
  }, 201);

  const preview = await request("/plans/preview", { goalId: goal._id }, 200);
  assert.equal(preview.days, 5);
  assert.equal(preview.availableHours, 7.5);
  await request("/plans/preview", { goalId: goal._id }, 200); // regenerate
  assert.equal(await StudyPlan.countDocuments(), 0, "preview never saves");

  await request("/plans/preview", { goalId: "not-an-id" }, 400);
  await request("/plans/preview", { goalId: "0123456789abcdef01234567" }, 404);

  const callsBefore = calls;
  const past = await request("/goals", { subject: "Old", topics: ["x"], deadline: new Date(Date.now() - 2 * DAY), hoursPerDay: 1 }, 201);
  const far = await request("/goals", { subject: "Far", topics: ["x"], deadline: new Date(Date.now() + 40 * DAY), hoursPerDay: 1 }, 201);
  const today = await request("/goals", { subject: "Today", topics: ["x"], deadline: new Date(), hoursPerDay: 2 }, 201);
  await request("/plans/preview", { goalId: past._id }, 400);
  await request("/plans/preview", { goalId: far._id }, 400);
  assert.equal(calls, callsBefore, "date errors never reach the model");
  assert.equal((await request("/plans/preview", { goalId: today._id }, 200)).days, 1);

  const confirm = { goalId: goal._id, goalVersion: preview.goalVersion, generatedPlan: preview.generatedPlan };
  await request("/plans/confirm", { ...confirm, generatedPlan: "  " }, 400);
  await request("/plans/confirm", { ...confirm, generatedPlan: "x".repeat(50001) }, 400);
  const callsBeforeConfirm = calls;
  const saved = await request("/plans/confirm", confirm, 201);
  assert.equal(calls, callsBeforeConfirm, "confirm does not call the model");
  assert.equal(saved.source, "ai");
  assert.equal(saved.goalId, goal._id);
  assert.equal(await StudyPlan.countDocuments(), 1);

  await new Promise((r) => setTimeout(r, 5)); // make sure updatedAt moves
  await request("/goals/" + goal._id, { hoursPerDay: 2 }, 200, "PATCH");
  await request("/plans/confirm", confirm, 409);

  answer = "   ";
  await request("/plans/preview", { goalId: goal._id }, 502);
  t.mock.method(llm, "invoke", async () => { throw new Error("provider down"); });
  await request("/plans/preview", { goalId: goal._id }, 502);
  assert.equal(await StudyPlan.countDocuments(), 1, "failures save nothing");
});
