import * as stateless from "./stateless.js";
import * as array from "./array.js";
import * as map from "./map.js";

const stores = { stateless, array, map };
export const mode = process.env.MEMORY_MODE || "map";
if (!stores[mode]) throw new Error(`MEMORY_MODE must be one of: ${Object.keys(stores).join(", ")}`);
export const memory = stores[mode];
