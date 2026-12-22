import test from "node:test";
import assert from "node:assert/strict";
import { expenses, getTotal, getBreakdown, getCategory, getBudgetStatus, addExpense } from "../expenses.js";
import { budgetTool, addExpenseTool } from "../tools.js";

test("matches the reference table", () => {
  assert.equal(getTotal(), 13500);
  assert.deepEqual(getBreakdown(), { food: 2200, travel: 1800, shopping: 5500, entertainment: 2200, utilities: 1800 });
  assert.equal(getCategory(" Food ").amount, 2200);
  assert.equal(getBudgetStatus().remaining, 6500);
});

test("unknown category, empty data and exceeded budget", () => {
  assert.equal(getCategory("rent").found, false);
  assert.equal(getTotal([]), 0);
  assert.deepEqual(getBreakdown([]), {});
  const s = getBudgetStatus(8000);
  assert.equal(s.withinBudget, false);
  assert.equal(s.exceedsBy, 1500);
});

test("read-only helpers do not mutate starter data; add works on a copy", () => {
  const copy = expenses.map((e) => ({ ...e }));
  assert.equal(addExpense("Rent", 5000, copy).id, 11);
  assert.equal(expenses.length, 10);
});

test("tool schemas reject bad amounts; add_expense needs authorization", async () => {
  await assert.rejects(budgetTool.invoke({ proposedAmount: -5 }));
  await assert.rejects(addExpenseTool.invoke({ category: "food", amount: 0 }));
  const denied = JSON.parse(await addExpenseTool.invoke({ category: "food", amount: 100 }));
  assert.equal(denied.added, false);
  assert.equal(expenses.length, 10);
});
