import InterviewProfile from "../models/InterviewProfile.js";
import PracticeSet from "../models/PracticeSet.js";
import AnswerReview from "../models/AnswerReview.js";
import { generateText } from "../services/llm.service.js";
import { INTERVIEWER_SYSTEM_PROMPT, buildQuestionPrompt } from "../prompts/interviewer.prompt.js";
import { EVALUATOR_SYSTEM_PROMPT, buildReviewPrompt } from "../prompts/evaluator.prompt.js";
import { isObjectId, isText } from "./validate.js";

// Provider errors -> 502 here; database errors propagate to the 500 handler.
async function askModel(res, system, user) {
  try {
    return await generateText(system, user);
  } catch (error) {
    console.error("AI call failed:", error.message);
    res.status(502).json({ error: "AI service failed. Nothing was saved." });
    return null;
  }
}

export async function generatePractice(req, res) {
  const { profileId, questionCount } = req.body ?? {};
  if (!isObjectId(profileId)) return res.status(400).json({ error: "A valid profileId is required" });
  if (!Number.isInteger(questionCount) || questionCount < 1 || questionCount > 10) {
    return res.status(400).json({ error: "questionCount must be an integer from 1 to 10" });
  }
  const profile = await InterviewProfile.findById(profileId).lean(); // saved profile, not client data
  if (!profile) return res.status(404).json({ error: "Profile not found" });

  const questionsText = await askModel(res, INTERVIEWER_SYSTEM_PROMPT, buildQuestionPrompt(profile, questionCount));
  if (!questionsText) return;
  res.status(201).json(await PracticeSet.create({ profileId, questionCount, questionsText }));
}

export async function reviewAnswer(req, res) {
  const { profileId, question, answer } = req.body ?? {};
  if (!isObjectId(profileId)) return res.status(400).json({ error: "A valid profileId is required" });
  if (!isText(question, 2000) || !isText(answer, 5000)) {
    return res.status(400).json({ error: "question (max 2000 chars) and answer (max 5000 chars) must be non-empty" });
  }
  const profile = await InterviewProfile.findById(profileId).lean();
  if (!profile) return res.status(404).json({ error: "Profile not found" });

  const feedback = await askModel(res, EVALUATOR_SYSTEM_PROMPT, buildReviewPrompt(profile, question.trim(), answer.trim()));
  if (!feedback) return;
  res.status(201).json(await AnswerReview.create({ profileId, question: question.trim(), answer: answer.trim(), feedback }));
}
