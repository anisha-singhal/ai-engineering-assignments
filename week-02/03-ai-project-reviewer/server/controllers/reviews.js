import Rubric from "../models/Rubric.js";
import Submission from "../models/Submission.js";
import Review from "../models/Review.js";
import { generateText } from "../services/llm.service.js";
import { REVIEWER_SYSTEM_PROMPT, buildReviewPrompt } from "../prompts/reviewer.prompt.js";
import { isObjectId, isText } from "./validate.js";

export async function generateReview(req, res) {
  if (!isObjectId(req.params.id)) return res.status(400).json({ error: "Invalid submission ID" });
  const submission = await Submission.findById(req.params.id).lean();
  if (!submission) return res.status(404).json({ error: "Submission not found" });
  const rubric = await Rubric.findById(submission.rubricId).lean(); // a ref is not an enforced foreign key
  if (!rubric) return res.status(404).json({ error: "Rubric for this submission not found" });

  let draftFeedback;
  try {
    draftFeedback = await generateText(REVIEWER_SYSTEM_PROMPT, buildReviewPrompt(rubric, submission));
  } catch (error) {
    console.error("AI call failed:", error.message);
    return res.status(502).json({ error: "AI service failed. No review was created." });
  }
  // Always a new draft: never overwrites an approved review.
  res.status(201).json(await Review.create({ submissionId: submission._id, draftFeedback }));
}

export async function listReviews(req, res) {
  if (!isObjectId(req.params.id)) return res.status(400).json({ error: "Invalid submission ID" });
  if (!(await Submission.exists({ _id: req.params.id }))) return res.status(404).json({ error: "Submission not found" });
  res.json(await Review.find({ submissionId: req.params.id }).sort({ createdAt: -1 }).lean());
}

export async function approveReview(req, res) {
  const { finalFeedback } = req.body ?? {};
  if (!isObjectId(req.params.id)) return res.status(400).json({ error: "Invalid review ID" });
  if (!isText(finalFeedback, 20000)) return res.status(400).json({ error: "finalFeedback must be non-empty text (max 20000 chars)" });

  // Conditional update: only a draft can become approved, even with two clicks at once.
  const review = await Review.findOneAndUpdate(
    { _id: req.params.id, status: "draft" },
    { status: "approved", finalFeedback: finalFeedback.trim() },
    { new: true, runValidators: true },
  );
  if (!review) {
    const exists = await Review.exists({ _id: req.params.id });
    return exists
      ? res.status(409).json({ error: "Review is already approved" })
      : res.status(404).json({ error: "Review not found" });
  }
  await Submission.updateOne({ _id: review.submissionId }, { status: "reviewed" });
  res.json(review);
}
