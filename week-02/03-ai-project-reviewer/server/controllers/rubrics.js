import Rubric from "../models/Rubric.js";
import Submission from "../models/Submission.js";
import { isObjectId } from "./validate.js";

export async function createRubric(req, res) {
  const { title, criteria, assignmentInstructions } = req.body ?? {};
  res.status(201).json(await Rubric.create({ title, criteria, assignmentInstructions }));
}

export async function listRubrics(req, res) {
  res.json(await Rubric.find().sort({ createdAt: -1 }).lean());
}

export async function createSubmission(req, res) {
  const { rubricId, projectName, summary, codeExcerpt } = req.body ?? {};
  if (!isObjectId(rubricId)) return res.status(400).json({ error: "A valid rubricId is required" });
  if (!(await Rubric.exists({ _id: rubricId }))) return res.status(404).json({ error: "Rubric not found" });
  res.status(201).json(await Submission.create({ rubricId, projectName, summary, codeExcerpt }));
}

export async function listSubmissions(req, res) {
  res.json(await Submission.find().populate("rubricId", "title").sort({ createdAt: -1 }).lean());
}
