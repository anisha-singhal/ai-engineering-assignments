import mongoose from "mongoose";

// _id is the client's conversation ID string (e.g. a UUID).
const schema = new mongoose.Schema({
  _id: { type: String, required: true },
  title: { type: String, required: true, maxlength: 100 },
}, { timestamps: true });

export default mongoose.model("Conversation", schema);
