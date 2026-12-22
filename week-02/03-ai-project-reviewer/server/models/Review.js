import mongoose from "mongoose";

// draftFeedback is AI output; finalFeedback is what the instructor approved.
const schema = new mongoose.Schema({
  submissionId: { type: mongoose.Schema.Types.ObjectId, ref: "Submission", required: true, index: true },
  draftFeedback: { type: String, required: true, maxlength: 20000 },
  finalFeedback: { type: String, maxlength: 20000 },
  status: { type: String, enum: ["draft", "approved"], default: "draft" },
}, { timestamps: true });

export default mongoose.model("Review", schema);
