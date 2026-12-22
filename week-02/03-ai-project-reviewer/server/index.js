import "dotenv/config";
import { app } from "./app.js";
import { connectDB } from "./config/db.js";

try {
  await connectDB();
  const port = process.env.PORT || 8003;
  app.listen(port, () => console.log("Project reviewer API on port", port));
} catch (err) {
  console.error("Database startup failed:", err.message);
  process.exit(1);
}
