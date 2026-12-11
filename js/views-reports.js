/* =========================================================
   Bantay Cyber Desk — management report & exports
   ========================================================= */

(function () {
  "use strict";

  const B = window.Bantay;

  function monthLabel() {
    return new Intl.DateTimeFormat("en-PH", { month: "long", year: "numeric" }).format(new Date());
  }

  function reportRef() {
    const now = new Date();
    return `BC-RPT-${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  }

  function recommendations() {
    const list = [];
    const privacy = B.primaryPrivacyIncident();
    const overdue = B.overdueControls();
    const highRisks = B.activeRisks().filter((risk) => B.riskScore(risk) >= 10);
    const training = B.trainingStats();
    if (privacy) {
      list.push(
        `Complete the 72-hour NPC notification assessment for ${privacy.ref}. The current window closes ${B.formatDateTime(
          B.incidentDeadline(privacy)
        )}.`
      );
    }
    if (overdue.length) {
      list.push(
        `Close ${overdue.length} overdue ${B.plural(overdue.length, "control")}, starting with “${
          overdue[0].title
        }”.`
      );
    }
    if (highRisks.length) {
      list.push(
        `Review treatment plans for ${highRisks.length} high or critical ${
          highRisks.length === 1 ? "risk" : "risks"
        } at the next owner check-in.`
      );
    }
    if (training.pct < 100) {
      list.push(
        `Continue awareness lessons. Team completion is ${training.pct}%; aim to finish the remaining lessons this quarter.`
      );
    }
    if (!list.length) {
      list.push(
        "Keep the monthly control check and restore test going. A calm repeat of the basics is the strongest habit."
      );
    }
    return list.slice(0, 4);
  }

  function riskTableRows() {
    const risks = B.sortedRisks(B.activeRisks()).slice(0, 6);
    if (!risks.length) {
      return `<tr><td colspan="7">No active risks recorded.</td></tr>`;
    }
    return risks
      .map((risk) => {
        const score = B.riskScore(risk);
        const level = B.riskLevel(score);
        const asset = B.assetById(risk.assetId);
        return `<tr>
          <td><strong>${B.esc(risk.title)}</strong></td>
          <td>${B.esc(asset ? asset.name : "No asset")}</td>
          <td>${score}</td>
          <td><span class="risk-level ${level.toLowerCase()}">${level}</span></td>
          <td>${B.esc(B.riskStatusLabel(risk.status))}</td>
          <td>${B.esc(B.userName(risk.ownerId))}</td>
          <td>${B.esc(B.formatDateShort(risk.targetDate))}</td>
        </tr>`;
      })
      .join("");
  }

  function controlSummary() {
    return B.controlCategoryStats()
      .map(
        (category) => `<div class="report-control-item">
          <div class="report-control-line">
            <span>${B.esc(category.name)}</span>
            <b>${category.done}/${category.total} · ${category.pct}%</b>
          </div>
          <div class="progress-track"><div class="progress-fill ${
            category.pct === 100 ? "green" : ""
          }" style="width:${category.pct}%"></div></div>
        </div>`
      )
      .join("");
  }

  function incidentSummary() {
    const incidents = [...B.state.incidents]
      .sort((a, b) => {
        if (a.status !== b.status) return a.status === "open" ? -1 : 1;
        return new Date(b.reportedAt) - new Date(a.reportedAt);
      })
      .slice(0, 6);
    if (!incidents.length) {
      return `<p class="report-recommendation">No incidents recorded in the demo workspace.</p>`;
    }
    return incidents
      .map(
        (incident) => `<div class="report-incident-line">
          <div>
            <strong>${B.esc(incident.ref)} · ${B.esc(incident.title)}</strong><br>
            <span>${B.esc(B.severityLabel(incident.severity))} severity · reported ${B.esc(
          B.formatDateShort(incident.reportedAt)
        )} by ${B.esc(B.userName(incident.reportedBy))}</span>
          </div>
          ${B.stageBadge(incident.stage)}
          <span class="badge ${
            incident.status === "open" ? "badge-amber" : "badge-neutral"
          }">${incident.status === "open" ? "Open" : "Closed"}</span>
        </div>`
      )
      .join("");
  }

  B.views.reports = function reportsView() {
    const user = B.currentUser();
    const business = B.state.business || {};
    const businessName = business.name || "Mati Brew Co.";
    const businessCity = business.city || "Mati City, Davao Oriental";
    const score = B.protectionScore();
    const band = B.protectionBand(score);
    const controls = B.controlStats();
    const team = B.trainingStats();
    const open = B.openIncidents();
    const closed = B.state.incidents.filter((incident) => incident.status === "closed").length;
    const high = B.activeRisks().filter((risk) => B.riskScore(risk) >= 10).length;
    const privacy = B.primaryPrivacyIncident();
    const recs = recommendations();

    return `<div class="page">
      <div class="page-head">
        <div>
          <div class="eyebrow">
            <span>Govern</span><span class="dot-sep"></span><span>Share</span>
            <span class="dot-sep"></span><span>Decide</span>
          </div>
          <h1 class="page-title">Management <span class="serif">report</span></h1>
          <p class="page-sub">
            A short summary for the owner and team. It reflects the current demo data,
            so every change you make is visible here before printing.
          </p>
        </div>
      </div>

      <div class="reports-toolbar">
        <div class="report-toolbar-left">
          <span class="inline-note">
            ${B.icon("info", 13)}
            <span>Snapshot generated from the local demo workspace. No data leaves this browser.</span>
          </span>
        </div>
        <div class="report-toolbar-actions">
          <details class="export-menu">
            <summary class="btn btn-secondary btn-sm">
              ${B.icon("download", 14)} Export data ${B.icon("chevron-down", 12)}
            </summary>
            <div class="export-panel">
              <button data-action="export-risks">${B.icon("shield-alert", 14)} Risk register CSV</button>
              <button data-action="export-controls">${B.icon("clipboard-check", 14)} Control checklist CSV</button>
              <button data-action="export-incidents">${B.icon("siren", 14)} Incident register CSV</button>
              <button data-action="export-training">${B.icon("graduation", 14)} Training records CSV</button>
              <button data-action="export-activity">${B.icon("activity", 14)} Activity log CSV</button>
            </div>
          </details>
          <button class="btn btn-primary btn-sm" data-action="print-report">
            ${B.icon("printer", 14)} Print / save PDF
          </button>
        </div>
      </div>

      <article class="report-paper">
        <div class="report-topline">
          <div class="report-brand">${B.brand(true)}</div>
          <div class="report-ref">
            <div class="report-kicker">Management report</div>
            <strong>${reportRef()}</strong>
          </div>
        </div>

        <div class="report-title-block">
          <h1>Cybersecurity posture <span>& incident summary</span></h1>
          <p>
            Prepared for a small business owner who needs a clear view, not a compliance
            theatre. The report follows the plain-language risk method used in the workspace
            and the NIST Cybersecurity Framework 2.0 functions of govern, identify, protect,
            detect, respond, and recover.
          </p>
        </div>

        <div class="report-meta-row">
          <div class="report-meta-item">
            <div class="label">Prepared for</div>
            <strong>${B.esc(businessName)}<br>${B.esc(businessCity)}</strong>
          </div>
          <div class="report-meta-item">
            <div class="label">Prepared by</div>
            <strong>${B.esc(user.name)}<br>${B.esc(user.roleLabel)}</strong>
          </div>
          <div class="report-meta-item">
            <div class="label">Reporting period</div>
            <strong>${B.esc(monthLabel())}<br>Demo workspace snapshot</strong>
          </div>
          <div class="report-meta-item">
            <div class="label">Generated</div>
            <strong>${B.esc(B.formatDateTime(new Date().toISOString()))}<br>Research prototype</strong>
          </div>
        </div>

        <div class="report-summary-band">
          <span class="summary-icon">${B.icon("shield-check", 14)}</span>
          <p>
            The workspace protection score is <strong>${score}/100 (${B.esc(
      band.label
    )})</strong>. There are <strong>${high} high or critical ${B.plural(
      high,
      "risk"
    )}</strong> among ${B.activeRisks().length} active risks, and <strong>${controls.done} of ${
      controls.total
    } controls</strong> are complete (${controls.coverage}% weighted coverage). Team awareness is at
            <strong>${team.pct}%</strong>. ${
      open.length
        ? `${open.length} ${B.plural(open.length, "incident")} remain open${
            privacy ? `, including ${privacy.ref} with a running 72-hour privacy clock` : ""
          }.`
        : "No incidents are currently open."
    }
          </p>
        </div>

        <div class="report-kpi-row">
          <div class="report-kpi">
            <div class="label">Protection score</div>
            <div class="value">${score}<span style="font-size:9px;color:var(--muted)">/100</span></div>
            <div class="foot">${B.esc(band.label)} · weighted view</div>
          </div>
          <div class="report-kpi">
            <div class="label">High / critical risks</div>
            <div class="value">${high}</div>
            <div class="foot">${B.activeRisks().length} active in the register</div>
          </div>
          <div class="report-kpi">
            <div class="label">Control coverage</div>
            <div class="value">${controls.coverage}%</div>
            <div class="foot">${controls.done}/${controls.total} complete · ${controls.overdue} overdue</div>
          </div>
          <div class="report-kpi">
            <div class="label">Open incidents</div>
            <div class="value">${open.length}</div>
            <div class="foot">${closed} closed · ${privacy ? "1 privacy clock" : "no privacy clock"}</div>
          </div>
        </div>

        <section class="report-section">
          <div class="report-section-head">
            <h2>Priority risk register</h2>
            <span>Top active risks by score · likelihood × impact</span>
          </div>
          <table class="report-table">
            <thead>
              <tr><th>Risk</th><th>Asset</th><th>Score</th><th>Level</th><th>Treatment</th><th>Owner</th><th>Target</th></tr>
            </thead>
            <tbody>${riskTableRows()}</tbody>
          </table>
        </section>

        <section class="report-section">
          <div class="report-section-head">
            <h2>Control coverage</h2>
            <span>${controls.coverage}% weighted · ${controls.progress} in progress</span>
          </div>
          <div class="report-controls-grid">${controlSummary()}</div>
        </section>

        <section class="report-section">
          <div class="report-section-head">
            <h2>Incident summary</h2>
            <span>${open.length} open · ${closed} closed · NIST SP 800-61r3 workflow</span>
          </div>
          <div class="report-incident-list">${incidentSummary()}</div>
        </section>

        <section class="report-section">
          <div class="report-section-head">
            <h2>Recommended next moves</h2>
            <span>Short, specific, and doable this month</span>
          </div>
          <div class="report-recommendations">
            ${recs
              .map(
                (text, index) => `<div class="report-recommendation">
                  <span class="num">${index + 1}</span>
                  <span>${B.esc(text)}</span>
                </div>`
              )
              .join("")}
          </div>
        </section>

        <div class="report-footer">
          <span><strong>Bantay Cyber Desk</strong> · Research prototype · Demo records only<br>
          The 72-hour reminder supports a decision and is not legal advice.</span>
          <span>NIST CSF 2.0 · NIST SP 800-61r3 · ISO/IEC 27005 · RA 10173<br>Management summary</span>
        </div>
      </article>
    </div>`;
  };

  B.actions["export-controls"] = function exportControls() {
    const rows = [
      [
        "Control",
        "Category",
        "Priority",
        "Status",
        "Owner",
        "Due date",
        "Last updated",
        "Linked risk",
        "Description",
      ],
    ];
    B.state.controls.forEach((control) => {
      const risk = control.linkedRiskId ? B.riskById(control.linkedRiskId) : null;
      rows.push([
        control.title,
        control.category,
        B.capitalize(control.priority),
        B.STATUS_LABELS[control.status] || control.status,
        B.userName(control.ownerId),
        control.dueDate || "",
        B.formatDateTime(control.lastUpdated),
        risk ? risk.title : "",
        control.description,
      ]);
    });
    B.downloadCSV("bantay-control-checklist.csv", rows);
  };

  B.actions["export-training"] = function exportTraining() {
    const rows = [["Person", "Role", "Lesson", "Score", "Completed at"]];
    B.state.completions
      .slice()
      .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt))
      .forEach((completion) => {
        const user = B.userById(completion.userId);
        const lesson = B.lessonById(completion.lessonId);
        rows.push([
          user ? user.name : "Unknown",
          user ? user.roleLabel : "",
          lesson ? lesson.title : completion.lessonId,
          completion.score,
          B.formatDateTime(completion.completedAt),
        ]);
      });
    B.downloadCSV("bantay-training-records.csv", rows);
  };
})();
