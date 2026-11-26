// Hash router for HomeLedger. Every page is a link, and every link is a
// route: #/ overview, #/income, #/expenses, #/transactions, #/budgets,
// #/bills, #/goals. Unknown hashes fall back to the overview.
import {
  viewOverview, viewIncome, viewExpenses, viewTransactions,
  viewBudgets, viewBills, viewGoals
} from "./views.js";

const ROUTES = {
  "": viewOverview,
  "income": viewIncome,
  "expenses": viewExpenses,
  "transactions": viewTransactions,
  "budgets": viewBudgets,
  "bills": viewBills,
  "goals": viewGoals
};

export function currentRoute() {
  const hash = window.location.hash || "#/";
  const route = hash.replace(/^#\/?/, "").split("/")[0];
  return ROUTES[route] ? route : "";
}

export function renderRoute(state) {
  const route = currentRoute();
  const view = ROUTES[route](state);
  document.getElementById("view").innerHTML = view.html;
  document.querySelectorAll(".mainnav a").forEach((link) => {
    link.classList.toggle("active", link.getAttribute("data-route") === route);
  });
  window.scrollTo(0, 0);
  if (view.mount) view.mount();
}

export function startRouter(state) {
  window.addEventListener("hashchange", () => renderRoute(state));
  renderRoute(state);
}
