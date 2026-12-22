import express from "express";
import { chat, listAll, messages } from "./controllers/tutor.controller.js";

export const app = express();
app.use(express.json({ limit: "20kb" }));
app.post("/api/tutor/chat", chat);
app.get("/api/conversations", listAll);
app.get("/api/conversations/:id/messages", messages);
app.use((req, res) => res.status(404).json({ error: "Route not found" }));
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid JSON body" });
  console.error(err.message);
  res.status(500).json({ error: "Server error" });
});
