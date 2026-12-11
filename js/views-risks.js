/* =========================================================
   Bantay Cyber Desk — risk register & asset inventory
   ========================================================= */

(function () {
  "use strict";

  const B = window.Bantay;

  function option(value, label, selected) {
    return `<option value="${B.esc(value)}" ${selected === value ? "selected" : ""}>${B.esc(label)}</option>`;
  }

  function riskFiltersActive() {
    const filters = B.ui.filters;
    return Boolean(filters.riskSearch || filters.riskLevel !== "all" || filters.riskStatus !== "all");
  }

  function filteredRisks() {
    const filters = B.ui.filters;
    const query = filters.riskSearch.trim().toLowerCase();
    return B.sortedRisks(B.state.risks).filter((risk) => {
      const score = B.riskScore(risk);
      const level = B.riskLevel(score);
      if (filters.riskLevel !== "all" && level !== filters.riskLevel) return false;
      if (filters.riskStatus !== "all" && risk.status !== filters.riskStatus) return false;
      if (!query) return true;
      const asset = B.assetById(risk.assetId);
      const owner = B.userById(risk.ownerId);
      const threat = B.threatById(risk.threatId);
      return [risk.title, risk.notes, asset ? asset.name : "", owner ? owner.name : "", threat.label]
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
  }

  function isRiskOverdue(risk) {
    if (!risk.targetDate) return false;
    if (risk.status !== "open" && risk.status !== "treating") return false;
    return B.localDateKey(risk.targetDate) < B.todayKey();
  }

  function riskStats() {
    const active = B.activeRisks();
    const highCritical = active.filter((risk) => B.riskScore(risk) >= 10).length;
    const treating = B.state.risks.filter((risk) => risk.status === "treating").length;
    const overdue = active.filter(isRiskOverdue).length;
    const treated = B.state.risks.filter(
      (risk) => risk.status === "treated" || risk.status === "accepted"
    ).length;
    return { active: active.length, highCritical, treating, overdue, treated };
  }

  function pageHead(stats) {
    return `<div class="page-head">
      <div>
        <div class="eyebrow">
          <span>Identify</span><span class="dot-sep"></span><span>Assess</span>
          <span class="dot-sep"></span><span>Treat</span>
        </div>
        <h1 class="page-title">Risk <span class="serif">register</span></h1>
        <p class="page-sub">
          Keep the risks that could genuinely interrupt the shop. Score each one with
          likelihood × impact, name an owner, and choose a sensible treatment.
        </p>
      </div>
      <div class="head-actions">
        <button class="btn btn-secondary" data-action="export-risks">
          ${B.icon("download", 15)} Export CSV
        </button>
        <button class="btn btn-primary" data-action="add-risk">
          ${B.icon("plus", 15)} Add a risk
        </button>
      </div>
    </div>`;
  }

  function statsRow(stats) {
    return `<div class="risk-page-stats">
      <div class="risk-page-stat">
        <div class="label">Active risks</div>
        <div class="value">${stats.active}<span class="small">of ${B.state.risks.length}</span></div>
        <div class="foot">Open and in treatment</div>
      </div>
      <div class="risk-page-stat ${stats.highCritical ? "attention" : ""}">
        <div class="label">High or critical</div>
        <div class="value">${stats.highCritical}<span class="small">score 10+</span></div>
        <div class="foot">Needs a clear owner and plan</div>
      </div>
      <div class="risk-page-stat">
        <div class="label">Treatment underway</div>
        <div class="value">${stats.treating}<span class="small">in progress</span></div>
        <div class="foot">${stats.treated} already treated or accepted</div>
      </div>
      <div class="risk-page-stat ${stats.overdue ? "attention" : ""}">
        <div class="label">Past target date</div>
        <div class="value">${stats.overdue}</div>
        <div class="foot">Active risks that need a review</div>
      </div>
    </div>`;
  }

  function riskRows(risks) {
    return risks
      .map((risk) => {
        const score = B.riskScore(risk);
        const level = B.riskLevel(score);
        const levelClass = level.toLowerCase();
        const asset = B.assetById(risk.assetId);
        const threat = B.threatById(risk.threatId);
        const owner = B.userById(risk.ownerId);
        const overdue = isRiskOverdue(risk);
        return `<tr class="clickable-row" data-action="open-risk" data-id="${B.esc(risk.id)}">
          <td>
            <div class="risk-name">
              <span class="risk-icon ${levelClass}">${B.icon("shield-alert", 14)}</span>
              <span class="risk-name-copy">
                <strong>${B.esc(risk.title)}</strong>
                <span>${B.esc(asset ? asset.name : "No asset")} · ${B.esc(threat.category)}</span>
              </span>
            </div>
          </td>
          <td>
            <div class="risk-score-cell">
              <span class="score-box ${levelClass}">${score}</span>
              <span class="score-factors"><b>${risk.likelihood}</b> × <b>${risk.impact}</b><br>${level}</span>
            </div>
          </td>
          <td>
            <span class="treatment-pill ${B.riskStatusClass(risk.status)}">
              <span class="dot"></span>${B.esc(B.riskStatusLabel(risk.status))}
            </span>
          </td>
          <td>
            <div class="risk-owner">
              ${B.avatar(owner, "avatar-xs")}
              <span>${B.esc(owner ? owner.name : "Unassigned")}</span>
            </div>
          </td>
          <td>
            <span class="${overdue ? "due-overdue" : "due-date"}">${B.esc(
          B.formatDateShort(risk.targetDate)
        )}${overdue ? " · overdue" : ""}</span>
          </td>
          <td><span class="table-arrow">${B.icon("chevron-right", 13)}</span></td>
        </tr>`;
      })
      .join("");
  }

  function registerTab() {
    const filters = B.ui.filters;
    const risks = filteredRisks();
    return `<div class="page-tabs-row">
      <div class="tabs">
        <button class="tab active">Register <span class="tab-count">${B.state.risks.length}</span></button>
        <button class="tab" data-action="risk-tab" data-tab="assets">Assets <span class="tab-count">${
          B.state.assets.length
        }</span></button>
        <button class="tab" data-action="risk-tab" data-tab="method">How scoring works</button>
      </div>
      <span class="result-count">${risks.length} of ${B.state.risks.length} risks shown</span>
    </div>
    <div class="toolbar">
      <div class="search-field">
        ${B.icon("search", 15)}
        <input class="input" type="text" placeholder="Search risks, assets or owners" data-filter="riskSearch" value="${B.esc(
          filters.riskSearch
        )}" aria-label="Search risks">
      </div>
      <select class="select toolbar-select" data-filter="riskLevel" aria-label="Filter by risk level">
        ${option("all", "All levels", filters.riskLevel)}
        ${option("Critical", "Critical", filters.riskLevel)}
        ${option("High", "High", filters.riskLevel)}
        ${option("Moderate", "Moderate", filters.riskLevel)}
        ${option("Low", "Low", filters.riskLevel)}
      </select>
      <select class="select toolbar-select" data-filter="riskStatus" aria-label="Filter by treatment status">
        ${option("all", "All treatment", filters.riskStatus)}
        ${option("open", "Open", filters.riskStatus)}
        ${option("treating", "Treating", filters.riskStatus)}
        ${option("treated", "Treated", filters.riskStatus)}
        ${option("accepted", "Accepted", filters.riskStatus)}
      </select>
      ${
        riskFiltersActive()
          ? `<button class="btn btn-ghost btn-sm" data-action="clear-risk-filters">Clear</button>`
          : ""
      }
      <span class="toolbar-spacer"></span>
    </div>
    <div class="card table-card">
      ${
        risks.length
          ? `<div class="table-scroll">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Risk</th><th>Score</th><th>Treatment</th><th>Owner</th>
                    <th>Target date</th><th></th>
                  </tr>
                </thead>
                <tbody>${riskRows(risks)}</tbody>
              </table>
            </div>`
          : B.emptyState(
              "shield-check",
              "No risks match",
              "Try a different search or clear the filters to see the full register."
            )
      }
    </div>`;
  }

  function assetRows(assets) {
    return assets
      .map((asset) => {
        const owner = B.userById(asset.ownerId);
        const linked = B.state.risks.filter((risk) => risk.assetId === asset.id).length;
        const importanceClass =
          asset.importance === "critical"
            ? "critical"
            : asset.importance === "high"
            ? "high"
            : asset.importance === "medium"
            ? "moderate"
            : "low";
        return `<tr class="clickable-row" data-action="open-asset" data-id="${B.esc(asset.id)}">
          <td>
            <div class="asset-name-cell">
              <span class="asset-icon-wrap">${B.icon(B.typeIcon(asset.type), 15)}</span>
              <span class="asset-name-copy">
                <strong>${B.esc(asset.name)}</strong>
                <span>${B.esc(asset.notes || "")}</span>
              </span>
            </div>
          </td>
          <td><span class="table-secondary" style="margin-top:0">${B.esc(asset.type)}</span></td>
          <td><span class="badge badge-${importanceClass}">${B.esc(B.capitalize(asset.importance))}</span></td>
          <td><div class="risk-owner">${B.avatar(owner, "avatar-xs")}<span>${B.esc(
          owner ? owner.name : "Unassigned"
        )}</span></div></td>
          <td><span class="due-date">${B.esc(B.formatDateShort(asset.lastReview))}</span></td>
          <td><span class="table-secondary" style="margin-top:0">${linked} ${B.plural(linked, "risk")}</span></td>
          <td><span class="table-arrow">${B.icon("chevron-right", 13)}</span></td>
        </tr>`;
      })
      .join("");
  }

  function assetsTab() {
    const query = B.ui.filters.assetSearch.trim().toLowerCase();
    const assets = B.state.assets.filter((asset) => {
      if (!query) return true;
      const owner = B.userById(asset.ownerId);
      return [asset.name, asset.type, asset.notes, owner ? owner.name : ""]
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
    return `<div class="page-tabs-row">
      <div class="tabs">
        <button class="tab" data-action="risk-tab" data-tab="register">Register <span class="tab-count">${
          B.state.risks.length
        }</span></button>
        <button class="tab active">Assets <span class="tab-count">${B.state.assets.length}</span></button>
        <button class="tab" data-action="risk-tab" data-tab="method">How scoring works</button>
      </div>
      <span class="result-count">${assets.length} of ${B.state.assets.length} assets shown</span>
    </div>
    <div class="toolbar">
      <div class="search-field">
        ${B.icon("search", 15)}
        <input class="input" type="text" placeholder="Search assets, types or owners" data-filter="assetSearch" value="${B.esc(
          B.ui.filters.assetSearch
        )}" aria-label="Search assets">
      </div>
      <span class="toolbar-spacer"></span>
      <button class="btn btn-secondary btn-sm" data-action="add-asset">
        ${B.icon("plus", 14)} Add an asset
      </button>
    </div>
    <div class="card table-card">
      ${
        assets.length
          ? `<div class="table-scroll">
              <table class="data-table">
                <thead>
                  <tr><th>Asset</th><th>Type</th><th>Importance</th><th>Owner</th><th>Last reviewed</th><th>Linked risks</th><th></th></tr>
                </thead>
                <tbody>${assetRows(assets)}</tbody>
              </table>
            </div>`
          : B.emptyState("briefcase", "No assets match", "Try another search, or add the asset you rely on.")
      }
    </div>
    <div class="inline-note mt-16">
      ${B.icon("info", 15)}
      <span><strong>A simple asset list is enough.</strong> Focus on the things that hold customer data,
      money, or the ability to keep serving: email, POS, payroll files, the loyalty list, and the accounts
      that control your online pages.</span>
    </div>`;
  }

  function methodTab() {
    const likelihoodWords = {
      5: "Almost certain",
      4: "Likely",
      3: "Possible",
      2: "Unlikely",
      1: "Rare",
    };
    const impactWords = {
      1: "Minor",
      2: "Moderate",
      3: "Significant",
      4: "Major",
      5: "Severe",
    };
    const rows = [5, 4, 3, 2, 1]
      .map(
        (likelihood) => `<tr>
          <th><span>${likelihood}</span> ${likelihoodWords[likelihood]}</th>
          ${[1, 2, 3, 4, 5]
            .map((impact) => {
              const score = likelihood * impact;
              return `<td class="matrix-cell ${B.riskLevel(score).toLowerCase()}">${score}</td>`;
            })
            .join("")}
        </tr>`
      )
      .join("");

    return `<div class="page-tabs-row">
      <div class="tabs">
        <button class="tab" data-action="risk-tab" data-tab="register">Register <span class="tab-count">${
          B.state.risks.length
        }</span></button>
        <button class="tab" data-action="risk-tab" data-tab="assets">Assets <span class="tab-count">${
          B.state.assets.length
        }</span></button>
        <button class="tab active">How scoring works</button>
      </div>
      <span class="result-count">Likelihood × impact</span>
    </div>
    <div class="method-grid">
      <div class="card method-card">
        <span class="method-icon">${B.icon("shield-alert", 17)}</span>
        <h3>Ask two simple questions</h3>
        <p><strong>Likelihood</strong> asks how possible the event is in the next year.
        <strong>Impact</strong> asks how much it would hurt the shop's money, records, or reputation.
        Score each from 1 to 5.</p>
      </div>
      <div class="card method-card">
        <span class="method-icon">${B.icon("clipboard-check", 17)}</span>
        <h3>Choose a treatment</h3>
        <p>Treat the risk with a control, accept it with the owner's approval, avoid the activity,
        or transfer part of it through insurance or a supplier agreement. Name one owner.</p>
      </div>
      <div class="card method-card">
        <span class="method-icon">${B.icon("refresh", 17)}</span>
        <h3>Re-score after treatment</h3>
        <p>When a control is in place, add a residual likelihood and impact. The goal is not zero risk.
        It is a risk the business understands and can live with.</p>
      </div>
      <div class="card method-card">
        <span class="method-icon">${B.icon("calendar", 17)}</span>
        <h3>Keep it current</h3>
        <p>Review the register at least every quarter, after a new device or supplier, and after any
        incident. A short, honest register beats a long, ignored one.</p>
      </div>
    </div>
    <div class="card mt-16">
      <div class="card-head" style="margin-bottom:14px">
        <div>
          <h2 class="card-title">The 5 × 5 scoring guide</h2>
          <p class="card-sub">Low 1–4 · Moderate 5–9 · High 10–16 · Critical 17–25</p>
        </div>
        <div class="inline-badges">
          <span class="badge badge-low">Low</span>
          <span class="badge badge-moderate">Moderate</span>
          <span class="badge badge-high">High</span>
          <span class="badge badge-critical">Critical</span>
        </div>
      </div>
      <div class="matrix-wrap">
        <table class="risk-matrix">
          <thead>
            <tr>
              <th class="matrix-corner">Likelihood / impact</th>
              ${[1, 2, 3, 4, 5].map((impact) => `<th>${impact}<span>${impactWords[impact]}</span></th>`).join("")}
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      <div class="inline-note mt-16">
        ${B.icon("info", 15)}
        <span>The method is deliberately simple for a small business. It borrows the likelihood
        and consequence logic of <strong>ISO/IEC 27005</strong> and keeps a plain-language record so
        the owner can make the final call.</span>
      </div>
    </div>`;
  }

  B.views.risks = function risksView() {
    const stats = riskStats();
    const tab = ["register", "assets", "method"].includes(B.ui.riskTab) ? B.ui.riskTab : "register";
    let content = "";
    if (tab === "assets") content = assetsTab();
    else if (tab === "method") content = methodTab();
    else content = registerTab();

    return `<div class="page">
      ${pageHead(stats)}
      ${statsRow(stats)}
      ${content}
    </div>`;
  };

  B.actions["risk-tab"] = function riskTab(el) {
    B.ui.riskTab = el.getAttribute("data-tab") || "register";
    B.renderView();
  };

  B.actions["clear-risk-filters"] = function clearRiskFilters() {
    B.ui.filters.riskSearch = "";
    B.ui.filters.riskLevel = "all";
    B.ui.filters.riskStatus = "all";
    B.renderView();
  };

  B.actions["export-risks"] = function exportRisks() {
    const rows = [
      [
        "Risk",
        "Asset",
        "Threat",
        "Likelihood",
        "Impact",
        "Score",
        "Level",
        "Treatment",
        "Owner",
        "Target date",
        "Residual score",
        "Notes",
      ],
    ];
    B.sortedRisks(B.state.risks).forEach((risk) => {
      const score = B.riskScore(risk);
      const residual = B.residualScore(risk);
      rows.push([
        risk.title,
        B.assetById(risk.assetId) ? B.assetById(risk.assetId).name : "",
        B.threatById(risk.threatId).label,
        risk.likelihood,
        risk.impact,
        score,
        B.riskLevel(score),
        B.riskStatusLabel(risk.status),
        B.userName(risk.ownerId),
        risk.targetDate || "",
        residual == null ? "" : residual,
        risk.notes || "",
      ]);
    });
    B.downloadCSV("bantay-risk-register.csv", rows);
  };
})();
