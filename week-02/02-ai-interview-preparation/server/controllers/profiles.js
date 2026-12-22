import InterviewProfile from "../models/InterviewProfile.js";
import AnswerReview from "../models/AnswerReview.js";
import { isObjectId } from "./validate.js";

export async function createProfile(req, res) {
  const { role, experienceLevel, topics } = req.body ?? {};
  // Mongoose validation errors become 400 in the error handler.
  res.status(201).json(await InterviewProfile.create({ role, experienceLevel, topics }));
}

export async function listProfiles(req, res) {
  res.json(await InterviewProfile.find().sort({ createdAt: -1 }).lean());
}

export async function listReviews(req, res) {
  if (!isObjectId(req.params.id)) return res.status(400).json({ error: "Invalid profile ID" });
  if (!(await InterviewProfile.exists({ _id: req.params.id }))) return res.status(404).json({ error: "Profile not found" });
  res.json(await AnswerReview.find({ profileId: req.params.id }).sort({ createdAt: -1 }).lean());
}
