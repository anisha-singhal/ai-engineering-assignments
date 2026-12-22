import { llm } from "../services/llm.service.js";
import { STUDY_ASSISTANT_SYSTEM_PROMPT } from "../prompts/ChatSystemPrompt.js";
import StudyGoal from "../models/StudyGoal.js";
import StudyPlan from "../models/StudyPlan.js";
import { generateStudyPlan } from "../services/planner.service.js";
import Conversation from "../models/Conversation.js";
import { validId, validPrompt, reply } from "../services/memory.service.js";
import { isObjectId, countPlanDays, dayRangeError, MAX_PLAN_CHARS } from "../services/plan-rules.js";

// Shared by generate, preview and confirm: validate the ID, load the signed-in
// user's goal from MongoDB and check the date window. Sends the error itself.
async function loadPlannableGoal(req, res) {
  const { goalId } = req.body ?? {};
  if (!isObjectId(goalId)) {
    res.status(400).json({ error: "A valid goal ID is required" });
    return null;
  }
  const goal = await StudyGoal.findOne({ _id: goalId, owner: req.owner });
  if (!goal) {
    res.status(404).json({ error: "Study goal not found" });
    return null;
  }
  const days = countPlanDays(goal.deadline);
  const error = dayRangeError(days);
  if (error) {
    res.status(400).json({ error });
    return null;
  }
  return { goal, days };
}

// Model failures are 502; database errors fall through to the 500 handler.
async function generateOr502(goal, days, res) {
  try {
    return await generateStudyPlan(goal, days);
  } catch (error) {
    console.error("Plan generation failed:", error.message);
    res.status(502).json({ error: "AI service could not generate a plan. Try again." });
    return null;
  }
}

const saveAiPlan = (owner, goal, generatedPlan) =>
  StudyPlan.create({
    owner,
    goalId: goal._id,
    title: `AI Study Plan: ${goal.subject}`.slice(0, 120),
    generatedPlan,
    source: "ai",
    tasks: [],
  });

// Original one-step endpoint: generate and save immediately.
export async function generatePlan(req, res) {
  const found = await loadPlannableGoal(req, res);
  if (!found) return;
  const generatedPlan = await generateOr502(found.goal, found.days, res);
  if (!generatedPlan) return;
  res.status(201).json(await saveAiPlan(req.owner, found.goal, generatedPlan));
}

// Preview: generate only. Never writes to MongoDB.
export async function previewPlan(req, res) {
  const found = await loadPlannableGoal(req, res);
  if (!found) return;
  const { goal, days } = found;
  const generatedPlan = await generateOr502(goal, days, res);
  if (!generatedPlan) return;
  res.json({
    goalId: goal.id,
    days,
    availableHours: days * goal.hoursPerDay,
    goalVersion: goal.updatedAt.toISOString(),
    generatedPlan,
  });
}

// Confirm: save the student-approved draft. No new model call.
export async function confirmPlan(req, res) {
  const { goalVersion, generatedPlan } = req.body ?? {};
  if (typeof goalVersion !== "string" || typeof generatedPlan !== "string" ||
      !generatedPlan.trim() || generatedPlan.length > MAX_PLAN_CHARS) {
    return res.status(400).json({ error: `Provide goalVersion and a non-blank plan of at most ${MAX_PLAN_CHARS} characters` });
  }
  const found = await loadPlannableGoal(req, res); // re-checks the goal and dates now
  if (!found) return;
  if (found.goal.updatedAt.toISOString() !== goalVersion) {
    return res.status(409).json({ error: "This goal changed after the preview. Generate a new preview." });
  }
  res.status(201).json(await saveAiPlan(req.owner, found.goal, generatedPlan.trim()));
}

export async function chat(req, res) {
  const { prompt, conversationId } = req.body ?? {};
  if (!validId(conversationId) || !validPrompt(prompt)) {
    return res.status(400).json({ error: "Provide a chat ID and 1–4000 characters." });
  }

  const thread = await Conversation.findOne({ _id: conversationId, owner: req.owner });
  if (!thread) return res.status(404).json({ error: "Conversation not found" });
  // Keep even worst-case UTF-8 transcripts below MongoDB's document size limit.
  if (thread.messages.length >= 200) {
    return res.status(409).json({ error: "100 turns reached. Start a new chat." });
  }
  const plan = thread.planId
    ? await StudyPlan.findOne({ _id: thread.planId, owner: req.owner }).populate({ path: "goalId", match: { owner: req.owner } }).lean()
    : null;
  if (thread.planId && !plan) {
    return res.status(409).json({ error: "Plan deleted. Start a new chat." });
  }

  let response;
  try {
    const system = STUDY_ASSISTANT_SYSTEM_PROMPT + "\nToday's date (India): " +
      new Date().toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "long" });
    response = await reply(thread, prompt.trim(), plan, system, llm);
  } catch {
    return res.status(502).json({ error: "AI service failed. Try again." });
  }
  try {
    await thread.save();
  } catch (err) {
    if (err.name !== "VersionError" && err.name !== "DocumentNotFoundError") throw err;
    return res.status(409).json({ error: "Chat changed. Reload before retrying." });
  }
  res.json({ response, title: thread.title });
}
