import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { getTotal, getBreakdown, getCategory, getBudgetStatus, addExpense } from "./expenses.js";

const log = (name, input, output) =>
  console.log(`  [tool executed] ${name} ${JSON.stringify(input)} -> ${JSON.stringify(output)}`);

// Wrap a plain function as a logged tool returning JSON text.
const logged = (name, fn) => async (input, config) => {
  const output = fn(input, config);
  log(name, input, output);
  return JSON.stringify(output);
};

export const totalTool = tool(logged("get_total_expenses", () => ({ currency: "INR", totalSpent: getTotal() })), {
  name: "get_total_expenses",
  description: "Total amount spent this month across all categories (INR).",
  schema: z.object({}),
});

export const categoryTool = tool(logged("get_category_expenses", ({ category }) => getCategory(category)), {
  name: "get_category_expenses",
  description: "Amount spent in ONE category (INR), or a not-found result for categories with no records.",
  schema: z.object({ category: z.string().min(1).describe("Category name, e.g. food, travel, shopping") }),
});

export const breakdownTool = tool(logged("get_expense_breakdown", () => ({ currency: "INR", byCategory: getBreakdown() })), {
  name: "get_expense_breakdown",
  description: "Spending grouped by category (INR). Use it to find the highest category or to ground saving suggestions.",
  schema: z.object({}),
});

export const budgetTool = tool(logged("get_budget_status", ({ proposedAmount }) => ({ currency: "INR", ...getBudgetStatus(proposedAmount) })), {
  name: "get_budget_status",
  description: "Monthly budget, total spent and remaining balance (INR). Pass proposedAmount to check whether a planned purchase fits; the exact overshoot is calculated for you.",
  schema: z.object({
    proposedAmount: z.number().positive().finite().optional().describe("Planned extra spend in INR"),
  }),
});

// Bonus: writes only when the HTTP request explicitly authorized changes.
// The check is application logic (request config), not a model instruction.
export const addExpenseTool = tool(
  logged("add_expense", ({ category, amount }, config) =>
    config?.configurable?.allowWrites === true
      ? { added: addExpense(category, amount), note: "Saved in memory only; resets when the server restarts." }
      : { added: false, error: "Not authorized. The user must resend the request with \"authorizeChanges\": true to add expenses." }),
  {
    name: "add_expense",
    description: "Add a new expense (INR). Only succeeds if the user authorized changes for this request.",
    schema: z.object({
      category: z.string().min(1).describe("Expense category"),
      amount: z.number().positive().finite().describe("Positive amount in INR"),
    }),
  },
);

export const tools = [totalTool, categoryTool, breakdownTool, budgetTool, addExpenseTool];
