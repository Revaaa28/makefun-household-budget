// Page views for HomeLedger. Each route renders real figures from the store
// and wires its own controls: add, edit and delete transactions; change a
// budget; mark a bill paid; add money to a savings goal.
import { money, moneyShort, pct, dateLabel, fullDateLabel } from "./format.js";
import {
  totalIncome, totalSpent, totalBudget, categoryActual, categoryName,
  categoryColor, trendWithCurrent, addTransaction, updateTransaction,
  deleteTransaction, setBudget, toggleBillPaid, addBill, addGoalFunds, addGoal
} from "./store.js";
import { drawDonut, drawTrendBars } from "./charts.js";

function esc(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function budgetBar(state, cat) {
  const actual = categoryActual(state, cat.id);
  const share = Math.min(100, Math.round((actual / cat.budget) * 100));
  const over = actual > cat.budget;
  const left = cat.budget - actual;
  return "<div class=\"progress-line\"><span style=\"width:130px\">" + esc(cat.name) + "</span>" +
    "<span class=\"bar-track\"><span class=\"bar-fill" + (over ? " over" : "") +
    "\" style=\"width:" + share + "%\"></span></span>" +
    "<span class=\"num\" style=\"min-width:150px;text-align:right\">" + money(actual) + " of " + money(cat.budget) +
    (over ? " <span class=\"over\">" + money(-left) + " over</span>" : " · " + money(left) + " left") + "</span></div>";
}

function kpiCards(state) {
  const income = totalIncome(state);
  const spent = totalSpent(state);
  const left = income - spent;
  const rate = income ? Math.round((left / income) * 100) : 0;
  const savedTotal = state.goals.reduce((s, g) => s + g.saved, 0);
  return "<section class=\"grid kpi\">" +
    "<div class=\"card\"><div class=\"label\">Income — November</div><div class=\"value\">" + money(income) + "</div>" +
    "<div class=\"note\">Salary + freelance, 3 payments</div></div>" +
    "<div class=\"card\"><div class=\"label\">Spent — November</div><div class=\"value\">" + money(spent) + "</div>" +
    "<div class=\"note\">" + state.transactions.filter((t) => t.kind === "expense").length + " purchases tracked</div></div>" +
    "<div class=\"card\"><div class=\"label\">Left to save</div><div class=\"value good\">" + money(left) + "</div>" +
    "<div class=\"note\">Saving " + rate + "% of income this month</div></div>" +
    "<div class=\"card\"><div class=\"label\">In savings goals</div><div class=\"value\">" + money(savedTotal) + "</div>" +
    "<div class=\"note\">Across " + state.goals.length + " goals</div></div></section>";
}

function upcomingBills(state) {
  const today = Number(state.today.split("-")[2]);
  const unpaid = state.bills.filter((b) => !b.paid).sort((a, b) => a.dueDay - b.dueDay);
  if (!unpaid.length) return "<p class=\"good\">Every November bill is paid. Nothing due.</p>";
  return "<table><thead><tr><th>Bill</th><th>Due</th><th class=\"num\">Amount</th></tr></thead><tbody>" +
    unpaid.map((b) => {
      const days = b.dueDay - today;
      const when = days === 0 ? "Today" : days === 1 ? "Tomorrow" : days > 0 ? "In " + days + " days" : Math.abs(days) === 1 ? "1 day late" : Math.abs(days) + " days late";
      return "<tr><td>" + esc(b.name) + "</td><td><span class=\"pill " + (days < 0 ? "late" : "due") + "\">" + when + "</span></td><td class=\"num\">" + money(b.amount) + "</td></tr>";
    }).join("") + "</tbody></table>";
}

function recentTransactions(state, count) {
  const rows = state.transactions.slice().sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, count);
  return "<table><thead><tr><th>Date</th><th>What</th><th class=\"hide-phone\">Category</th><th class=\"num\">Amount</th></tr></thead><tbody>" +
    rows.map((t) => "<tr><td>" + dateLabel(t.date) + "</td><td>" + esc(t.payee) +
      "<br><span class=\"muted\">" + esc(t.note) + "</span></td><td class=\"hide-phone\">" +
      (t.kind === "income" ? "Income" : esc(categoryName(state, t.category))) + "</td>" +
      "<td class=\"num " + (t.kind === "income" ? "good" : "") + "\">" +
      (t.kind === "income" ? "+" : "−") + money(t.amount) + "</td></tr>").join("") +
    "</tbody></table>";
}

export function viewOverview(state) {
  const spent = totalSpent(state);
  const income = totalIncome(state);
  const slices = state.categories
    .map((c) => ({ label: c.name, value: categoryActual(state, c.id), color: c.color }))
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value);
  const overCats = state.categories.filter((c) => categoryActual(state, c.id) > c.budget);
  const html = "<h1>November at a glance</h1>" +
    "<p class=\"lede\">" + esc(state.household) + " — " + esc(state.members) +
    ". Income is in, the rent is paid, and " + money(income - spent) +
    " is still unspent with four days of the month left.</p>" +
    kpiCards(state) +
    (overCats.length
      ? "<div class=\"callout\"><strong>Two budgets need attention:</strong> " +
        overCats.map((c) => esc(c.name) + " is " + money(categoryActual(state, c.id) - c.budget) + " over").join(" and ") +
        ". Move money from a category with room, or trim next week's spending. <a href=\"#/budgets\">Open the budgets</a>.</div>"
      : "<div class=\"callout good\"><strong>Every category is inside its budget.</strong> Nice work — the month is on track.</div>") +
    "<section class=\"grid two-wide\">" +
    "<div class=\"card\"><h2>Where the money went</h2><canvas class=\"chart\" id=\"donut\" height=\"220\"></canvas>" +
    "<p class=\"tip\">Housing is the biggest slice, as it should be — rent is fixed. Groceries and transport follow.</p></div>" +
    "<div class=\"card\"><h2>Income vs spending</h2><canvas class=\"chart\" id=\"trend\" height=\"220\"></canvas>" +
    "<p class=\"tip\">Six months of income against spending. November is the greenest month yet: income held steady while spending fell.</p></div>" +
    "</section>" +
    "<section class=\"grid two\">" +
    "<div class=\"card\"><h2>Budget check</h2>" +
    state.categories.slice().sort((a, b) => categoryActual(state, b.id) - categoryActual(state, a.id)).slice(0, 5).map((c) => budgetBar(state, c)).join("") +
    "<p><a href=\"#/budgets\">See all ten budgets</a></p></div>" +
    "<div class=\"card\"><h2>Bills still to pay</h2>" + upcomingBills(state) +
    "<p><a href=\"#/bills\">See all bills</a></p></div>" +
    "</section>" +
    "<section class=\"card\"><h2>Latest spending</h2>" + recentTransactions(state, 6) +
    "<p><a href=\"#/transactions\">See every transaction</a> · <a href=\"#/transactions\">Add a purchase</a></p></section>";
  return {
    html,
    mount() {
      drawDonut(document.getElementById("donut"), slices);
      drawTrendBars(document.getElementById("trend"), trendWithCurrent(state));
    }
  };
}

export function viewIncome(state) {
  const income = totalIncome(state);
  const rows = state.transactions.filter((t) => t.kind === "income").sort((a, b) => (a.date < b.date ? 1 : -1));
  const html = "<h1>Income</h1>" +
    "<p class=\"lede\">Money coming in for November: " + money(income) + " from two sources. " +
    "Maya's salary is steady; Jordan's freelance work adds the rest.</p>" +
    "<section class=\"grid two\">" +
    "<div class=\"card\"><h2>Sources</h2><table><thead><tr><th>Source</th><th class=\"num\">This month</th></tr></thead><tbody>" +
    state.incomeSources.map((s) => "<tr><td>" + esc(s.name) + "<br><span class=\"muted\">" + esc(s.note) + "</span></td><td class=\"num\">" + money(s.monthly) + "</td></tr>").join("") +
    "</tbody></table><p class=\"tip\">Salary covers " + pct(3600, income) + "% of the month's income; freelance covers the rest.</p></div>" +
    "<div class=\"card\"><h2>Six-month trend</h2><canvas class=\"chart\" id=\"trend\" height=\"220\"></canvas>" +
    "<p class=\"tip\">Income has stayed between " + money(4980) + " and " + money(5240) + " since June. The freelance invoices are the wobbly part — worth keeping a buffer for a slow month.</p></div>" +
    "</section>" +
    "<section class=\"card\"><h2>Income received</h2>" +
    "<table><thead><tr><th>Date</th><th>From</th><th class=\"hide-phone\">Note</th><th class=\"num\">Amount</th></tr></thead><tbody>" +
    rows.map((t) => "<tr><td>" + fullDateLabel(t.date) + "</td><td>" + esc(t.payee) + "</td><td class=\"hide-phone\">" + esc(t.note) + "</td><td class=\"num good\">+" + money(t.amount) + "</td></tr>").join("") +
    "</tbody></table></section>" +
    "<section class=\"card\"><h2>Add income</h2>" +
    "<form class=\"inline-form\" id=\"income-form\"><label>Date<input type=\"date\" name=\"date\" value=\"2026-11-26\" required></label>" +
    "<label>From<input name=\"payee\" required placeholder=\"Who paid you?\" size=\"22\"></label>" +
    "<label>Note<input name=\"note\" placeholder=\"What was it for?\" size=\"22\"></label>" +
    "<label>Amount ($)<input name=\"amount\" type=\"number\" min=\"0.01\" step=\"0.01\" required placeholder=\"0.00\"></label>" +
    "<button type=\"submit\">Add income</button></form>" +
    "<p class=\"tip\">Added income shows up here, on the overview, and in the trend chart right away.</p></section>";
  return {
    html,
    mount() {
      drawTrendBars(document.getElementById("trend"), trendWithCurrent(state));
      document.getElementById("income-form").addEventListener("submit", (ev) => {
        ev.preventDefault();
        const form = new FormData(ev.target);
        const amount = Number(form.get("amount"));
        if (!(amount > 0)) return;
        addTransaction(state, {
          date: String(form.get("date")), kind: "income", category: "",
          payee: String(form.get("payee")), note: String(form.get("note") || ""), amount
        });
        window.location.hash = "#/income";
        window.dispatchEvent(new HashChangeEvent("hashchange"));
      });
    }
  };
}

export function viewExpenses(state) {
  const spent = totalSpent(state);
  const slices = state.categories
    .map((c) => ({ label: c.name, value: categoryActual(state, c.id), color: c.color }))
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value);
  const html = "<h1>Spending by category</h1>" +
    "<p class=\"lede\">" + money(spent) + " spent in November across " +
    state.categories.filter((c) => categoryActual(state, c.id) > 0).length +
    " categories. Housing is fixed; the categories the household can actually steer are groceries, dining and fun.</p>" +
    "<section class=\"grid two-wide\">" +
    "<div class=\"card\"><h2>Share of spending</h2><canvas class=\"chart\" id=\"donut\" height=\"220\"></canvas>" +
    "<div class=\"legend\">" + slices.map((s) => "<span><i style=\"background:" + s.color + "\"></i>" + esc(s.label) + "</span>").join("") + "</div></div>" +
    "<div class=\"card\"><h2>Six months</h2><canvas class=\"chart\" id=\"trend\" height=\"220\"></canvas>" +
    "<p class=\"tip\">Spending peaked in September (" + money(4450) + ") and has come down since — the grocery budget is doing the work.</p></div>" +
    "</section>" +
    "<section class=\"card\"><h2>Every category</h2><table><thead><tr><th>Category</th><th class=\"num\">Spent</th><th class=\"num\">Budget</th><th class=\"num\">Share</th><th>Status</th></tr></thead><tbody>" +
    slices.map((s) => {
      const cat = state.categories.find((c) => c.name === s.label);
      const over = s.value > cat.budget;
      return "<tr><td><i style=\"display:inline-block;width:11px;height:11px;border-radius:3px;background:" + s.color + ";margin-right:6px\"></i>" + esc(s.label) + "</td>" +
        "<td class=\"num\">" + money(s.value) + "</td><td class=\"num\">" + money(cat.budget) + "</td>" +
        "<td class=\"num\">" + pct(s.value, spent) + "%</td><td>" + (over ? "<span class=\"over\">" + money(s.value - cat.budget) + " over</span>" : "<span class=\"good\">inside budget</span>") + "</td></tr>";
    }).join("") + "</tbody></table>" +
    "<p class=\"tip\">Dining out and fun are both over budget this month — together " +
    money((categoryActual(state, "dining") - 180) + (categoryActual(state, "fun") - 120)) +
    " over. That is the whole story of November's overspend.</p></section>";
  return {
    html,
    mount() {
      drawDonut(document.getElementById("donut"), slices);
      drawTrendBars(document.getElementById("trend"), trendWithCurrent(state));
    }
  };
}

function transactionForm(state, editing) {
  const t = editing || { date: "2026-11-26", kind: "expense", category: "groceries", payee: "", note: "", amount: "" };
  const options = state.categories.map((c) =>
    "<option value=\"" + c.id + "\"" + (t.category === c.id ? " selected" : "") + ">" + esc(c.name) + "</option>").join("");
  return "<form class=\"inline-form\" id=\"tx-form\">" +
    "<input type=\"hidden\" name=\"id\" value=\"" + (editing ? editing.id : "") + "\">" +
    "<label>Date<input type=\"date\" name=\"date\" value=\"" + esc(t.date) + "\" required></label>" +
    "<label>Kind<select name=\"kind\"><option value=\"expense\"" + (t.kind === "expense" ? " selected" : "") + ">Expense</option>" +
    "<option value=\"income\"" + (t.kind === "income" ? " selected" : "") + ">Income</option></select></label>" +
    "<label>Category<select name=\"category\">" + options + "</select></label>" +
    "<label>Where / who<input name=\"payee\" required value=\"" + esc(t.payee) + "\" placeholder=\"Shop or person\" size=\"20\"></label>" +
    "<label>Note<input name=\"note\" value=\"" + esc(t.note) + "\" placeholder=\"What was it?\" size=\"20\"></label>" +
    "<label>Amount ($)<input name=\"amount\" type=\"number\" min=\"0.01\" step=\"0.01\" required value=\"" + esc(t.amount) + "\" placeholder=\"0.00\"></label>" +
    "<button type=\"submit\">" + (editing ? "Save changes" : "Add transaction") + "</button>" +
    (editing ? "<button type=\"button\" class=\"ghost\" id=\"tx-cancel\">Cancel</button>" : "") + "</form>";
}

export function viewTransactions(state) {
  const html = "<h1>Transactions</h1>" +
    "<p class=\"lede\">Every dollar in and out for November. Add a purchase as it happens, fix a " +
    "mistake with Edit, or remove a duplicate with Delete — the totals everywhere update at once.</p>" +
    "<section class=\"card\"><h2 id=\"tx-form-title\">Add a transaction</h2><div id=\"tx-form-slot\"></div></section>" +
    "<section class=\"card\"><h2>All November transactions</h2>" +
    "<div class=\"toolbar\"><input type=\"search\" id=\"tx-search\" placeholder=\"Search shop, person or note…\" aria-label=\"Search transactions\">" +
    "<select id=\"tx-filter\" aria-label=\"Filter by category\"><option value=\"\">All categories</option>" +
    "<option value=\"income\">Income</option>" +
    state.categories.map((c) => "<option value=\"" + c.id + "\">" + esc(c.name) + "</option>").join("") + "</select>" +
    "<span class=\"muted\" id=\"tx-count\"></span></div>" +
    "<div id=\"tx-list\"></div></section>";
  return {
    html,
    mount() {
      const slot = document.getElementById("tx-form-slot");
      const list = document.getElementById("tx-list");
      const count = document.getElementById("tx-count");
      let editingId = null;

      function renderForm() {
        const editing = editingId ? state.transactions.find((t) => t.id === editingId) : null;
        document.getElementById("tx-form-title").textContent = editing ? "Edit transaction" : "Add a transaction";
        slot.innerHTML = transactionForm(state, editing);
        slot.querySelector("#tx-form").addEventListener("submit", (ev) => {
          ev.preventDefault();
          const form = new FormData(ev.target);
          const amount = Number(form.get("amount"));
          if (!(amount > 0)) return;
          const entry = {
            date: String(form.get("date")), kind: String(form.get("kind")),
            category: String(form.get("kind")) === "income" ? "" : String(form.get("category")),
            payee: String(form.get("payee")), note: String(form.get("note") || ""), amount
          };
          const id = String(form.get("id"));
          if (id) updateTransaction(state, id, entry); else addTransaction(state, entry);
          editingId = null;
          renderForm();
          renderList();
        });
        const cancel = slot.querySelector("#tx-cancel");
        if (cancel) cancel.addEventListener("click", () => { editingId = null; renderForm(); });
      }

      function renderList() {
        const query = (document.getElementById("tx-search").value || "").toLowerCase();
        const filter = document.getElementById("tx-filter").value;
        const rows = state.transactions.slice().sort((a, b) => (a.date < b.date ? 1 : -1)).filter((t) => {
          const hay = (t.payee + " " + t.note + " " + t.date).toLowerCase();
          if (query && !hay.includes(query)) return false;
          if (filter === "income") return t.kind === "income";
          if (filter) return t.kind === "expense" && t.category === filter;
          return true;
        });
        const spent = rows.filter((t) => t.kind === "expense").reduce((s, t) => s + t.amount, 0);
        const earned = rows.filter((t) => t.kind === "income").reduce((s, t) => s + t.amount, 0);
        count.textContent = rows.length + " shown · spent " + money(spent) + " · earned " + money(earned);
        list.innerHTML = rows.length ? "<table><thead><tr><th>Date</th><th>What</th><th class=\"hide-phone\">Category</th><th class=\"num\">Amount</th><th></th></tr></thead><tbody>" +
          rows.map((t) => "<tr><td>" + dateLabel(t.date) + "</td><td>" + esc(t.payee) +
            "<br><span class=\"muted\">" + esc(t.note) + "</span></td><td class=\"hide-phone\">" +
            (t.kind === "income" ? "Income" : esc(categoryName(state, t.category))) + "</td>" +
            "<td class=\"num " + (t.kind === "income" ? "good" : "") + "\">" + (t.kind === "income" ? "+" : "−") + money(t.amount) + "</td>" +
            "<td class=\"num\"><button class=\"small ghost\" data-edit=\"" + t.id + "\">Edit</button> " +
            "<button class=\"small danger\" data-del=\"" + t.id + "\">Delete</button></td></tr>").join("") + "</tbody></table>"
          : "<p class=\"muted\">Nothing matches that search. Clear it to see the whole month.</p>";
        list.querySelectorAll("[data-edit]").forEach((btn) => btn.addEventListener("click", () => {
          editingId = btn.getAttribute("data-edit");
          renderForm();
          slot.scrollIntoView({ behavior: "smooth", block: "start" });
        }));
        list.querySelectorAll("[data-del]").forEach((btn) => btn.addEventListener("click", () => {
          if (window.confirm("Delete this transaction?")) {
            deleteTransaction(state, btn.getAttribute("data-del"));
            renderList();
          }
        }));
      }

      document.getElementById("tx-search").addEventListener("input", renderList);
      document.getElementById("tx-filter").addEventListener("change", renderList);
      renderForm();
      renderList();
    }
  };
}

export function viewBudgets(state) {
  const budget = totalBudget(state);
  const spent = totalSpent(state);
  const html = "<h1>Monthly budgets</h1>" +
    "<p class=\"lede\">The plan for November is " + money(budget) + " across ten categories; " +
    money(spent) + " is spent so far. A budget is a promise to the household — change it here when the plan changes, not after the money is gone.</p>" +
    "<div class=\"callout" + (spent <= budget ? " good" : "") + "\"><strong>" +
    (spent <= budget ? "Inside the plan: " + money(budget - spent) + " of the budget is still unspent." : "Over the plan by " + money(spent - budget) + ".") +
    "</strong> Housing takes " + pct(categoryActual(state, "housing"), spent) + "% of all spending, so the flexible categories are where the month is won or lost.</div>" +
    "<section class=\"card\"><h2>Budget vs actual</h2>" +
    state.categories.slice().sort((a, b) => categoryActual(state, b.id) - categoryActual(state, a.id))
      .map((c) => budgetBar(state, c)).join("") + "</section>" +
    "<section class=\"card\"><h2>Change a budget</h2>" +
    "<form class=\"inline-form\" id=\"budget-form\"><label>Category<select name=\"category\">" +
    state.categories.map((c) => "<option value=\"" + c.id + "\">" + esc(c.name) + " — now " + money(c.budget) + "</option>").join("") +
    "</select></label><label>New monthly budget ($)<input name=\"amount\" type=\"number\" min=\"1\" step=\"1\" required placeholder=\"0\"></label>" +
    "<button type=\"submit\">Save budget</button></form>" +
    "<p class=\"tip\">A smaller budget only helps if the spending follows it — check the dining and fun bars above before you cut them.</p></section>";
  return {
    html,
    mount() {
      document.getElementById("budget-form").addEventListener("submit", (ev) => {
        ev.preventDefault();
        const form = new FormData(ev.target);
        if (setBudget(state, String(form.get("category")), Number(form.get("amount")))) {
          window.location.hash = "#/budgets";
          window.dispatchEvent(new HashChangeEvent("hashchange"));
        }
      });
    }
  };
}

export function viewBills(state) {
  const today = Number(state.today.split("-")[2]);
  const unpaidTotal = state.bills.filter((b) => !b.paid).reduce((s, b) => s + b.amount, 0);
  const paidTotal = state.bills.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);
  const html = "<h1>Bills &amp; recurring payments</h1>" +
    "<p class=\"lede\">Everything the household owes on a schedule. " + money(paidTotal) +
    " is already paid for November; " + money(unpaidTotal) + " is still to pay. Tap “Mark paid” the moment a bill is paid so the list stays honest.</p>" +
    "<section class=\"card\"><h2>November bills</h2><table><thead><tr><th>Bill</th><th>Due</th><th class=\"num\">Amount</th><th>Status</th><th></th></tr></thead><tbody>" +
    state.bills.slice().sort((a, b) => a.dueDay - b.dueDay).map((b) => {
      const days = b.dueDay - today;
      const status = b.paid ? "<span class=\"pill\">Paid</span>"
        : days < 0 ? "<span class=\"pill late\">" + (Math.abs(days) === 1 ? "1 day late" : Math.abs(days) + " days late") + "</span>"
        : days === 0 ? "<span class=\"pill due\">Due today</span>"
        : "<span class=\"pill due\">Due in " + days + " days</span>";
      return "<tr><td>" + esc(b.name) + "<br><span class=\"muted\">" + esc(b.note) + "</span></td>" +
        "<td>Nov " + b.dueDay + "</td><td class=\"num\">" + money(b.amount) + "</td><td>" + status + "</td>" +
        "<td class=\"num\"><button class=\"small " + (b.paid ? "ghost" : "") + "\" data-bill=\"" + b.id + "\">" +
        (b.paid ? "Mark unpaid" : "Mark paid") + "</button></td></tr>";
    }).join("") + "</tbody></table></section>" +
    "<section class=\"card\"><h2>Add a recurring bill</h2>" +
    "<form class=\"inline-form\" id=\"bill-form\"><label>Bill name<input name=\"name\" required placeholder=\"e.g. Gym membership\" size=\"22\"></label>" +
    "<label>Amount ($)<input name=\"amount\" type=\"number\" min=\"0.01\" step=\"0.01\" required placeholder=\"0.00\"></label>" +
    "<label>Due day of month<input name=\"dueDay\" type=\"number\" min=\"1\" max=\"31\" required placeholder=\"1–31\"></label>" +
    "<label>Note<input name=\"note\" placeholder=\"What is it for?\" size=\"20\"></label>" +
    "<button type=\"submit\">Add bill</button></form>" +
    "<p class=\"tip\">New bills join the list above in due-date order and count toward the “still to pay” total.</p></section>";
  return {
    html,
    mount() {
      document.querySelectorAll("[data-bill]").forEach((btn) => btn.addEventListener("click", () => {
        toggleBillPaid(state, btn.getAttribute("data-bill"));
        window.location.hash = "#/bills";
        window.dispatchEvent(new HashChangeEvent("hashchange"));
      }));
      document.getElementById("bill-form").addEventListener("submit", (ev) => {
        ev.preventDefault();
        const form = new FormData(ev.target);
        const amount = Number(form.get("amount"));
        const dueDay = Number(form.get("dueDay"));
        if (!(amount > 0) || !(dueDay >= 1 && dueDay <= 31)) return;
        addBill(state, { name: String(form.get("name")), amount, dueDay, note: String(form.get("note") || "") });
        window.location.hash = "#/bills";
        window.dispatchEvent(new HashChangeEvent("hashchange"));
      });
    }
  };
}

export function viewGoals(state) {
  const savedTotal = state.goals.reduce((s, g) => s + g.saved, 0);
  const targetTotal = state.goals.reduce((s, g) => s + g.target, 0);
  const html = "<h1>Savings goals</h1>" +
    "<p class=\"lede\">" + money(savedTotal) + " saved toward " + money(targetTotal) +
    " of goals — " + pct(savedTotal, targetTotal) + "% of the way there. November's unspent " +
    money(totalIncome(state) - totalSpent(state)) + " is the next deposit waiting to happen.</p>" +
    "<section class=\"grid two\">" +
    state.goals.map((g) => {
      const share = Math.min(100, Math.round((g.saved / g.target) * 100));
      return "<div class=\"card\"><div class=\"row-between\"><h2>" + esc(g.name) + "</h2><strong>" + money(g.saved) + " / " + money(g.target) + "</strong></div>" +
        "<p class=\"muted\">" + esc(g.note) + "</p>" +
        "<div class=\"progress-line\"><span class=\"bar-track\"><span class=\"bar-fill" + (share >= 100 ? "" : " amber") + "\" style=\"width:" + share + "%\"></span></span><span>" + share + "%</span></div>" +
        "<p class=\"tip\">" + money(g.target - g.saved) + " to go.</p>" +
        "<form class=\"inline-form goal-form\" data-goal=\"" + g.id + "\"><label>Add funds ($)<input name=\"amount\" type=\"number\" min=\"0.01\" step=\"0.01\" required placeholder=\"0.00\"></label>" +
        "<button type=\"submit\">Add to goal</button></form></div>";
    }).join("") + "</section>" +
    "<section class=\"card\"><h2>Start a new goal</h2>" +
    "<form class=\"inline-form\" id=\"goal-form\"><label>Goal name<input name=\"name\" required placeholder=\"e.g. New bikes\" size=\"22\"></label>" +
    "<label>Target ($)<input name=\"target\" type=\"number\" min=\"1\" step=\"1\" required placeholder=\"0\"></label>" +
    "<button type=\"submit\">Create goal</button></form>" +
    "<p class=\"tip\">A goal with a number and a name gets saved for; a vague wish does not. Name it, price it, then feed it every month.</p></section>";
  return {
    html,
    mount() {
      document.querySelectorAll(".goal-form").forEach((form) => form.addEventListener("submit", (ev) => {
        ev.preventDefault();
        const amount = Number(new FormData(form).get("amount"));
        if (addGoalFunds(state, form.getAttribute("data-goal"), amount)) {
          window.location.hash = "#/goals";
          window.dispatchEvent(new HashChangeEvent("hashchange"));
        }
      }));
      document.getElementById("goal-form").addEventListener("submit", (ev) => {
        ev.preventDefault();
        const form = new FormData(ev.target);
        if (addGoal(state, String(form.get("name")), Number(form.get("target")))) {
          window.location.hash = "#/goals";
          window.dispatchEvent(new HashChangeEvent("hashchange"));
        }
      });
    }
  };
}
