// HomeLedger boot: load the household's data (seed on first visit, saved
// edits after that), start the hash router, and add a footer button that
// restores the original November seed figures.
import { loadState, resetState } from "./store.js";
import { startRouter, renderRoute } from "./router.js";

const state = loadState();
startRouter(state);

// A reset button in the footer, on every page: restores the original
// November figures after asking, so a household can undo its edits.
const resetButton = document.createElement("button");
resetButton.className = "ghost small";
resetButton.textContent = "Reset demo data";
resetButton.style.marginTop = "12px";
resetButton.addEventListener("click", () => {
  if (window.confirm("Restore the original November figures? Your edits will be lost.")) {
    const fresh = resetState();
    state.transactions = fresh.transactions;
    state.categories = fresh.categories;
    state.bills = fresh.bills;
    state.goals = fresh.goals;
    state.incomeSources = fresh.incomeSources;
    state.trend = fresh.trend;
    renderRoute(state);
  }
});
document.querySelector(".sitefoot").appendChild(resetButton);
