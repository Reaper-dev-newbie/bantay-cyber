/* =========================================================
   Bantay Cyber Desk — incident management
   ========================================================= */

(function () {
  "use strict";

  const B = window.Bantay;

  const SEVERITY_COLORS = {
    critical: { color: "#b94335", soft: "#fbe9e5" },
    high: { color: "#b56d23", soft: "#fdf0e1" },
    medium: { color: "#8b7120", soft: "#f8f1d5" },
    low: { color: "#327b63", soft: "#e5f3ed" },
  };

  function pipelineCard() {
    const open = B.openIncidents();
    const closed = B.state.incidents.filter((incident) => incident.status === "closed").length;
    const stages = ["report", "triage", "contain", "recover", "review"];
    return `<div class="card stage-pipeline-card">
      <div class="stage-pipeline-top">
        <div>
          <h3>Workflow overview</h3>
          <p>${open.length} open ${B.plural(open.length, "case")} · ${closed} closed · NIST SP 800-61r3</p>
        </div>
        <button class="closed-link" data-action="filter-stage" data-stage="closed">
          ${B.icon("check-circle", 12)} Closed cases (${closed}) ${B.icon("chevron-right", 11)}
        </button>
      </div>
      <div class="stage-pipeline">
        ${stages
          .map((stage) => {
            const meta = B.stageMeta(stage);
            const active = B.ui.filters.incidentStage === stage;
            return `<button class="stage-stat ${active ? "active" : ""}" data-action="filter-stage" data-stage="${stage}"
              style="--stage-color:${meta.color};--stage-soft:${meta.soft}">
              <span class="stage-num">${B.icon(meta.icon, 16)}</span>
              <span class="stage-stat-copy">
                <span>${B.esc(meta.label)}</span>
                <strong>${B.stageCount(stage)}<small>open</small></strong>
              </span>
            </button>`;
          })
          .join("")}
      </div>
    </div>`;
  }

  function privacyLabel(incident) {
    if (!incident.personalData) return "";
    if (incident.notifications && incident.notifications.noNotificationRequired) {
      return `<span class="incident-privacy safe">${B.icon(
        "shield-check",
        10
      )} Not notifiable</span>`;
    }
    if (incident.notifications && incident.notifications.npcNotified) {
      return `<span class="incident-privacy safe">${B.icon("check-circle", 10)} NPC notified</span>`;
    }
    const info = B.breachInfo(incident);
    return `<span class="incident-privacy ${info.status === "overdue" ? "overdue" : ""}">${B.icon(
      "clock",
      10
    )} ${info.status === "overdue" ? "72h past due" : "72h clock"}</span>`;
  }

  function filteredIncidents() {
    const filters = B.ui.filters;
    const query = filters.incidentSearch.trim().toLowerCase();
    const stageFilter = filters.incidentStage;
    return B.state.incidents
      .filter((incident) => {
        if (stageFilter === "closed") {
          if (incident.status !== "closed") return false;
        } else {
          if (incident.status !== "open") return false;
          if (stageFilter !== "all" && incident.stage !== stageFilter) return false;
        }
        if (filters.incidentSeverity !== "all" && incident.severity !== filters.incidentSeverity) return false;
        if (!query) return true;
        const asset = B.assetById(incident.affectedAssetId);
        return [
          incident.title,
          incident.ref,
          incident.description,
          incident.type,
          asset ? asset.name : "",
          B.userName(incident.reportedBy),
          B.userName(incident.assignedTo),
        ]
          .join(" ")
          .toLowerCase()
          .includes(query);
      })
      .sort((a, b) => {
        if (a.status === "closed" && b.status === "closed") {
          return new Date(b.closedAt || 0) - new Date(a.closedAt || 0);
        }
        const diff = B.priorityRank(a.severity) - B.priorityRank(b.severity);
        return diff !== 0 ? diff : new Date(b.reportedAt) - new Date(a.reportedAt);
      });
  }

  function incidentCard(incident) {
    const severity = B.severityClass(incident.severity);
    const colors = SEVERITY_COLORS[incident.severity] || SEVERITY_COLORS.medium;
    const stage = B.stageMeta(incident.stage);
    const asset = B.assetById(incident.affectedAssetId);
    const closed = incident.status === "closed";
    return `<button class="incident-item ${closed ? "is-closed" : ""}" data-action="open-incident" data-id="${B.esc(
      incident.id
    )}" style="--sev-color:${colors.color};--sev-soft:${colors.soft}">
      <span class="incident-symbol">${B.icon(closed ? "check-circle" : stage.icon, 16)}</span>
      <span class="incident-main">
        <span class="incident-title-line">
          <span class="incident-ref">${B.esc(incident.ref)}</span>
          <span class="incident-title">${B.esc(incident.title)}</span>
        </span>
        <span class="incident-excerpt">${B.esc(incident.description)}</span>
        <span class="incident-meta">
          <span>${B.icon("user", 10)} ${B.esc(B.userName(incident.reportedBy))}</span>
          <span>${B.icon("clock", 10)} ${B.esc(B.timeAgo(incident.reportedAt))}</span>
          <span>${B.icon(B.typeIcon(asset ? asset.type : "Device"), 10)} ${B.esc(
      asset ? asset.name : "No asset"
    )}</span>
          <span class="mobile-only">${B.icon("alert-circle", 10)} ${B.esc(B.severityLabel(incident.severity))}</span>
          ${incident.personalData ? `<span class="mobile-only">${privacyLabel(incident)}</span>` : ""}
        </span>
      </span>
      <span class="incident-stage-cell">
        <span class="incident-stage" style="--stage-color:${stage.color}">
          <span class="dot"></span>${B.esc(stage.label)}
        </span>
        <small>${closed ? `Closed ${B.formatDateShort(incident.closedAt)}` : `Assigned · ${B.esc(
      B.userName(incident.assignedTo).split(" ")[0]
    )}`}</small>
      </span>
      <span class="incident-severity">
        <span class="badge badge-${severity === "moderate" ? "medium" : severity}">${B.esc(
      B.severityLabel(incident.severity)
    )}</span>
        ${privacyLabel(incident)}
      </span>
      <span class="incident-end">${B.icon("chevron-right", 14)}</span>
    </button>`;
  }

  B.views.incidents = function incidentsView() {
    const filters = B.ui.filters;
    const incidents = filteredIncidents();
    const primary = B.primaryPrivacyIncident();
    const open = B.openIncidents();
    const stageFilter = filters.incidentStage;
    const stageLabel =
      stageFilter === "closed"
        ? "Closed cases"
        : stageFilter === "all"
        ? ""
        : B.stageMeta(stageFilter).label;

    return `<div class="page">
      <div class="page-head">
        <div>
          <div class="eyebrow">
            <span>Respond</span><span class="dot-sep"></span><span>Recover</span>
            <span class="dot-sep"></span><span>NIST SP 800-61r3</span>
          </div>
          <h1 class="page-title">Incident <span class="serif">desk</span></h1>
          <p class="page-sub">
            Report early, keep the evidence, and follow the same short path every time.
            ${open.length ? `${open.length} ${B.plural(open.length, "case")} still open today.` : "No open cases today."}
          </p>
        </div>
        <div class="head-actions">
          <button class="btn btn-secondary" data-action="export-incidents">
            ${B.icon("download", 15)} Export CSV
          </button>
          <button class="btn btn-primary" data-action="report-incident">
            ${B.icon("siren", 15)} Report an incident
          </button>
        </div>
      </div>

      ${primary ? B.breachBanner(primary) : ""}

      ${pipelineCard()}

      <div class="incident-filters">
        <div class="search-field">
          ${B.icon("search", 15)}
          <input class="input" type="text" placeholder="Search incidents, assets or people" data-filter="incidentSearch" value="${B.esc(
            filters.incidentSearch
          )}" aria-label="Search incidents">
        </div>
        <select class="select toolbar-select" data-filter="incidentSeverity" aria-label="Filter by severity">
          <option value="all" ${filters.incidentSeverity === "all" ? "selected" : ""}>All severities</option>
          <option value="critical" ${filters.incidentSeverity === "critical" ? "selected" : ""}>Critical</option>
          <option value="high" ${filters.incidentSeverity === "high" ? "selected" : ""}>High</option>
          <option value="medium" ${filters.incidentSeverity === "medium" ? "selected" : ""}>Medium</option>
          <option value="low" ${filters.incidentSeverity === "low" ? "selected" : ""}>Low</option>
        </select>
        ${
          stageFilter !== "all"
            ? `<button class="chip-btn active" data-action="clear-incident-stage">${B.esc(
                stageLabel
              )} ${B.icon("x", 11)}</button>`
            : ""
        }
        <span class="toolbar-spacer"></span>
        <span class="result-count">${incidents.length} ${B.plural(incidents.length, "case")} shown</span>
      </div>

      ${
        incidents.length
          ? `<div class="incident-list">${incidents.map(incidentCard).join("")}</div>`
          : `<div class="card">${B.emptyState(
              "check-circle",
              stageFilter === "closed" ? "No closed cases yet" : "No incidents match",
              stageFilter === "closed"
                ? "Closed incidents will collect here with their review notes."
                : "Try clearing the stage or severity filter, or report a new concern."
            )}</div>`
      }

      <div class="inline-note mt-16">
        ${B.icon("info", 15)}
        <span>The workflow follows <strong>NIST SP 800-61 Rev. 3</strong>: report, triage, contain,
        recover, then review what to change. A personal-data flag starts a visible
        <strong>72-hour reminder</strong> for the National Privacy Commission notification decision.</span>
      </div>
    </div>`;
  };

  B.actions["filter-stage"] = function filterStage(el) {
    const stage = el.getAttribute("data-stage");
    B.ui.filters.incidentStage = B.ui.filters.incidentStage === stage ? "all" : stage;
    B.renderView();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  B.actions["clear-incident-stage"] = function clearIncidentStage() {
    B.ui.filters.incidentStage = "all";
    B.renderView();
  };

  B.actions["export-incidents"] = function exportIncidents() {
    const rows = [
      [
        "Reference",
        "Title",
        "Type",
        "Severity",
        "Stage",
        "Status",
        "Personal data",
        "Reported by",
        "Reported at",
        "Discovered at",
        "Assigned to",
        "Affected asset",
        "Closed at",
        "Review",
      ],
    ];
    [...B.state.incidents]
      .sort((a, b) => new Date(b.reportedAt) - new Date(a.reportedAt))
      .forEach((incident) => {
        const asset = B.assetById(incident.affectedAssetId);
        rows.push([
          incident.ref,
          incident.title,
          incident.type,
          B.severityLabel(incident.severity),
          B.stageMeta(incident.stage).label,
          incident.status,
          incident.personalData ? "Yes" : "No",
          B.userName(incident.reportedBy),
          B.formatDateTime(incident.reportedAt),
          B.formatDateTime(incident.discoveredAt),
          B.userName(incident.assignedTo),
          asset ? asset.name : "",
          incident.closedAt ? B.formatDateTime(incident.closedAt) : "",
          incident.review || "",
        ]);
      });
    B.downloadCSV("bantay-incident-register.csv", rows);
  };
})();
