import mongoose from "mongoose";

const schema = new mongoose.Schema({
  role: { type: String, required: true, trim: true, maxlength: 100 },
  experienceLevel: { type: String, required: true, enum: ["Beginner", "Intermediate", "Advanced"] },
  topics: {
    type: [{ type: String, trim: true, maxlength: 60 }],
    validate: { validator: (v) => v.length > 0 && v.length <= 15 && v.every(Boolean), message: "topics must be a non-empty list (max 15) of non-empty strings" },
  },
}, { timestamps: true });

export default mongoose.model("InterviewProfile", schema);
