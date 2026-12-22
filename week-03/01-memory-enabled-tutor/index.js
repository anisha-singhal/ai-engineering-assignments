import "dotenv/config";
import { app } from "./app.js";
import { mode } from "./services/memory/index.js";

const port = process.env.PORT || 8010;
app.listen(port, () => console.log(`Tutor API on port ${port} (MEMORY_MODE=${mode})`));
