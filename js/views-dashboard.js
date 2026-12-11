/* =========================================================
   Bantay Cyber Desk — dashboard
   ========================================================= */

(function () {
  "use strict";

  const B = window.Bantay;

  const RISK_COLORS = [
    { level: "Critical", color: "#b94335", css: "var(--critical)" },
    { level: "High", color: "#b56d23", css: "var(--high)" },
    { level: "Moderate", color: "#8b7120", css: "var(--moderate)" },
    { level: "Low", color: "#327b63", css: "var(--low)" },
  ];

  function metricCard({ label, value, unit, icon, note, tone, route }) {
    const body = `<span class="metric-top">
        <span class="metric-label">${B.esc(label)}</span>
        <span class="metric-icon">${B.icon(icon, 16)}</span>
      </span>
      <span class="metric-value">${B.esc(String(value))}${
      unit ? `<span class="unit">${B.esc(unit)}</span>` : ""
    }</span>
      <span class="metric-note">${note}</span>`;
    if (route && B.canAccess(route)) {
      return `<a class="metric-card ${tone || ""}" href="#/${route}" data-action="navigate" data-route="${route}">${body}</a>`;
    }
    return `<div class="metric-card ${tone || ""}">${body}</div>`;
  }

  function breachBanner(incident) {
    if (!incident) return "";
    const info = B.breachInfo(incident);
    return `<button class="breach-banner ${info.status === "overdue" ? "is-overdue" : ""}" data-action="open-incident" data-id="${B.esc(
      incident.id
    )}" data-countdown-at="${B.esc(incident.id)}">
      <span class="breach-banner-icon">${B.icon("clock", 18)}</span>
      <span class="breach-banner-copy">
        <span class="banner-kicker">${B.icon("lock", 11)} 72-hour privacy countdown</span>
        <strong>${B.esc(incident.ref)} · ${B.esc(incident.title)}</strong>
        <span>Personal data may be involved. The NPC notification window closes ${B.esc(
          B.formatDateTime(B.incidentDeadline(incident))
        )}.</span>
      </span>
      <span class="breach-count">
        <strong data-countdown-value>${B.esc(info.label)}</strong>
        <span data-countdown-caption>${info.status === "overdue" ? "past due" : "remaining"}</span>
      </span>
      <span class="breach-arrow">${B.icon("arrow-right", 15)}</span>
    </button>`;
  }

  B.breachBanner = breachBanner;

  function riskPostureCard() {
    const active = B.activeRisks();
    const total = active.length;
    const counts = {};
    RISK_COLORS.forEach((entry) => {
      counts[entry.level] = active.filter((risk) => B.riskLevel(B.riskScore(risk)) === entry.level).length;
    });

    let cursor = 0;
    const stops = [];
    RISK_COLORS.forEach((entry) => {
      if (!counts[entry.level]) return;
      const start = cursor;
      cursor += (counts[entry.level] / (total || 1)) * 100;
      stops.push(`${entry.css} ${start.toFixed(2)}% ${cursor.toFixed(2)}%`);
    });
    const donutBackground = statsBackground(stops);

    const legend = RISK_COLORS.map(
      (entry) => `<div class="risk-legend-row">
        <span class="legend-dot" style="--legend-color:${entry.css}"></span>
        <span>${entry.level}</span>
        <b>${counts[entry.level]}</b>
      </div>`
    ).join("");

    const priorities = B.topRisks(3);
    return `<section class="card dash-card span-7">
      <div class="card-head">
        <div>
          <h2 class="card-title">Risk posture</h2>
          <p class="card-sub">Active risks by level, scored with likelihood × impact.</p>
        </div>
        <a class="text-link" href="#/risks" data-action="navigate" data-route="risks">
          Open register ${B.icon("arrow-right", 12)}
        </a>
      </div>
      <div class="risk-posture-body">
        <div class="risk-donut-column">
          <div class="risk-donut" style="background:${donutBackground}">
            <div class="risk-donut-centre">
              <strong>${total}</strong>
              <span>${B.plural(total, "active risk")}</span>
            </div>
          </div>
          <div class="risk-legend">${legend}</div>
        </div>
        <div class="priority-panel">
          <div class="priority-panel-head">
            <strong>Needs attention</strong>
            <span>Top by score</span>
          </div>
          ${
            priorities.length
              ? priorities
                  .map((risk) => {
                    const score = B.riskScore(risk);
                    const level = B.riskLevel(score).toLowerCase();
                    const asset = B.assetById(risk.assetId);
                    return `<button class="priority-item" data-action="open-risk" data-id="${B.esc(risk.id)}">
                      <span class="priority-icon ${level}">${B.icon("shield-alert", 13)}</span>
                      <span class="priority-copy">
                        <span class="priority-title">${B.esc(risk.title)}</span>
                        <span class="priority-meta">${B.esc(asset ? asset.name : "No asset")} · ${
                      B.esc(B.riskStatusLabel(risk.status))
                    }</span>
                      </span>
                      <span class="priority-score ${level}">${score}</span>
                    </button>`;
                  })
                  .join("")
              : `<p class="card-sub" style="padding:15px 0">No active risks. The register is clear.</p>`
          }
        </div>
      </div>
    </section>`;
  }

  function statsBackground(stops) {
    return stops.length ? `conic-gradient(${stops.join(", ")})` : "#edf0e7";
  }

  function controlOverviewCard() {
    const stats = B.controlStats();
    const categories = B.controlCategoryStats().slice(0, 5);
    const overdue = B.overdueControls();
    return `<section class="card dash-card span-5">
      <div class="card-head">
        <div>
          <h2 class="card-title">Control coverage</h2>
          <p class="card-sub">Everyday safeguards from the checklist.</p>
        </div>
        <a class="text-link" href="#/controls" data-action="navigate" data-route="controls">
          Checklist ${B.icon("arrow-right", 12)}
        </a>
      </div>
      <div class="control-overview-top">
        <div class="ring-chart" style="background:conic-gradient(var(--forest-3) ${stats.coverage}%, #edf0e7 0)">
          <div class="ring-centre"><strong>${stats.coverage}</strong><span>%</span></div>
        </div>
        <div class="control-overview-copy">
          <span class="mini-eyebrow">Weighted coverage</span>
          <h3>${stats.done} of ${stats.total} controls complete</h3>
          <p>${stats.progress} in progress · ${stats.todo} to start. Smaller habits still count.</p>
        </div>
      </div>
      <div class="category-bars">
        ${categories
          .map(
            (category) => `<div class="category-bar-row">
              <div>
                <div class="category-name">${B.esc(category.name)}</div>
                <div class="progress-track"><div class="progress-fill" style="width:${category.pct}%"></div></div>
              </div>
              <div class="category-value">${category.done}/${category.total}</div>
            </div>`
          )
          .join("")}
      </div>
      <div class="overdue-strip">
        ${
          overdue.length
            ? `<div class="overdue-alert">
                ${B.icon("alert-circle", 14)}
                <span><b>${overdue.length} ${B.plural(overdue.length, "control")} overdue.</b> Start with ${B.esc(
                overdue[0].title
              )}.</span>
                <a href="#/controls" data-action="navigate" data-route="controls">Review</a>
              </div>`
            : `<div class="healthy-alert">
                ${B.icon("check-circle", 14)}
                <span>No overdue controls. Keep the routine going.</span>
              </div>`
        }
      </div>
    </section>`;
  }

  function miniIncidentList(limit) {
    const incidents = B.openIncidents()
      .sort((a, b) => {
        const diff = B.priorityRank(a.severity) - B.priorityRank(b.severity);
        return diff !== 0 ? diff : new Date(b.reportedAt) - new Date(a.reportedAt);
      })
      .slice(0, limit || 4);

    if (!incidents.length) return B.emptyState("check-circle", "No open incidents", "All reported incidents have been closed.");

    return `<div class="mini-incidents">${incidents
      .map((incident) => {
        const meta = B.stageMeta(incident.stage);
        const severity = B.severityClass(incident.severity);
        return `<button class="mini-incident" data-action="open-incident" data-id="${B.esc(incident.id)}">
          <span class="mini-incident-icon ${severity}">${B.icon(meta.icon, 15)}</span>
          <span class="mini-incident-copy">
            <span class="mini-incident-title">${B.esc(incident.title)}</span>
            <span class="mini-incident-meta">
              <span>${B.esc(incident.ref)}</span><span class="dot"></span>
              <span>${B.esc(meta.label)}</span><span class="dot"></span>
              <span>${B.esc(B.formatTime(incident.reportedAt))}</span>
            </span>
          </span>
          <span class="mini-incident-right">
            <span class="badge badge-${severity === "moderate" ? "medium" : severity}">${B.esc(
          B.severityLabel(incident.severity)
        )}</span>
            <span class="incident-time">${B.esc(B.timeAgo(incident.reportedAt))}</span>
          </span>
        </button>`;
      })
      .join("")}</div>`;
  }

  function recentIncidentsCard() {
    return `<section class="card dash-card span-7">
      <div class="card-head">
        <div>
          <h2 class="card-title">Open incidents</h2>
          <p class="card-sub">Cases that still need a decision or a hand.</p>
        </div>
        <a class="text-link" href="#/incidents" data-action="navigate" data-route="incidents">
          Incident desk ${B.icon("arrow-right", 12)}
        </a>
      </div>
      ${miniIncidentList(4)}
    </section>`;
  }

  function activityFeedCard() {
    const logs = B.state.logs.slice(0, 5);
    return `<section class="card dash-card span-5">
      <div class="card-head">
        <div>
          <h2 class="card-title">Recent activity</h2>
          <p class="card-sub">A quiet record of what changed.</p>
        </div>
        <a class="text-link" href="#/activity" data-action="navigate" data-route="activity">
          Full log ${B.icon("arrow-right", 12)}
        </a>
      </div>
      ${
        logs.length
          ? `<div class="feed">${logs
              .map(
                (entry) => `<div class="feed-item">
                  <span class="feed-icon type-${B.esc(entry.type)}">${B.icon(logIcon(entry.type), 14)}</span>
                  <div class="feed-copy">
                    <strong>${B.esc(entry.action)}</strong>
                    <span>${B.esc(B.userName(entry.userId))}${entry.detail ? ` · ${B.esc(entry.detail)}` : ""}</span>
                  </div>
                  <span class="feed-time">${B.esc(B.timeAgo(entry.at))}</span>
                </div>`
              )
              .join("")}</div>`
          : B.emptyState("activity", "No activity yet", "Changes will appear here as the team uses the desk.")
      }
    </section>`;
  }

  function logIcon(type) {
    return (
      {
        incident: "siren",
        risk: "shield-alert",
        control: "clipboard-check",
        training: "graduation",
        auth: "lock",
        settings: "settings",
      }[type] || "activity"
    );
  }

  function teamTrainingCard() {
    const team = [...B.state.users].sort(
      (a, b) => B.userTraining(b.id).pct - B.userTraining(a.id).pct
    );
    const current = B.currentUser();
    return `<section class="card dash-card team-training span-8">
      <div class="team-training-head">
        <div>
          <h3>Team awareness</h3>
          <p>Lesson completion across the whole shop.</p>
        </div>
        <a class="text-link" href="#/awareness" data-action="navigate" data-route="awareness">
          Awareness center ${B.icon("arrow-right", 12)}
        </a>
      </div>
      <div class="team-progress-list">
        ${team
          .map((user) => {
            const progress = B.userTraining(user.id);
            return `<div class="team-row ${user.id === current.id ? "is-current" : ""}">
              ${B.avatar(user, "avatar-xs")}
              <div class="team-row-name">
                <strong>${B.esc(user.name)}${user.id === current.id ? " (you)" : ""}</strong>
                <span>${B.esc(user.roleLabel)}</span>
              </div>
              <div class="progress-track"><div class="progress-fill ${progress.pct === 100 ? "green" : ""}" style="width:${progress.pct}%"></div></div>
              <div class="team-row-count">${progress.completed}/${progress.total}</div>
            </div>`;
          })
          .join("")}
      </div>
    </section>`;
  }

  function privacyTipCard() {
    return `<section class="card dash-card privacy-tip-card span-4">
      <span class="tip-lock">${B.icon("lock", 17)}</span>
      <h3>When personal data is involved, the clock starts.</h3>
      <p>
        The 72-hour reminder begins when the business first learns about a possible
        personal-data breach, not when every detail is confirmed.
      </p>
      <a class="text-link" href="#/awareness" data-action="navigate" data-route="awareness">
        Read the reporting habit ${B.icon("arrow-right", 12)}
      </a>
    </section>`;
  }

  function staffFocusCard(user) {
    const controls = B.state.controls
      .filter((control) => control.ownerId === user.id && control.status !== "done")
      .sort((a, b) => {
        const overdueDiff = Number(B.isOverdue(b)) - Number(B.isOverdue(a));
        if (overdueDiff !== 0) return overdueDiff;
        return String(a.dueDate).localeCompare(String(b.dueDate));
      })
      .slice(0, 5);

    return `<section class="card dash-card staff-focus-card span-7">
      <div class="card-head">
        <div>
          <h2 class="card-title">My priority controls</h2>
          <p class="card-sub">Small actions assigned to you. Tick one off when it is done.</p>
        </div>
        <a class="text-link" href="#/controls" data-action="navigate" data-route="controls">
          All controls ${B.icon("arrow-right", 12)}
        </a>
      </div>
      ${
        controls.length
          ? `<div class="staff-task-list">${controls
              .map(
                (control) => `<div class="staff-task">
                  <button class="staff-task-check" data-action="toggle-control" data-id="${B.esc(
                  control.id
                )}" aria-label="Mark ${B.esc(control.title)} complete">
                    ${B.icon("check", 12)}
                  </button>
                  <div class="staff-task-copy">
                    <strong>${B.esc(control.title)}</strong>
                    <span>${B.esc(control.category)} · due ${B.esc(B.dueLabel(control.dueDate))}${
                  B.isOverdue(control) ? " · overdue" : ""
                }</span>
                  </div>
                  <span class="priority-flag ${B.esc(control.priority)}">${B.esc(
                  B.capitalize(control.priority)
                )}</span>
                </div>`
              )
              .join("")}</div>`
          : B.emptyState("check-circle", "All caught up", "You have no open controls assigned right now.")
      }
    </section>`;
  }

  function personalLearningCard(user) {
    const progress = B.userTraining(user.id);
    const next = B.nextLessonFor(user.id);
    return `<section class="card dash-card personal-learning span-5">
      <div class="card-head">
        <div>
          <h2 class="card-title">Your learning path</h2>
          <p class="card-sub">Short lessons, built for a busy shift.</p>
        </div>
        <span class="badge">${progress.completed}/${progress.total}</span>
      </div>
      <div class="learning-progress-label">
        <strong>${progress.pct}%</strong>
        <span>${progress.completed} of ${progress.total} lessons completed</span>
      </div>
      <div class="progress-track"><div class="progress-fill lime" style="width:${progress.pct}%"></div></div>
      <div class="personal-learning-foot">
        <div class="next-lesson">
          <span>${progress.pct === 100 ? "Keep it fresh" : "Next lesson"}</span>
          <strong>${B.esc(next.title)}</strong>
        </div>
        <button class="btn btn-lime btn-sm" data-action="open-lesson" data-id="${B.esc(next.id)}">
          ${progress.pct === 100 ? "Review" : "Start"} ${B.icon("arrow-right", 12)}
        </button>
      </div>
    </section>`;
  }

  function staffIncidentsCard() {
    return `<section class="card dash-card span-7">
      <div class="card-head">
        <div>
          <h2 class="card-title">Incidents around the shop</h2>
          <p class="card-sub">You can report what you see and help with assigned actions.</p>
        </div>
        <a class="text-link" href="#/incidents" data-action="navigate" data-route="incidents">
          Incident desk ${B.icon("arrow-right", 12)}
        </a>
      </div>
      ${miniIncidentList(4)}
    </section>`;
  }

  B.views.dashboard = function dashboardView() {
    const user = B.currentUser();
    const manage = B.canManage();
    const incidents = B.openIncidents();
    const criticalIncidents = incidents.filter((incident) => incident.severity === "critical").length;
    const privacy = B.primaryPrivacyIncident();
    const stats = B.controlStats();
    const highRisks = B.activeRisks().filter((risk) => B.riskScore(risk) >= 10).length;
    const score = B.protectionScore();
    const band = B.protectionBand(score);
    const training = B.userTraining(user.id);
    const myControls = B.state.controls.filter((control) => control.ownerId === user.id);
    const myOpenControls = myControls.filter((control) => control.status !== "done");
    const myOverdue = myOpenControls.filter((control) => B.isOverdue(control));
    const overdue = B.overdueControls();
    const firstName = user.name.split(" ")[0];

    const metrics = manage
      ? [
          metricCard({
            label: "Protection score",
            value: score,
            unit: "/100",
            icon: "shield-check",
            tone: "tone-green",
            route: "reports",
            note: `<strong>${B.esc(band.label)}</strong> · controls, training and treatment`,
          }),
          metricCard({
            label: "Open incidents",
            value: incidents.length,
            icon: "siren",
            tone: incidents.length ? "tone-amber" : "tone-green",
            route: "incidents",
            note: privacy
              ? `<strong>${privacy.personalData ? "1 privacy clock" : "Incident open"}</strong> · ${
                  criticalIncidents || 0
                } critical`
              : `<strong>No privacy clock</strong> · ${criticalIncidents || 0} critical`,
          }),
          metricCard({
            label: "High or critical risks",
            value: highRisks,
            icon: "shield-alert",
            tone: highRisks ? "tone-red" : "tone-green",
            route: "risks",
            note: `<strong>${B.activeRisks().length} active risks</strong> · ${B.state.risks.length} in register`,
          }),
          metricCard({
            label: "Control coverage",
            value: stats.coverage,
            unit: "%",
            icon: "clipboard-check",
            tone: "tone-blue",
            route: "controls",
            note: `<strong>${stats.done} of ${stats.total} complete</strong> · ${overdue.length} overdue`,
          }),
        ]
      : [
          metricCard({
            label: "My open controls",
            value: myOpenControls.length,
            icon: "clipboard-check",
            tone: myOverdue.length ? "tone-amber" : "tone-green",
            route: "controls",
            note: myOverdue.length
              ? `<strong>${myOverdue.length} overdue</strong> · please follow up`
              : `<strong>All on track</strong> · ${myControls.length} assigned to you`,
          }),
          metricCard({
            label: "Open incidents",
            value: incidents.length,
            icon: "siren",
            tone: incidents.length ? "tone-amber" : "tone-green",
            route: "incidents",
            note: privacy
              ? `<strong>Privacy incident open</strong> · report what you see`
              : `<strong>No privacy clock</strong> · help keep it that way`,
          }),
          metricCard({
            label: "My training",
            value: training.pct,
            unit: "%",
            icon: "graduation",
            tone: "tone-blue",
            route: "awareness",
            note: `<strong>${training.completed} of ${training.total} lessons</strong> · ${B.esc(
              B.nextLessonFor(user.id).title
            )}`,
          }),
          metricCard({
            label: "Protection score",
            value: score,
            unit: "/100",
            icon: "shield",
            tone: "tone-green",
            route: "controls",
            note: `<strong>${B.esc(band.label)}</strong> · shared across the workspace`,
          }),
        ];

    return `<div class="page">
      <div class="page-head">
        <div>
          <div class="eyebrow">
            <span>${B.esc(B.todayLabel())}</span>
            <span class="dot-sep"></span>
            <span>${B.esc(B.PAGE_META.dashboard.csf)}</span>
          </div>
          <h1 class="page-title large">${B.greeting()}, <span class="serif">${B.esc(firstName)}.</span></h1>
          <p class="page-sub">
            ${
              manage
                ? "A calm, complete view of the shop's security today. Start with what needs a decision, then close one small loop."
                : "Here is what needs your attention today. Tick off a control, check an incident, or pick up your next lesson."
            }
          </p>
        </div>
        <div class="head-actions">
          <button class="btn btn-secondary" data-action="navigate" data-route="${
            manage ? "controls" : "awareness"
          }">
            ${B.icon(manage ? "clipboard-check" : "graduation", 15)}
            ${manage ? "Review checklist" : "Continue learning"}
          </button>
          <button class="btn btn-primary" data-action="report-incident">
            ${B.icon("plus", 15)} Report an incident
          </button>
        </div>
      </div>

      ${privacy ? breachBanner(privacy) : ""}

      <div class="metric-grid">${metrics.join("")}</div>

      ${
        manage
          ? `<div class="dash-grid">
              ${riskPostureCard()}
              ${controlOverviewCard()}
              ${recentIncidentsCard()}
              ${activityFeedCard()}
              ${teamTrainingCard()}
              ${privacyTipCard()}
            </div>`
          : `<div class="dash-grid">
              ${staffFocusCard(user)}
              ${personalLearningCard(user)}
              ${staffIncidentsCard()}
              ${privacyTipCard()}
            </div>`
      }
    </div>`;
  };
})();
