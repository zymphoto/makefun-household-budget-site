# makefun-household-budget-site

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/zymphoto/makefun-household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/zymphoto/makefun-household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

NestEgg is a household budget site: a 50/30/20 planner, income and expense tracking, category breakdowns and savings goals — all working, all offline. Built for make.fun's "Make the best household budget site" bounty.

## What it does

- **Dashboard** — take-home pay, spent, saved and left to spend for the month, a spending-by-category donut, the 50/30/20 plan against reality, and recent transactions.
- **50/30/20 Planner** — monthly take-home pay with live targets for needs, wants and savings, plus a "what if…" slider to try a different split.
- **Transactions** — add, edit and delete income and expenses, filter by type, category or search; everything saves in the browser (localStorage) and updates every view at once.
- **Savings goals** — goal cards with progress, add-to-goal contributions, new goals, and a calculator for how much a month a goal needs.

The demo data is the Alvarez household's November 2026 budget (take-home $5,850). Change any figure and it is yours — a "Reset demo data" button in the footer restores the demo.

## Run it

```sh
node main.ts            # writes the hand-in to /output (or $MAKEFUN_OUTPUT_DIR)
```

To look at the site in a browser, serve `app/` with any static server, e.g. `python3 -m http.server -d app 8080`, then open http://localhost:8080.

## Entry

- Competition: [Make the best household budget site](https://make.fun/bounty/best-household-budget-site-20261126-1457)
- `main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored `vendor/makefun-frontend.ts` (the kit's copy, unchanged).
- `screenshots/` holds 4 real renders of the site (dashboard, planner, transactions, phone dashboard).
- License: MIT.

---

<sub>Entered on [make.fun](https://make.fun/?ref=7ywqr6a5&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
