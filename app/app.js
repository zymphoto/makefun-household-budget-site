// NestEgg — hash-routed household budget app. Plain ES5-style JS, no libraries.
// Views: #/ (dashboard), #/planner, #/transactions, #/goals.
(function () {
  "use strict";
  var NE = window.NestEgg;
  var state = NE.load();
  var currentMonth = "2026-11";
  var app = document.getElementById("app");
  var monthSelect = document.getElementById("monthSelect");

  var TARGETS = { needs: 0.50, wants: 0.30, savings: 0.20 };
  var GROUP_LABELS = { needs: "Needs", wants: "Wants", savings: "Savings" };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function uid(prefix) {
    return prefix + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
  }

  function month() { return state.months[currentMonth]; }
  function tot() { return NE.totals(month()); }

  function setMonth(ym) {
    if (state.months[ym]) { currentMonth = ym; monthSelect.value = ym; render(); }
  }

  // ---------- shared bits ----------
  function statCard(label, value, sub, tone) {
    return '<div class="stat ' + (tone || "") + '"><div class="stat-label">' + label + '</div>' +
      '<div class="stat-value">' + value + '</div><div class="stat-sub">' + sub + '</div></div>';
  }

  function donutSVG(byCat) {
    var total = 0, rows = [];
    NE.CATEGORIES.forEach(function (c) {
      var v = byCat[c.id] || 0;
      if (v > 0 && c.group !== "savings") { total += v; rows.push({ c: c, v: v }); }
    });
    if (!total) return '<p class="muted">No spending recorded this month yet.</p>';
    var r = 80, circ = 2 * Math.PI * r, off = 0, parts = [];
    rows.forEach(function (row) {
      var len = (row.v / total) * circ;
      parts.push('<circle cx="100" cy="100" r="' + r + '" fill="none" stroke="' + row.c.color +
        '" stroke-width="34" stroke-dasharray="' + len.toFixed(1) + ' ' + (circ - len).toFixed(1) +
        '" stroke-dashoffset="' + (-off).toFixed(1) + '" transform="rotate(-90 100 100)"/>');
      off += len;
    });
    return '<svg class="donut" viewBox="0 0 200 200" role="img" aria-label="Spending by category">' +
      '<circle cx="100" cy="100" r="' + r + '" fill="none" stroke="#eee7d8" stroke-width="34"/>' +
      parts.join("") +
      '<text x="100" y="96" text-anchor="middle" class="donut-total">' + NE.money0(total) + '</text>' +
      '<text x="100" y="118" text-anchor="middle" class="donut-cap">spent</text></svg>';
  }

  function legend(byCat) {
    var rows = NE.CATEGORIES.filter(function (c) { return (byCat[c.id] || 0) > 0 && c.group !== "savings"; })
      .sort(function (a, b) { return (byCat[b.id] || 0) - (byCat[a.id] || 0); });
    if (!rows.length) return "";
    return '<ul class="legend">' + rows.map(function (c) {
      return '<li><span class="swatch" style="background:' + c.color + '"></span>' + esc(c.name) +
        '<b>' + NE.money(byCat[c.id]) + '</b></li>';
    }).join("") + '</ul>';
  }

  function splitBar(groups, income) {
    function pct(v) { return income > 0 ? Math.max(0, Math.min(100, (v / income) * 100)) : 0; }
    return '<div class="splitbar" role="img" aria-label="Needs, wants and savings as a share of income">' +
      '<div class="seg needs" style="width:' + pct(groups.needs).toFixed(1) + '%"></div>' +
      '<div class="seg wants" style="width:' + pct(groups.wants).toFixed(1) + '%"></div>' +
      '<div class="seg savings" style="width:' + pct(groups.savings).toFixed(1) + '%"></div></div>' +
      '<div class="split-legend">' +
      '<span><i class="swatch" style="background:#1d4d3b"></i>Needs ' + NE.money0(groups.needs) + ' (' + pct(groups.needs).toFixed(0) + '%)</span>' +
      '<span><i class="swatch" style="background:#e8a33d"></i>Wants ' + NE.money0(groups.wants) + ' (' + pct(groups.wants).toFixed(0) + '%)</span>' +
      '<span><i class="swatch" style="background:#2e7d5b"></i>Savings ' + NE.money0(groups.savings) + ' (' + pct(groups.savings).toFixed(0) + '%)</span></div>';
  }

  function txRow(t) {
    var cat = NE.catById(t.cat);
    var sign = t.type === "income" ? "+" : "−";
    return '<li class="tx"><span class="tx-date">' + esc(t.date.slice(5)) + '</span>' +
      '<span class="tx-desc">' + esc(t.desc) + '<em>' + esc(cat.name) + '</em></span>' +
      '<span class="tx-amt ' + t.type + '">' + sign + NE.money(t.amount) + '</span></li>';
  }

  // ---------- dashboard ----------
  function viewDashboard() {
    var t = tot(), m = month();
    var recent = m.tx.slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).slice(0, 6);
    var savedPct = t.income > 0 ? (t.saved / t.income * 100) : 0;
    var leftTone = t.left < 0 ? "bad" : "good";
    var goal = state.goals[0];
    var goalPct = goal ? Math.min(100, goal.saved / goal.target * 100) : 0;
    app.innerHTML =
      '<section class="hero"><div><p class="eyebrow">' + esc(state.household) + ' · ' + NE.monthLabel(currentMonth) + '</p>' +
      '<h1>November, in one glance.</h1>' +
      '<p class="lede">Take-home pay <strong>' + NE.money(m.income) + '</strong>. You have spent ' +
      NE.money(t.spent) + ' and saved ' + NE.money(t.saved) + ' — ' +
      '<strong>' + NE.money(t.left) + '</strong> is still unassigned.</p></div>' +
      '<div class="hero-goal"><div class="hero-goal-label">Emergency fund</div>' +
      '<div class="hero-goal-num">' + NE.money0(goal.saved) + ' <span>of ' + NE.money0(goal.target) + '</span></div>' +
      '<div class="bar"><div class="bar-fill" style="width:' + goalPct.toFixed(0) + '%"></div></div>' +
      '<a class="btn small" href="#/goals">See all goals →</a></div></section>' +
      '<section class="stats">' +
      statCard("Take-home pay", NE.money(m.income), "after tax, both salaries", "") +
      statCard("Spent so far", NE.money(t.spent), Math.round(t.spent / t.income * 100) + "% of income", "") +
      statCard("Saved", NE.money(t.saved), savedPct.toFixed(0) + "% of income · target 20%", savedPct >= 20 ? "good" : "") +
      statCard("Left to spend", NE.money(t.left), t.left < 0 ? "over budget — move something" : "unassigned this month", leftTone) +
      '</section>' +
      '<section class="grid2">' +
      '<div class="card"><h2>Where the money went</h2>' + donutSVG(t.byCat) + legend(t.byCat) + '</div>' +
      '<div class="card"><h2>50 / 30 / 20 — plan vs reality</h2>' +
      '<p class="muted">Needs ' + NE.money0(t.byGroup.needs) + ' · Wants ' + NE.money0(t.byGroup.wants) + ' · Savings ' + NE.money0(t.byGroup.savings) + '</p>' +
      splitBar(t.byGroup, t.income) +
      '<p class="verdict">' + planVerdict(t) + '</p>' +
      '<a class="btn" href="#/planner">Open the planner →</a></div>' +
      '</section>' +
      '<section class="card"><h2>Recent transactions</h2><ul class="txlist">' +
      recent.map(txRow).join("") +
      '</ul><a class="btn" href="#/transactions">All transactions →</a></section>';
  }

  function planVerdict(t) {
    var n = t.income > 0 ? t.byGroup.needs / t.income : 0;
    var w = t.income > 0 ? t.byGroup.wants / t.income : 0;
    var s = t.income > 0 ? t.byGroup.savings / t.income : 0;
    if (s >= 0.20 && n <= 0.50) return "On plan: needs are inside 50% and savings are at 20% or better. Nicely done.";
    if (n > 0.55) return "Needs are running hot at " + Math.round(n * 100) + "% — rent and groceries are doing the damage. Wants are the lever to pull.";
    if (s < 0.20) return "Savings are at " + (s * 100).toFixed(1) + "% — just under the 20% target. Moving " + NE.money0((0.20 - s) * t.income) + " from wants would close the gap.";
    return "Close to plan: wants are at " + Math.round(w * 100) + "% against a 30% target.";
  }

  // ---------- planner ----------
  function viewPlanner() {
    var t = tot(), m = month();
    function row(key, label, tip) {
      var actual = t.byGroup[key];
      var target = TARGETS[key] * m.income;
      var pct = m.income > 0 ? actual / m.income * 100 : 0;
      var diff = actual - target;
      var cls = key === "savings" ? (actual >= target ? "good" : "bad") : (actual <= target ? "good" : "bad");
      return '<div class="plan-row"><div class="plan-head"><strong>' + label + '</strong>' +
        '<span class="plan-target">target ' + Math.round(TARGETS[key] * 100) + '% · ' + NE.money(target) + '</span></div>' +
        '<div class="bar big"><div class="bar-fill ' + key + '" style="width:' + Math.min(100, pct).toFixed(1) + '%"></div></div>' +
        '<div class="plan-figures"><span>Actual ' + NE.money(actual) + ' (' + pct.toFixed(1) + '%)</span>' +
        '<span class="' + cls + '">' + (diff === 0 ? "exactly on target" : (diff > 0 ? NE.money(Math.abs(diff)) + " over" : NE.money(Math.abs(diff)) + " under")) + '</span></div>' +
        '<p class="muted">' + tip + '</p></div>';
    }
    app.innerHTML =
      '<section class="page-head"><h1>The 50/30/20 planner</h1>' +
      '<p class="lede">Split take-home pay three ways: half for needs, 30% for wants, 20% for savings. ' +
      'The bars below compare the plan with what ' + NE.monthLabel(currentMonth) + ' actually looks like.</p></section>' +
      '<section class="card"><label class="field-label" for="incomeInput">Monthly take-home pay</label>' +
      '<div class="income-line"><span class="cur">$</span><input id="incomeInput" type="number" min="0" step="50" value="' + m.income + '">' +
      '<button class="btn" id="incomeSave">Update</button>' +
      '<span class="muted" id="incomeMsg"></span></div>' +
      '<p class="muted">Change the pay and every target below moves with it.</p></section>' +
      '<section class="card">' +
      row("needs", "Needs — rent, groceries, utilities, transport, health", "Housing is the big one: rent alone is " + Math.round(m.tx.filter(function (x) { return x.cat === "housing"; }).reduce(function (a, x) { return a + x.amount; }, 0) / m.income * 100) + "% of pay.") +
      row("wants", "Wants — dining, fun, clothes, subscriptions", "Dining out and entertainment are the flexible part of the month.") +
      row("savings", "Savings — emergency fund and goals", "Every dollar here is a transfer, not spending: it stays yours.") +
      '</section>' +
      '<section class="card"><h2>What if…</h2><p class="muted">Try a different split and see the monthly amounts. The rule is a starting point, not a law.</p>' +
      '<div class="whatif">' +
      '<label>Needs <input type="range" id="wiNeeds" min="30" max="70" value="50"> <b id="wiNeedsV">50%</b></label>' +
      '<label>Wants <input type="range" id="wiWants" min="10" max="50" value="30"> <b id="wiWantsV">30%</b></label>' +
      '<label>Savings <input type="range" id="wiSave" min="0" max="40" value="20"> <b id="wiSaveV">20%</b></label>' +
      '</div><p id="wiOut" class="whatif-out"></p></section>';
    document.getElementById("incomeSave").addEventListener("click", function () {
      var v = Number(document.getElementById("incomeInput").value);
      if (isFinite(v) && v > 0) {
        m.income = Math.round(v); NE.save(state);
        document.getElementById("incomeMsg").textContent = "Saved — targets updated.";
        render();
      } else {
        document.getElementById("incomeMsg").textContent = "Enter a pay above $0.";
      }
    });
    function whatIf() {
      var n = Number(document.getElementById("wiNeeds").value);
      var w = Number(document.getElementById("wiWants").value);
      var s = Number(document.getElementById("wiSave").value);
      document.getElementById("wiNeedsV").textContent = n + "%";
      document.getElementById("wiWantsV").textContent = w + "%";
      document.getElementById("wiSaveV").textContent = s + "%";
      var total = n + w + s;
      document.getElementById("wiOut").textContent = total === 100
        ? "Needs " + NE.money(m.income * n / 100) + " · Wants " + NE.money(m.income * w / 100) + " · Savings " + NE.money(m.income * s / 100) + " a month."
        : "That adds up to " + total + "% — adjust the sliders so they total 100%.";
    }
    ["wiNeeds", "wiWants", "wiSave"].forEach(function (id) {
      document.getElementById(id).addEventListener("input", whatIf);
    });
    whatIf();
  }

  // ---------- transactions ----------
  var txFilter = { type: "all", cat: "all", q: "" };
  var editId = null;

  function viewTransactions() {
    var m = month();
    var list = m.tx.slice().sort(function (a, b) { return b.date.localeCompare(a.date); });
    var filtered = list.filter(function (t) {
      if (txFilter.type !== "all" && t.type !== txFilter.type) return false;
      if (txFilter.cat !== "all" && t.cat !== txFilter.cat) return false;
      if (txFilter.q && (t.desc + " " + t.date).toLowerCase().indexOf(txFilter.q.toLowerCase()) === -1) return false;
      return true;
    });
    var exp = filtered.filter(function (t) { return t.type === "expense"; }).reduce(function (a, t) { return a + t.amount; }, 0);
    var inc = filtered.filter(function (t) { return t.type === "income"; }).reduce(function (a, t) { return a + t.amount; }, 0);
    var editing = editId ? m.tx.filter(function (t) { return t.id === editId; })[0] : null;
    app.innerHTML =
      '<section class="page-head"><h1>Transactions</h1>' +
      '<p class="lede">' + NE.monthLabel(currentMonth) + ' — ' + filtered.length + ' shown · ' +
      'in ' + NE.money(inc) + ' · out ' + NE.money(exp) + '</p></section>' +
      '<section class="card"><h2>' + (editing ? "Edit transaction" : "Add a transaction") + '</h2>' +
      '<form id="txForm" class="form-grid">' +
      '<label>Date<input type="date" id="fDate" required value="' + (editing ? editing.date : currentMonth + "-28") + '"></label>' +
      '<label>Description<input id="fDesc" required maxlength="80" placeholder="e.g. Weekly shop — FreshMart" value="' + esc(editing ? editing.desc : "") + '"></label>' +
      '<label>Category<select id="fCat">' + NE.CATEGORIES.map(function (c) {
        return '<option value="' + c.id + '"' + (editing && editing.cat === c.id ? " selected" : "") + '>' + esc(c.name) + '</option>';
      }).join("") + '</select></label>' +
      '<label>Amount ($)<input id="fAmount" type="number" min="0.01" step="0.01" required placeholder="0.00" value="' + (editing ? editing.amount : "") + '"></label>' +
      '<label>Type<select id="fType"><option value="expense"' + (editing && editing.type === "expense" ? " selected" : "") + '>Expense</option>' +
      '<option value="income"' + (editing && editing.type === "income" ? " selected" : "") + '>Income</option></select></label>' +
      '<div class="form-actions"><button class="btn" type="submit">' + (editing ? "Save changes" : "Add transaction") + '</button>' +
      (editing ? '<button class="btn ghost" type="button" id="cancelEdit">Cancel</button>' : "") + '</div>' +
      '</form></section>' +
      '<section class="card"><div class="filters">' +
      '<label>Type <select id="fltType"><option value="all">All</option><option value="expense">Expenses</option><option value="income">Income</option></select></label>' +
      '<label>Category <select id="fltCat"><option value="all">All categories</option>' + NE.CATEGORIES.map(function (c) {
        return '<option value="' + c.id + '">' + esc(c.name) + '</option>';
      }).join("") + '</select></label>' +
      '<label>Search <input id="fltQ" type="search" placeholder="Search description…"></label></div>' +
      '<ul class="txlist detailed">' + (filtered.length ? filtered.map(function (t) {
        return '<li class="tx"><span class="tx-date">' + esc(t.date) + '</span>' +
          '<span class="tx-desc">' + esc(t.desc) + '<em>' + esc(NE.catById(t.cat).name) + '</em></span>' +
          '<span class="tx-amt ' + t.type + '">' + (t.type === "income" ? "+" : "−") + NE.money(t.amount) + '</span>' +
          '<span class="tx-ops"><button class="mini" data-edit="' + t.id + '">Edit</button>' +
          '<button class="mini danger" data-del="' + t.id + '">Delete</button></span></li>';
      }).join("") : '<li class="muted">Nothing matches these filters.</li>') + '</ul></section>';
    document.getElementById("fltType").value = txFilter.type;
    document.getElementById("fltCat").value = txFilter.cat;
    document.getElementById("fltQ").value = txFilter.q;
    document.getElementById("fltType").addEventListener("change", function (e) { txFilter.type = e.target.value; render(); });
    document.getElementById("fltCat").addEventListener("change", function (e) { txFilter.cat = e.target.value; render(); });
    document.getElementById("fltQ").addEventListener("input", function (e) { txFilter.q = e.target.value; render(); });
    document.getElementById("txForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var amount = Number(document.getElementById("fAmount").value);
      var desc = document.getElementById("fDesc").value.trim();
      var date = document.getElementById("fDate").value;
      if (!isFinite(amount) || amount <= 0 || !desc || !date) return;
      var rec = {
        id: editing ? editing.id : uid("t"),
        date: date, desc: desc,
        cat: document.getElementById("fCat").value,
        type: document.getElementById("fType").value,
        amount: Math.round(amount * 100) / 100
      };
      if (editing) {
        var i = m.tx.findIndex(function (t) { return t.id === editing.id; });
        if (i > -1) m.tx[i] = rec;
        editId = null;
      } else {
        m.tx.push(rec);
      }
      NE.save(state); render();
    });
    var cancel = document.getElementById("cancelEdit");
    if (cancel) cancel.addEventListener("click", function () { editId = null; render(); });
    app.querySelectorAll("[data-edit]").forEach(function (b) {
      b.addEventListener("click", function () { editId = b.getAttribute("data-edit"); render(); window.scrollTo(0, 0); });
    });
    app.querySelectorAll("[data-del]").forEach(function (b) {
      b.addEventListener("click", function () {
        if (!window.confirm("Delete this transaction?")) return;
        m.tx = m.tx.filter(function (t) { return t.id !== b.getAttribute("data-del"); });
        NE.save(state); render();
      });
    });
  }

  // ---------- goals ----------
  function viewGoals() {
    var totalSaved = state.goals.reduce(function (a, g) { return a + g.saved; }, 0);
    var totalTarget = state.goals.reduce(function (a, g) { return a + g.target; }, 0);
    app.innerHTML =
      '<section class="page-head"><h1>Savings goals</h1>' +
      '<p class="lede">' + state.goals.length + ' goals · ' + NE.money(totalSaved) + ' saved of ' + NE.money(totalTarget) +
      ' (' + (totalTarget ? Math.round(totalSaved / totalTarget * 100) : 0) + '%)</p></section>' +
      '<section class="goals-grid">' + state.goals.map(function (g) {
        var pct = Math.min(100, g.saved / g.target * 100);
        var left = Math.max(0, g.target - g.saved);
        var months = g.monthly > 0 ? Math.ceil(left / g.monthly) : null;
        return '<article class="card goal"><h2>' + esc(g.name) + '</h2><p class="muted">' + esc(g.note || "") + '</p>' +
          '<div class="goal-num">' + NE.money0(g.saved) + ' <span>of ' + NE.money0(g.target) + '</span></div>' +
          '<div class="bar big"><div class="bar-fill" style="width:' + pct.toFixed(0) + '%"></div></div>' +
          '<p>' + NE.money(left) + ' to go · ' + NE.money(g.monthly) + '/month' +
          (months ? ' · about ' + months + ' month' + (months === 1 ? "" : "s") + ' left' : "") + '</p>' +
          '<form class="add-form" data-goal="' + g.id + '"><label>Add savings $<input type="number" min="1" step="any" required placeholder="100"></label>' +
          '<button class="btn small" type="submit">Add</button></form></article>';
      }).join("") + '</section>' +
      '<section class="grid2"><div class="card"><h2>New goal</h2>' +
      '<form id="goalForm" class="form-grid"><label>Goal name<input id="gName" required maxlength="60" placeholder="e.g. New laptop"></label>' +
      '<label>Target amount ($)<input id="gTarget" type="number" min="1" step="any" required placeholder="2000"></label>' +
      '<label>Already saved ($)<input id="gSaved" type="number" min="0" step="any" value="0"></label>' +
      '<label>Monthly contribution ($)<input id="gMonthly" type="number" min="0" step="any" value="100"></label>' +
      '<label>Note<input id="gNote" maxlength="100" placeholder="Why this matters"></label>' +
      '<div class="form-actions"><button class="btn" type="submit">Add goal</button></div></form></div>' +
      '<div class="card"><h2>How much a month?</h2>' +
      '<p class="muted">Work out the monthly saving a goal needs.</p>' +
      '<form id="calcForm" class="form-grid"><label>Goal amount ($)<input id="cTarget" type="number" min="1" step="any" required value="3200"></label>' +
      '<label>Already saved ($)<input id="cSaved" type="number" min="0" step="any" value="1450"></label>' +
      '<label>Months to reach it<input id="cMonths" type="number" min="1" max="120" step="1" required value="7"></label>' +
      '<div class="form-actions"><button class="btn" type="submit">Calculate</button></div></form>' +
      '<p id="calcOut" class="calc-out">Save <strong>$250.00 a month</strong> for 7 months to reach $3,200 from $1,450.</p></div></section>';
    app.querySelectorAll(".add-form").forEach(function (f) {
      f.addEventListener("submit", function (e) {
        e.preventDefault();
        var amt = Number(f.querySelector("input").value);
        if (!isFinite(amt) || amt <= 0) return;
        var g = state.goals.filter(function (x) { return x.id === f.getAttribute("data-goal"); })[0];
        if (g) { g.saved = Math.round((g.saved + amt) * 100) / 100; NE.save(state); render(); }
      });
    });
    document.getElementById("goalForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var name = document.getElementById("gName").value.trim();
      var target = Number(document.getElementById("gTarget").value);
      if (!name || !isFinite(target) || target <= 0) return;
      state.goals.push({
        id: uid("g"), name: name, target: Math.round(target),
        saved: Math.max(0, Number(document.getElementById("gSaved").value) || 0),
        monthly: Math.max(0, Number(document.getElementById("gMonthly").value) || 0),
        note: document.getElementById("gNote").value.trim()
      });
      NE.save(state); render();
    });
    document.getElementById("calcForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var target = Number(document.getElementById("cTarget").value);
      var saved = Number(document.getElementById("cSaved").value) || 0;
      var months = Number(document.getElementById("cMonths").value);
      var out = document.getElementById("calcOut");
      if (!isFinite(target) || target <= 0 || !isFinite(months) || months <= 0) { out.textContent = "Enter a goal above $0 and at least 1 month."; return; }
      if (saved >= target) { out.innerHTML = "Already there — " + NE.money(saved) + " covers the " + NE.money(target) + " goal."; return; }
      var per = (target - saved) / months;
      out.innerHTML = "Save <strong>" + NE.money(per) + " a month</strong> for " + months + " month" + (months === 1 ? "" : "s") +
        " to reach " + NE.money(target) + " from " + NE.money(saved) + ".";
    });
  }

  // ---------- router ----------
  function render() {
    var hash = location.hash || "#/";
    var route = hash.replace(/^#\/?/, "").split("/")[0] || "dashboard";
    document.querySelectorAll("[data-nav]").forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("data-nav") === route);
    });
    if (route === "planner") viewPlanner();
    else if (route === "transactions") viewTransactions();
    else if (route === "goals") viewGoals();
    else viewDashboard();
    window.scrollTo(0, 0);
  }

  NE.MONTHS.forEach(function (ym) {
    var opt = document.createElement("option");
    opt.value = ym; opt.textContent = NE.monthLabel(ym);
    monthSelect.appendChild(opt);
  });
  monthSelect.value = currentMonth;
  monthSelect.addEventListener("change", function () { setMonth(monthSelect.value); });
  document.getElementById("resetDemo").addEventListener("click", function () {
    if (window.confirm("Reset all data back to the November 2026 demo? Your changes will be lost.")) {
      state = NE.reset(); currentMonth = "2026-11"; monthSelect.value = currentMonth; render();
    }
  });
  window.addEventListener("hashchange", render);
  render();
})();
