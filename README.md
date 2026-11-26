# HomeLedger — The Alvarez Household Budget

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/Revaaa28/makefun-household-budget/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/Revaaa28/makefun-household-budget/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

Entry for the [make.fun](https://make.fun/bounty/best-household-budget-site-20261126-1457) bounty **Make the best household budget site** — a working household budget site that runs offline in a browser, on desktop and on a phone.

## The site

HomeLedger follows one household — Maya, Jordan and Leo — through November 2026: $5,240 of income, $3,410.68 spent, $1,829.32 left to save. Every figure is computed from the household's own transactions, so the dashboard, the charts and the tables can never disagree.

- **Overview** — income / spent / left-to-save cards, a donut of spending by category, a six-month income-vs-spending bar chart, budget check, bills still to pay, latest spending.
- **Income** — sources, the six-month trend, every payment received, and an add-income form.
- **Spending** — donut + trend charts and a full category table with budget status.
- **Transactions** — all 36 November transactions with search and category filter, plus working add, edit and delete.
- **Budgets** — budget vs actual bars for all ten categories, with over-budget warnings and a change-a-budget form.
- **Bills** — eight recurring bills with due dates, mark-paid toggles, and an add-a-bill form.
- **Savings goals** — four goals with progress bars, add-funds forms, and a create-a-goal form.

Edits persist in `localStorage` (no cookies, no service worker) and a footer button restores the original November figures.

## How it is built

Static files under `app/`, no build step, zero network requests — serve `app/` with any static server and open `index.html`. Vanilla JavaScript and CSS only; the charts are hand-drawn on canvas in `app/js/charts.js`. Source is split into files with one clear job each:

| File | Job |
|---|---|
| `app/index.html` | Page shell, navigation, footer |
| `app/style.css` | The whole theme and phone layout |
| `app/js/format.js` | Money and date formatting |
| `app/js/seed.js` | The household's November data |
| `app/js/store.js` | State, localStorage, every total and edit |
| `app/js/charts.js` | Donut and bar charts on canvas |
| `app/js/views.js` | One render function per page |
| `app/js/router.js` | Hash routing between the pages |
| `app/js/app.js` | Boot and the reset button |

## Run it

```sh
cd app && python3 -m http.server 8080
# open http://localhost:8080
```

## Hand in

`main.ts` (Node 22, stdlib only) copies `app/` and `screenshots/` to `/output` and writes `/output/dossier.json` with `buildDossier` from `vendor/makefun-frontend.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
