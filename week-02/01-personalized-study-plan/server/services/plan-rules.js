// Deterministic rules for AI plans. Enforced in JavaScript, never by the prompt.
export const MAX_PLAN_DAYS = 30;
export const MAX_PLAN_CHARS = 50000; // same limit as StudyPlan.generatedPlan

export const isObjectId = (id) => typeof id === "string" && /^[a-f0-9]{24}$/i.test(id);

// Inclusive UTC calendar days: a deadline of today is 1 day, four days after today is 5.
export function countPlanDays(deadline, now = new Date()) {
  const day = (d) => Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  return Math.round((day(new Date(deadline)) - day(now)) / 86400000) + 1;
}

export function dayRangeError(days) {
  if (days <= 0) return "Study goal deadline has already passed";
  if (days > MAX_PLAN_DAYS) return `AI plans currently support up to ${MAX_PLAN_DAYS} days`;
  return null;
}
