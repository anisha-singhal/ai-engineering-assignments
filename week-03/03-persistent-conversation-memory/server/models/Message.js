import mongoose from "mongoose";

const schema = new mongoose.Schema({
  // A reference by convention only; MongoDB does not enforce it like a foreign key.
  conversationId: { type: String, ref: "Conversation", required: true },
  role: { type: String, enum: ["user", "assistant"], required: true },
  content: { type: String, required: true, maxlength: 30000 },
}, { timestamps: true });

// Serves "this conversation's messages in order"; _id breaks createdAt ties.
schema.index({ conversationId: 1, createdAt: 1, _id: 1 });

export default mongoose.model("Message", schema);
