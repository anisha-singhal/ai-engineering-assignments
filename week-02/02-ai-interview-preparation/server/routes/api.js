import { Router } from "express";
import { createProfile, listProfiles, listReviews } from "../controllers/profiles.js";
import { generatePractice, reviewAnswer } from "../controllers/practice.js";

const router = Router();
router.route("/profiles").get(listProfiles).post(createProfile);
router.get("/profiles/:id/reviews", listReviews);
router.post("/practice/generate", generatePractice);
router.post("/practice/review", reviewAnswer);
export default router;
