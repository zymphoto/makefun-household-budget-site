// NestEgg demo data — the Alvarez household, November 2026.
// All figures are realistic demo figures for a two-adult household.
// Stored in localStorage under NESTEGG_KEY; the site works fully offline.
(function () {
  "use strict";

  var KEY = "nestegg-v1";

  var CATEGORIES = [
    { id: "housing", name: "Housing", color: "#1d4d3b", group: "needs" },
    { id: "groceries", name: "Groceries", color: "#2e7d5b", group: "needs" },
    { id: "utilities", name: "Utilities", color: "#5b8a72", group: "needs" },
    { id: "transport", name: "Transport", color: "#8a6d2b", group: "needs" },
    { id: "health", name: "Health", color: "#4a7d96", group: "needs" },
    { id: "dining", name: "Dining out", color: "#e8a33d", group: "wants" },
    { id: "entertainment", name: "Entertainment", color: "#c96f4a", group: "wants" },
    { id: "clothing", name: "Clothing", color: "#7a6aa8", group: "wants" },
    { id: "subscriptions", name: "Subscriptions", color: "#9a8a6d", group: "wants" },
    { id: "savings", name: "Savings", color: "#1d4d3b", group: "savings" },
    { id: "other", name: "Other", color: "#8b8b83", group: "wants" }
  ];

  var MONTHS = ["2026-10", "2026-11", "2026-12"];

  function seed() {
    return {
      household: "The Alvarez household",
      months: {
        "2026-10": {
          income: 5850,
          tx: [
            { id: "o1", date: "2026-10-01", desc: "Rent — 2-bed apartment", cat: "housing", type: "expense", amount: 1850 },
            { id: "o2", date: "2026-10-01", desc: "Paycheck — Maya", cat: "other", type: "income", amount: 3400 },
            { id: "o3", date: "2026-10-03", desc: "Weekly shop — FreshMart", cat: "groceries", type: "expense", amount: 142.60 },
            { id: "o4", date: "2026-10-05", desc: "Electric + gas", cat: "utilities", type: "expense", amount: 168.40 },
            { id: "o5", date: "2026-10-07", desc: "Metro passes x2", cat: "transport", type: "expense", amount: 196 },
            { id: "o6", date: "2026-10-10", desc: "Weekly shop — FreshMart", cat: "groceries", type: "expense", amount: 158.20 },
            { id: "o7", date: "2026-10-12", desc: "Dinner — Trattoria Luna", cat: "dining", type: "expense", amount: 86.50 },
            { id: "o8", date: "2026-10-15", desc: "Paycheck — Daniel", cat: "other", type: "income", amount: 2450 },
            { id: "o9", date: "2026-10-16", desc: "Cinema night", cat: "entertainment", type: "expense", amount: 34 },
            { id: "o10", date: "2026-10-18", desc: "Pharmacy", cat: "health", type: "expense", amount: 42.75 },
            { id: "o11", date: "2026-10-20", desc: "Transfer to emergency fund", cat: "savings", type: "expense", amount: 900 },
            { id: "o12", date: "2026-10-24", desc: "Weekly shop — FreshMart", cat: "groceries", type: "expense", amount: 131.90 },
            { id: "o13", date: "2026-10-27", desc: "Streaming + music", cat: "subscriptions", type: "expense", amount: 32.98 },
            { id: "o14", date: "2026-10-31", desc: "Internet + phone", cat: "utilities", type: "expense", amount: 118 }
          ]
        },
        "2026-11": {
          income: 5850,
          tx: [
            { id: "n1", date: "2026-11-01", desc: "Rent — 2-bed apartment", cat: "housing", type: "expense", amount: 1850 },
            { id: "n2", date: "2026-11-01", desc: "Paycheck — Maya", cat: "other", type: "income", amount: 3400 },
            { id: "n3", date: "2026-11-02", desc: "Weekly shop — FreshMart", cat: "groceries", type: "expense", amount: 146.35 },
            { id: "n4", date: "2026-11-03", desc: "Electric + gas", cat: "utilities", type: "expense", amount: 174.20 },
            { id: "n5", date: "2026-11-05", desc: "Metro passes x2", cat: "transport", type: "expense", amount: 196 },
            { id: "n6", date: "2026-11-06", desc: "Dinner — Trattoria Luna", cat: "dining", type: "expense", amount: 92.40 },
            { id: "n7", date: "2026-11-08", desc: "Winter coats x2", cat: "clothing", type: "expense", amount: 214 },
            { id: "n8", date: "2026-11-09", desc: "Weekly shop — FreshMart", cat: "groceries", type: "expense", amount: 151.80 },
            { id: "n9", date: "2026-11-12", desc: "Dentist check-up", cat: "health", type: "expense", amount: 68 },
            { id: "n10", date: "2026-11-15", desc: "Paycheck — Daniel", cat: "other", type: "income", amount: 2450 },
            { id: "n11", date: "2026-11-16", desc: "Weekly shop — FreshMart", cat: "groceries", type: "expense", amount: 138.55 },
            { id: "n12", date: "2026-11-17", desc: "Concert tickets", cat: "entertainment", type: "expense", amount: 120 },
            { id: "n13", date: "2026-11-20", desc: "Transfer to emergency fund", cat: "savings", type: "expense", amount: 900 },
            { id: "n14", date: "2026-11-21", desc: "Thanksgiving groceries", cat: "groceries", type: "expense", amount: 96.40 },
            { id: "n15", date: "2026-11-23", desc: "Weekly shop — FreshMart", cat: "groceries", type: "expense", amount: 144.10 },
            { id: "n16", date: "2026-11-25", desc: "Streaming + music", cat: "subscriptions", type: "expense", amount: 32.98 },
            { id: "n17", date: "2026-11-27", desc: "Internet + phone", cat: "utilities", type: "expense", amount: 118 },
            { id: "n18", date: "2026-11-28", desc: "Transfer to holiday fund", cat: "savings", type: "expense", amount: 250 }
          ]
        },
        "2026-12": {
          income: 5850,
          tx: [
            { id: "d1", date: "2026-12-01", desc: "Rent — 2-bed apartment", cat: "housing", type: "expense", amount: 1850 },
            { id: "d2", date: "2026-12-01", desc: "Paycheck — Maya", cat: "other", type: "income", amount: 3400 }
          ]
        }
      },
      goals: [
        { id: "g1", name: "Emergency fund", target: 12000, saved: 8400, monthly: 900, note: "6 months of essentials" },
        { id: "g2", name: "Summer holiday — Lisbon", target: 3200, saved: 1450, monthly: 250, note: "Flights + a week by the sea" },
        { id: "g3", name: "New sofa", target: 1400, saved: 620, monthly: 120, note: "The old one has earned its rest" }
      ]
    };
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.months && parsed.goals) return parsed;
      }
    } catch (e) { /* fall through to seed */ }
    var fresh = seed();
    save(fresh);
    return fresh;
  }

  function save(state) {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage full/blocked: keep in memory */ }
  }

  function reset() {
    var fresh = seed();
    save(fresh);
    return fresh;
  }

  function catById(id) {
    for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i].id === id) return CATEGORIES[i];
    return CATEGORIES[CATEGORIES.length - 1];
  }

  function monthLabel(ym) {
    var parts = ym.split("-");
    var names = ["January","February","March","April","May","June","July","August","September","October","November","December"];
    return names[Number(parts[1]) - 1] + " " + parts[0];
  }

  function money(n) {
    return "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function money0(n) {
    return "$" + Math.round(Number(n)).toLocaleString("en-US");
  }

  // Totals for one month: income is the month's take-home pay; spending is
  // expenses excluding the Savings category (transfers to savings, not spending).
  function totals(month) {
    var spent = 0, saved = 0, byCat = {}, byGroup = { needs: 0, wants: 0, savings: 0 };
    month.tx.forEach(function (t) {
      if (t.type !== "expense") return;
      var cat = catById(t.cat);
      byCat[t.cat] = (byCat[t.cat] || 0) + t.amount;
      byGroup[cat.group] = (byGroup[cat.group] || 0) + t.amount;
      if (cat.group === "savings") saved += t.amount; else spent += t.amount;
    });
    return {
      income: month.income,
      spent: spent,
      saved: saved,
      left: month.income - spent - saved,
      byCat: byCat,
      byGroup: byGroup
    };
  }

  window.NestEgg = {
    KEY: KEY, CATEGORIES: CATEGORIES, MONTHS: MONTHS,
    load: load, save: save, reset: reset,
    catById: catById, monthLabel: monthLabel,
    money: money, money0: money0, totals: totals
  };
})();
