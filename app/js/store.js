// State for HomeLedger: loads the seed on first visit, keeps every edit in
// localStorage, and computes every total from the transactions so the pages
// can never disagree with each other.
import { SEED } from "./seed.js";

const KEY = "homeledger-v1";

function cloneSeed() {
  return JSON.parse(JSON.stringify(SEED));
}

export function loadState() {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions) && Array.isArray(parsed.categories)) return parsed;
    }
  } catch (err) {
    // A broken stored copy falls back to the seed rather than a blank page.
  }
  const fresh = cloneSeed();
  saveState(fresh);
  return fresh;
}

export function saveState(state) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch (err) {
    // Private mode or a full store: the page still works for this visit.
  }
}

export function resetState() {
  const fresh = cloneSeed();
  saveState(fresh);
  return fresh;
}

export function totalIncome(state) {
  return state.transactions
    .filter((t) => t.kind === "income")
    .reduce((sum, t) => sum + t.amount, 0);
}

export function totalSpent(state) {
  return state.transactions
    .filter((t) => t.kind === "expense")
    .reduce((sum, t) => sum + t.amount, 0);
}

export function totalBudget(state) {
  return state.categories.reduce((sum, c) => sum + c.budget, 0);
}

export function categoryActual(state, categoryId) {
  return state.transactions
    .filter((t) => t.kind === "expense" && t.category === categoryId)
    .reduce((sum, t) => sum + t.amount, 0);
}

export function categoryName(state, categoryId) {
  const found = state.categories.find((c) => c.id === categoryId);
  return found ? found.name : categoryId;
}

export function categoryColor(state, categoryId) {
  const found = state.categories.find((c) => c.id === categoryId);
  return found ? found.color : "#6b7a78";
}

// The six-month trend: November's spend is computed live from the
// transactions, so an added or deleted purchase moves the chart too.
export function trendWithCurrent(state) {
  return state.trend.map((row) => {
    if (row.month === "Nov") return { month: row.month, income: totalIncome(state), spent: totalSpent(state) };
    return row;
  });
}

export function addTransaction(state, entry) {
  const id = "t" + Date.now().toString(36);
  state.transactions.push({ id, ...entry });
  state.transactions.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  saveState(state);
  return id;
}

export function updateTransaction(state, id, entry) {
  const found = state.transactions.find((t) => t.id === id);
  if (!found) return false;
  Object.assign(found, entry);
  state.transactions.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  saveState(state);
  return true;
}

export function deleteTransaction(state, id) {
  const index = state.transactions.findIndex((t) => t.id === id);
  if (index === -1) return false;
  state.transactions.splice(index, 1);
  saveState(state);
  return true;
}

export function setBudget(state, categoryId, amount) {
  const found = state.categories.find((c) => c.id === categoryId);
  if (!found || !(amount > 0)) return false;
  found.budget = Math.round(amount * 100) / 100;
  saveState(state);
  return true;
}

export function toggleBillPaid(state, billId) {
  const found = state.bills.find((b) => b.id === billId);
  if (!found) return false;
  found.paid = !found.paid;
  saveState(state);
  return true;
}

export function addBill(state, entry) {
  const id = "b" + Date.now().toString(36);
  state.bills.push({ id, paid: false, ...entry });
  state.bills.sort((a, b) => a.dueDay - b.dueDay);
  saveState(state);
  return id;
}

export function addGoalFunds(state, goalId, amount) {
  const found = state.goals.find((g) => g.id === goalId);
  if (!found || !(amount > 0)) return false;
  found.saved = Math.round((found.saved + amount) * 100) / 100;
  saveState(state);
  return true;
}

export function addGoal(state, name, target) {
  if (!name || !(target > 0)) return null;
  const id = "g" + Date.now().toString(36);
  state.goals.push({ id, name, target: Math.round(target * 100) / 100, saved: 0, note: "A new goal — add funds as you save." });
  saveState(state);
  return id;
}
