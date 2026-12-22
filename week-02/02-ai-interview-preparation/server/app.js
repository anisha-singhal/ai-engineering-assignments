import express from "express";
import cors from "cors";
import api from "./routes/api.js";

export const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5174" }));
app.use(express.json({ limit: "50kb" }));
app.use("/api", api);
app.use((req, res) => res.status(404).json({ error: "Route not found" }));
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid JSON body" });
  if (err.name === "ValidationError" || err.name === "CastError") return res.status(400).json({ error: err.message });
  console.error("Server error:", err.name, err.message);
  res.status(500).json({ error: "Database or server error" });
});
