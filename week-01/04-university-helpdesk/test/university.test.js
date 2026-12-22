import test from "node:test";
import assert from "node:assert/strict";
import { getUniversityInformation, universityTool } from "../university.js";

test("lookup normalizes case and spaces", () => {
  assert.equal(getUniversityInformation("  Fees ").information, "The semester fee payment deadline is December 5.");
});

test("unknown topic returns a not-found result", () => {
  assert.equal(getUniversityInformation("hostel wifi").found, false);
});

test("tool validates its input with Zod", async () => {
  assert.equal(JSON.parse(await universityTool.invoke({ topic: "library" })).found, true);
  await assert.rejects(universityTool.invoke({ topic: 42 }));
});
