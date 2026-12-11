/* =========================================================
   Bantay Cyber Desk — activity monitoring
   ========================================================= */

(function () {
  "use strict";

  const B = window.Bantay;

  const TYPE_META = {
    incident: { label: "Incident", icon: "siren" },
    risk: { label: "Risk", icon: "shield-alert" },
    control: { label: "Control", icon: "clipboard-check" },
    training: { label: "Training", icon: "graduation" },
    auth: { label: "Sign-in", icon: "lock" },
    settings: { label: "Settings", icon: "settings" },
  };

  function typeMeta(type) {
    return TYPE_META[type] || { label: "Update", icon: "activity" };
  }

  function cutoffFor(period) {
    const date = new Date();
    if (period === "today") {
      date.setHours(0, 0, 0, 0);
      return date;
    }
    if (period === "week") {
      date.setDate(date.getDate() - 7);
      return date;
    }
    if (period === "month") {
      date.setDate(date.getDate() - 30);
      return date;
    }
    return null;
  }

  function filteredLogs() {
    const filters = B.ui.filters;
    const query = filters.activitySearch.trim().toLowerCase();
    const cutoff = cutoffFor(filters.activityPeriod);
    return [...B.state.logs]
      .filter((entry) => {
        if (filters.activityType !== "all" && entry.type !== filters.activityType) return false;
        if (cutoff && new Date(entry.at) < cutoff) return false;
        if (!query) return true;
        return [entry.action, entry.detail, B.userName(entry.userId), entry.entity, entry.type]
          .join(" ")
          .toLowerCase()
          .includes(query);
      })
      .sort((a, b) => new Date(b.at) - new Date(a.at));
  }

  function watchCards() {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const weekChanges = B.state.logs.filter((entry) => new Date(entry.at) >= weekAgo).length;
    const overdue = B.overdueControls();
    const incidents = B.openIncidents();
    const privacy = B.primaryPrivacyIncident();
    return `<div class="watch-grid">
      <div class="watch-card">
        <span class="watch-icon blue">${B.icon("activity", 16)}</span>
        <div class="watch-copy">
          <div class="watch-label">Changes this week</div>
          <strong>${weekChanges} workspace ${B.plural(weekChanges, "event")}</strong>
          <p>Actions by the team, kept in one place.</p>
        </div>
        <span class="watch-value blue">${weekChanges}</span>
      </div>
      <div class="watch-card">
        <span class="watch-icon amber">${B.icon("clock", 16)}</span>
        <div class="watch-copy">
          <div class="watch-label">Overdue controls</div>
          <strong>${overdue.length ? `${overdue.length} need follow-up` : "Nothing overdue"}</strong>
          <p>${overdue.length ? B.esc(overdue[0].title) : "The checklist is on schedule."}</p>
        </div>
        <span class="watch-value amber">${overdue.length}</span>
      </div>
      <div class="watch-card">
        <span class="watch-icon ${incidents.length ? "red" : ""}">${B.icon("siren", 16)}</span>
        <div class="watch-copy">
          <div class="watch-label">Open incidents</div>
          <strong>${incidents.length ? `${incidents.length} cases in the desk` : "No open cases"}</strong>
          <p>${privacy ? `Privacy clock running for ${B.esc(privacy.ref)}.` : "No personal-data clock running."}</p>
        </div>
        <span class="watch-value ${incidents.length ? "red" : ""}">${incidents.length}</span>
      </div>
    </div>`;
  }

  function groupByDay(logs) {
    const groups = [];
    const map = new Map();
    logs.forEach((entry) => {
      const key = B.localDateKey(entry.at);
      if (!map.has(key)) {
        map.set(key, {
          key,
          label: B.calendarDayLabel(entry.at),
          entries: [],
        });
        groups.push(map.get(key));
      }
      map.get(key).entries.push(entry);
    });
    return groups;
  }

  function logRows(logs) {
    return logs
      .map((entry) => {
        const meta = typeMeta(entry.type);
        return `<div class="log-row">
          <span class="log-icon type-${B.esc(entry.type)}">${B.icon(meta.icon, 14)}</span>
          <div class="log-copy">
            <div class="log-action"><strong>${B.esc(B.userName(entry.userId))}</strong> · ${B.esc(
          entry.action
        )}</div>
            <div class="log-detail">${B.esc(entry.detail || "No extra detail")}${
          entry.entity ? ` · ${B.esc(entry.entity)}` : ""
        }</div>
          </div>
          <span class="log-type">${B.esc(meta.label)}</span>
          <span class="log-time">${B.esc(B.formatTime(entry.at))}<span>${B.esc(entry.entity || "Workspace")}</span></span>
        </div>`;
      })
      .join("");
  }

  B.views.activity = function activityView() {
    const filters = B.ui.filters;
    const logs = filteredLogs();
    const groups = groupByDay(logs);
    const filtersActive =
      filters.activitySearch || filters.activityType !== "all" || filters.activityPeriod !== "all";

    return `<div class="page">
      <div class="page-head">
        <div>
          <div class="eyebrow">
            <span>Detect</span><span class="dot-sep"></span><span>Monitor</span>
            <span class="dot-sep"></span><span>Explain</span>
          </div>
          <h1 class="page-title">Activity <span class="serif">log</span></h1>
          <p class="page-sub">
            A calm, chronological record of sign-ins and changes across the workspace.
            Useful for a monthly check-in, and essential when you need to reconstruct what happened.
          </p>
        </div>
        <div class="head-actions">
          <button class="btn btn-secondary" data-action="export-activity">
            ${B.icon("download", 15)} Export CSV
          </button>
        </div>
      </div>

      ${watchCards()}

      <div class="card activity-panel">
        <div class="activity-toolbar">
          <div class="search-field">
            ${B.icon("search", 15)}
            <input class="input" type="text" placeholder="Search the log" data-filter="activitySearch" value="${B.esc(
              filters.activitySearch
            )}" aria-label="Search the activity log">
          </div>
          <div class="activity-toolbar-right">
            <select class="select toolbar-select" data-filter="activityType" aria-label="Filter by event type">
              <option value="all" ${filters.activityType === "all" ? "selected" : ""}>All event types</option>
              <option value="incident" ${filters.activityType === "incident" ? "selected" : ""}>Incidents</option>
              <option value="risk" ${filters.activityType === "risk" ? "selected" : ""}>Risks</option>
              <option value="control" ${filters.activityType === "control" ? "selected" : ""}>Controls</option>
              <option value="training" ${filters.activityType === "training" ? "selected" : ""}>Training</option>
              <option value="auth" ${filters.activityType === "auth" ? "selected" : ""}>Sign-ins</option>
              <option value="settings" ${filters.activityType === "settings" ? "selected" : ""}>Settings</option>
            </select>
            <select class="select toolbar-select" data-filter="activityPeriod" aria-label="Filter by period">
              <option value="all" ${filters.activityPeriod === "all" ? "selected" : ""}>All time</option>
              <option value="today" ${filters.activityPeriod === "today" ? "selected" : ""}>Today</option>
              <option value="week" ${filters.activityPeriod === "week" ? "selected" : ""}>Last 7 days</option>
              <option value="month" ${filters.activityPeriod === "month" ? "selected" : ""}>Last 30 days</option>
            </select>
            ${
              filtersActive
                ? `<button class="btn btn-ghost btn-sm" data-action="clear-activity-filters">Clear</button>`
                : ""
            }
          </div>
        </div>
        ${
          groups.length
            ? groups
                .map(
                  (group) => `<div class="log-day">${B.esc(group.label)}</div>${logRows(group.entries)}`
                )
                .join("")
            : B.emptyState(
                "activity",
                "No events match",
                "Try a different search, event type or time period."
              )
        }
        <div class="control-summary-line">${logs.length} ${B.plural(logs.length, "event")} shown · newest first</div>
      </div>

      <div class="audit-note">
        ${B.icon("info", 13)}
        <span>This is a demonstration log kept in your browser. A production version would draw from
        sign-in records, device alerts and application events. It is a monitoring aid, not a
        forensic record or a legal audit trail.</span>
      </div>
    </div>`;
  };

  B.actions["clear-activity-filters"] = function clearActivityFilters() {
    B.ui.filters.activitySearch = "";
    B.ui.filters.activityType = "all";
    B.ui.filters.activityPeriod = "all";
    B.renderView();
  };

  B.actions["export-activity"] = function exportActivity() {
    const rows = [["Timestamp", "Event type", "Action", "Detail", "Person", "Entity"]];
    filteredLogs().forEach((entry) => {
      rows.push([
        B.formatDateTime(entry.at),
        typeMeta(entry.type).label,
        entry.action,
        entry.detail,
        B.userName(entry.userId),
        entry.entity,
      ]);
    });
    B.downloadCSV("bantay-activity-log.csv", rows);
  };
})();
