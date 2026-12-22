// Starter data: INR, one simulated month. In-memory only; resets on restart.
export const expenses = [
  { id: 1, category: "food", amount: 450 },
  { id: 2, category: "travel", amount: 1200 },
  { id: 3, category: "shopping", amount: 2500 },
  { id: 4, category: "food", amount: 800 },
  { id: 5, category: "entertainment", amount: 1500 },
  { id: 6, category: "travel", amount: 600 },
  { id: 7, category: "food", amount: 950 },
  { id: 8, category: "shopping", amount: 3000 },
  { id: 9, category: "utilities", amount: 1800 },
  { id: 10, category: "entertainment", amount: 700 },
];
export const monthlyBudget = 20000;

// Deterministic business logic: same data -> same numbers. No LLM arithmetic.
export const getTotal = (list = expenses) => list.reduce((sum, e) => sum + e.amount, 0);

export function getBreakdown(list = expenses) {
  return list.reduce((acc, e) => ({ ...acc, [e.category]: (acc[e.category] ?? 0) + e.amount }), {});
}

export function getCategory(category, list = expenses) {
  const wanted = category.trim().toLowerCase();
  const rows = list.filter((e) => e.category === wanted);
  return rows.length
    ? { found: true, category: wanted, amount: getTotal(rows), entries: rows.length }
    : { found: false, category: wanted, message: `No recorded expenses in "${wanted}". Recorded categories: ${Object.keys(getBreakdown(list)).join(", ")}.` };
}

export function getBudgetStatus(proposedAmount, list = expenses, budget = monthlyBudget) {
  const total = getTotal(list);
  const status = { budget, totalSpent: total, remaining: budget - total };
  if (proposedAmount === undefined) return status;
  const after = status.remaining - proposedAmount;
  return { ...status, proposedAmount, remainingAfterPurchase: after, withinBudget: after >= 0, exceedsBy: after < 0 ? -after : 0 };
}

export function addExpense(category, amount, list = expenses) {
  const entry = { id: Math.max(0, ...list.map((e) => e.id)) + 1, category: category.trim().toLowerCase(), amount };
  list.push(entry);
  return entry;
}
