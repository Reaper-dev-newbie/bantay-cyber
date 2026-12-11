/* =========================================================
   Bantay Cyber Desk — incident reporting & workflow
   ========================================================= */

(function () {
  "use strict";

  const B = window.Bantay;
  if (!B) return;

  const STAGE_ORDER = ["report", "triage", "contain", "recover", "review"];

  const INCIDENT_TYPES = [
    "Phishing or suspicious message",
    "Unauthorized access",
    "Ransomware or malware",
    "Accidental disclosure",
    "Lost or stolen device",
    "Device or account problem",
    "Online page or account takeover",
    "Other concern",
  ];

  function option(value, label, selected) {
    return `<option value="${B.esc(value)}" ${
      String(selected) === String(value) ? "selected" : ""
    }>${B.esc(label)}</option>`;
  }

  function userOptions(selected) {
    return B.state.users
      .map((user) => option(user.id, `${user.name} · ${user.roleLabel}`, selected))
      .join("");
  }

  function findAction(actionId) {
    for (const incident of B.state.incidents) {
      const action = (incident.actions || []).find((entry) => entry.id === actionId);
      if (action) return { incident, action };
    }
    return null;
  }

  function addTimeline(incident, type, text, userId) {
    incident.timeline = incident.timeline || [];
    incident.timeline.push({
      id: B.uid("tl"),
      at: new Date().toISOString(),
      type,
      text,
      userId: userId || (B.currentUser() ? B.currentUser().id : null),
    });
  }

  function closeButton() {
    return `<button type="button" class="drawer-close" data-action="close-overlay" aria-label="Close">${B.icon(
      "x",
      15
    )}</button>`;
  }

  /* ——— Report form ————————————————————————— */

  B.overlayRenderers["incident-report"] = function incidentReportOverlay() {
    const user = B.currentUser();
    const owner = B.owner();
    const defaultAssignee = user.role === "staff" && owner ? owner.id : user.id;
    return `<div class="drawer-scrim" data-action="close-overlay"></div>
    <aside class="drawer" role="dialog" aria-modal="true" aria-label="Report an incident">
      <form class="drawer-form" data-form="incident-report">
        <header class="drawer-head">
          <div class="drawer-head-copy">
            <div class="drawer-kicker">${B.icon("siren", 12)} Incident desk · report early</div>
            <h2 class="drawer-title">Report an incident</h2>
            <p class="drawer-sub">You do not need to know exactly what happened. Start with what
            you saw and when you noticed it. A fast, imperfect report is more useful than a
            perfect report that arrives too late.</p>
          </div>
          ${closeButton()}
        </header>
        <div class="drawer-body">
          <div class="form-grid">
            <div class="field field-full">
              <label for="incident-title">What happened?</label>
              <input class="input" id="incident-title" name="title" type="text" required
                maxlength="160" placeholder="For example: Suspicious sign-in to the business email">
            </div>
            <div class="field">
              <label for="incident-type">What kind of problem is it?</label>
              <select class="select" id="incident-type" name="type">
                ${INCIDENT_TYPES.map((type) => option(type, type, INCIDENT_TYPES[0])).join("")}
              </select>
            </div>
            <div class="field">
              <label for="incident-severity">How serious does it feel?</label>
              <select class="select" id="incident-severity" name="severity">
                ${option("low", "Low · minor or contained", "medium")}
                ${option("medium", "Medium · needs a look soon", "medium")}
                ${option("high", "High · likely harm or data exposure", "medium")}
                ${option("critical", "Critical · shop stopped or data exposed", "medium")}
              </select>
              <span class="severity-help">The owner or manager can change this during triage.</span>
            </div>
            <div class="field">
              <label for="incident-discovered">When did you notice it?</label>
              <input class="input" id="incident-discovered" name="discoveredAt" type="datetime-local"
                value="${B.esc(B.localDateTimeValue())}" required>
              <span class="severity-help">The 72-hour privacy clock starts from this moment when
              personal data may be involved.</span>
            </div>
            <div class="field">
              <label for="incident-asset">Affected asset</label>
              <select class="select" id="incident-asset" name="affectedAssetId">
                <option value="">Not sure yet</option>
                ${B.state.assets.map((asset) => option(asset.id, asset.name, "")).join("")}
              </select>
            </div>
            <div class="field field-full">
              <label for="incident-description">Describe what you saw</label>
              <textarea class="textarea" id="incident-description" name="description" rows="4"
                required maxlength="1200"
                placeholder="What messages appeared, which device or account was involved, and who else might need to know? Do not delete or forward suspicious content."
                aria-label="Incident description"></textarea>
            </div>
            <div class="field field-full">
              <label class="checkbox-line">
                <input type="checkbox" name="personalData">
                <span>Customer or staff personal data may be involved. <strong>Start the 72-hour
                privacy reminder.</strong></span>
              </label>
            </div>
            <div class="field field-full">
              <div class="personal-data-note">
                ${B.icon("lock", 14)}
                <span>Personal data includes names, mobile numbers, addresses, payment details,
                order histories, payroll records and anything that can identify a person. Flag it
                when you are unsure — the assessment can refine it later.</span>
              </div>
            </div>
            ${
              B.canManage()
                ? `<div class="field field-full">
                    <label for="incident-assignee">Who will lead the response?</label>
                    <select class="select" id="incident-assignee" name="assignedTo">
                      ${userOptions(defaultAssignee)}
                    </select>
                  </div>`
                : `<input type="hidden" name="assignedTo" value="${B.esc(defaultAssignee)}">`
            }
          </div>

          <div class="inline-note">
            ${B.icon("shield", 14)}
            <span><strong>First moves.</strong> If a device is lost, sign it out of business accounts.
            If files are locked, disconnect the device from Wi-Fi and the network cable. Keep the
            evidence and tell the owner or manager.</span>
          </div>
        </div>
        <footer class="drawer-foot">
          <span class="foot-hint">Recorded in the activity log</span>
          <div class="drawer-foot-right">
            <button type="button" class="btn btn-ghost" data-action="close-overlay">Cancel</button>
            <button type="submit" class="btn btn-primary">${B.icon("siren", 14)} Report incident</button>
          </div>
        </footer>
      </form>
    </aside>`;
  };

  B.actions["report-incident"] = function reportIncident() {
    B.openOverlay("incident-report");
  };

  B.forms["incident-report"] = function saveIncidentReport(form) {
    const value = (name) => form.elements.namedItem(name);
    const user = B.currentUser();
    const title = value("title").value.trim();
    const description = value("description").value.trim();
    if (title.length < 3) {
      B.toast("Please give the incident a short title.", "error");
      return;
    }
    if (description.length < 10) {
      B.toast("Add a sentence or two about what you saw.", "error");
      return;
    }
    const discoveredValue = value("discoveredAt").value;
    const discoveredDate = discoveredValue ? new Date(discoveredValue) : new Date();
    if (Number.isNaN(discoveredDate.getTime())) {
      B.toast("Please check the time you noticed the incident.", "error");
      return;
    }
    if (discoveredDate.getTime() > Date.now() + 5 * 60 * 1000) {
      B.toast("The time noticed cannot be in the future.", "error");
      return;
    }
    const personalData = Boolean(value("personalData").checked);
    const assignedTo = value("assignedTo").value || B.owner().id;
    const severity = value("severity").value;
    const now = new Date().toISOString();
    const ref = B.nextIncidentRef();
    const assignee = B.userById(assignedTo) || B.owner();
    const incident = {
      id: B.uid("i"),
      ref,
      title,
      description,
      type: value("type").value,
      severity,
      stage: "report",
      status: "open",
      personalData,
      reportedBy: user.id,
      reportedAt: now,
      discoveredAt: discoveredDate.toISOString(),
      affectedAssetId: value("affectedAssetId").value || null,
      assignedTo: assignee ? assignee.id : user.id,
      closedAt: null,
      actions: [],
      notifications: {
        assessed: false,
        npcNotified: false,
        noNotificationRequired: false,
        affectedNotified: false,
        npcNotifiedAt: null,
      },
      review: "",
      timeline: [
        {
          id: B.uid("tl"),
          at: now,
          type: "report",
          text: `Incident reported by ${user.name} and assigned to ${
            assignee ? assignee.name : user.name
          }.`,
          userId: user.id,
        },
      ],
    };
    if (personalData) {
      incident.timeline.push({
        id: B.uid("tl"),
        at: now,
        type: "personal",
        text: "Possible personal-data involvement flagged. The 72-hour reminder was started.",
        userId: user.id,
      });
    }
    B.state.incidents.unshift(incident);
    B.log(
      "incident",
      "Reported an incident",
      `${ref} · ${title} · ${B.severityLabel(severity)}`,
      "Incident"
    );
    B.ui.filters.incidentStage = "all";
    B.ui.filters.incidentSeverity = "all";
    B.ui.filters.incidentSearch = "";
    B.ui.overlay = null;
    B.save();
    B.navigate("incidents");
    B.toast(`Incident ${ref} reported. Keep the evidence and watch the case.`);
    window.setTimeout(() => {
      if (B.incidentById(incident.id)) B.openOverlay("incident", { id: incident.id });
    }, 80);
  };

  /* ——— Detail drawer ————————————————————————— */

  function notifyRow(incident, key, title, description, done, manage) {
    return `<button type="button" class="notify-item ${done ? "done" : ""}" data-action="toggle-notification"
      data-key="${B.esc(key)}" data-id="${B.esc(incident.id)}" ${manage ? "" : "disabled"}
      style="${manage ? "" : "cursor:default"}">
      <span class="notify-check">${done ? B.icon("check", 10) : ""}</span>
      <span class="notify-copy">
        <strong>${B.esc(title)}</strong>
        <span>${B.esc(description)}</span>
      </span>
    </button>`;
  }

  function privacyPanel(incident, manage, closed) {
    if (!incident.personalData) {
      return `<div class="incident-drawer-hint">
        ${B.icon("lock", 14)}
        <span>If customer or staff personal data may be involved, flag it below to start the
        72-hour reminder.${
          manage && !closed
            ? ` <button type="button" class="text-link" data-action="toggle-personal-data" data-id="${B.esc(
                incident.id
              )}">Flag possible personal data</button>`
            : ""
        }</span>
      </div>`;
    }

    const info = B.breachInfo(incident);
    const notifications = incident.notifications || {};
    const notified = Boolean(notifications.npcNotified);
    const assessed = Boolean(notifications.assessed);
    const notRequired = Boolean(notifications.noNotificationRequired);
    const statusClass =
      notified || notRequired
        ? "is-notified"
        : info.status === "overdue"
        ? "is-overdue"
        : "";

    const panel = `<div class="breach-panel ${statusClass}" data-countdown-at="${B.esc(incident.id)}">
      <span class="breach-panel-icon">${B.icon(
        notified || notRequired ? "check-circle" : "clock",
        17
      )}</span>
      <div class="breach-panel-copy">
        <div class="label">72-hour privacy clock · RA 10173</div>
        <strong>${
          notified
            ? "NPC notification recorded"
            : notRequired
            ? "No NPC notification required"
            : closed && assessed
            ? "Personal-data review recorded"
            : closed
            ? "Privacy decision not recorded"
            : "Possible personal-data breach"
        }</strong>
        <p>${
          notified
            ? `Recorded ${B.esc(B.formatDateTime(notifications.npcNotifiedAt))}. Keep evidence of what was sent and to whom.`
            : notRequired
            ? "The assessment recorded that this incident is not notifiable under RA 10173. Keep the reason in the post-incident review."
            : closed && assessed
            ? "The case is closed. The notification decision and affected-person steps remain in the record."
            : closed
            ? "This case was closed before the personal-data assessment was recorded. Reopen it to finish the notification decision."
            : `The NPC notification window closes ${B.esc(
                B.formatDateTime(B.incidentDeadline(incident))
              )}. Decide what is required, then record it.`
        }</p>
      </div>
      <div class="breach-panel-time" data-countdown-value>${
        closed && !assessed
          ? "Not recorded"
          : notified
          ? "Notified"
          : notRequired
          ? "Not required"
          : info.label
      }</div>
    </div>`;

    const checklist =
      manage && !closed
        ? `<div class="notify-list" style="margin-top:9px">
            ${notifyRow(
              incident,
              "assessed",
              "Assess the personal-data impact",
              "Confirm what data, who is affected and whether notification is required.",
              Boolean(notifications.assessed),
              manage
            )}
            ${notifyRow(
              incident,
              "npcNotified",
              "Notify the National Privacy Commission when required",
              "Record when the notification is sent. The clock stops once this is ticked.",
              Boolean(notifications.npcNotified),
              manage
            )}
            ${notifyRow(
              incident,
              "noNotificationRequired",
              "No NPC notification required",
              "Use this when the assessment confirms the incident is not notifiable.",
              Boolean(notifications.noNotificationRequired),
              manage
            )}
            ${notifyRow(
              incident,
              "affectedNotified",
              "Inform affected individuals",
              "Use clear language: what happened, what it means, and what they can do.",
              Boolean(notifications.affectedNotified),
              manage
            )}
          </div>
          <div class="review-save-row">
            <span class="field-inline-hint">Flagged as possible personal data</span>
            <button type="button" class="text-link" data-action="toggle-personal-data" data-id="${B.esc(
              incident.id
            )}">Remove flag</button>
          </div>`
        : !closed && !notified && !notRequired
        ? `<div class="incident-drawer-hint" style="margin-top:9px">${B.icon(
            "info",
            14
          )}<span>The owner or manager will record the notification decision here.</span></div>`
        : "";

    return panel + checklist;
  }

  function timelineMarkup(incident) {
    const items = [...(incident.timeline || [])].sort((a, b) => new Date(a.at) - new Date(b.at));
    if (!items.length) {
      return `<div class="inline-note">${B.icon(
        "activity",
        14
      )}<span>No timeline entries yet.</span></div>`;
    }
    return `<div class="timeline">${items
      .map((item, index) => {
        const latest = index === items.length - 1;
        return `<div class="timeline-item ${latest ? "latest" : ""}">
          <span class="timeline-dot"></span>
          <div class="timeline-copy">
            <strong>${B.esc(B.userName(item.userId))}</strong> ${B.esc(item.text)}
            <div class="timeline-meta">${B.esc(B.formatDateTime(item.at))}</div>
          </div>
        </div>`;
      })
      .join("")}</div>`;
  }

  B.overlayRenderers.incident = function incidentOverlay(payload) {
    const incident = payload && payload.id ? B.incidentById(payload.id) : null;
    if (!incident) return "";
    const manage = B.canManage();
    const user = B.currentUser();
    const closed = incident.status === "closed";
    const stage = B.stageMeta(incident.stage);
    const severity = B.severityClass(incident.severity);
    const asset = B.assetById(incident.affectedAssetId);
    const assignee = B.userById(incident.assignedTo);
    const currentIndex = closed ? STAGE_ORDER.length : STAGE_ORDER.indexOf(incident.stage);
    const nextStage = B.nextStage(incident.stage);
    const actions = incident.actions || [];
    const doneActions = actions.filter((action) => action.done).length;
    const notifications = incident.notifications || {};

    const steps = STAGE_ORDER.map((key, index) => {
      const meta = B.stageMeta(key);
      const done = closed || index < currentIndex;
      const active = !closed && index === currentIndex;
      return `<div class="workflow-step ${done ? "done" : ""} ${active ? "active" : ""}">
        <span class="workflow-dot">${done ? B.icon("check", 10) : meta.number}</span>
        <span>${B.esc(meta.label)}</span>
      </div>`;
    }).join("");

    const actionRows = actions.length
      ? actions
          .map((action) => {
            const canToggle = manage || action.ownerId === user.id;
            return `<div class="action-item">
              <button type="button" class="action-check ${action.done ? "done" : ""}"
                data-action="toggle-incident-action" data-id="${B.esc(action.id)}"
                ${canToggle && !closed ? "" : "disabled"}
                aria-label="${action.done ? "Mark action as not done" : "Mark action as done"}">
                ${action.done ? B.icon("check", 10) : ""}
              </button>
              <div class="action-copy ${action.done ? "done" : ""}">
                <span>${B.esc(action.text)}</span>
                <small>${B.esc(B.userName(action.ownerId))} · ${
              action.done ? "Completed" : `Due ${B.esc(B.dueLabel(action.dueDate))}`
            }</small>
              </div>
            </div>`;
          })
          .join("")
      : `<div class="inline-note">${B.icon(
          "clipboard-check",
          14
        )}<span>No response actions yet. Add the next concrete step below.</span></div>`;

    const footerAction =
      manage && !closed
        ? incident.stage === "review"
          ? `<button type="button" class="btn btn-primary" data-action="close-incident" data-id="${B.esc(
              incident.id
            )}">${B.icon("check-circle", 14)} Close incident</button>`
          : `<button type="button" class="btn btn-primary" data-action="advance-incident" data-id="${B.esc(
              incident.id
            )}">${B.icon("arrow-right", 14)} Move to ${B.esc(
              B.stageMeta(nextStage).longLabel
            )}</button>`
        : manage && closed
        ? `<button type="button" class="btn btn-secondary" data-action="reopen-incident" data-id="${B.esc(
            incident.id
          )}">${B.icon("refresh", 14)} Reopen case</button>`
        : `<span class="foot-hint">${
            closed ? "Case closed" : "The owner or manager moves the workflow"
          }</span>`;

    return `<div class="drawer-scrim" data-action="close-overlay"></div>
    <aside class="drawer wide" role="dialog" aria-modal="true" aria-label="Incident detail">
      <div class="drawer-form">
        <header class="drawer-head">
          <div class="drawer-head-copy">
            <div class="drawer-kicker">${B.icon("siren", 12)} ${B.esc(incident.ref)} · ${
      closed ? "closed case" : "incident desk"
    }</div>
            <h2 class="drawer-title">${B.esc(incident.title)}</h2>
            <p class="drawer-sub">${B.esc(
              incident.type
            )} · reported ${B.esc(B.formatDateTime(incident.reportedAt))}</p>
            <div class="drawer-badges">
              <span class="badge badge-${severity}">${B.esc(
      B.severityLabel(incident.severity)
    )}</span>
              <span class="badge badge-neutral" style="color:${stage.color};background:${stage.soft}">
                <span class="dot" style="background:${stage.color}"></span>${B.esc(stage.label)}
              </span>
              ${
                closed
                  ? ""
                  : `<span class="badge badge-lime-soft">Open</span>`
              }
              ${
                incident.personalData
                  ? `<span class="badge badge-amber">${B.icon("lock", 10)} Possible personal data</span>`
                  : ""
              }
            </div>
          </div>
          ${closeButton()}
        </header>
        <div class="drawer-body">
          ${privacyPanel(incident, manage, closed)}

          <div class="workflow-block">
            <div class="workflow-label">Response workflow <span>${
              closed ? "Complete" : "NIST SP 800-61r3"
            }</span></div>
            <div class="workflow-steps">${steps}</div>
          </div>

          <p class="card-sub" style="font-size:11px;color:var(--ink-soft)">${B.esc(
            incident.description
          )}</p>

          <div class="incident-detail-grid">
            <div class="detail-item">
              <div class="detail-label">Reported by</div>
              <div class="detail-value">${B.avatar(
                B.userById(incident.reportedBy),
                "avatar-xs"
              )} ${B.esc(B.userName(incident.reportedBy))}</div>
            </div>
            <div class="detail-item">
              <div class="detail-label">Reported at</div>
              <div class="detail-value muted">${B.esc(B.formatDateTime(incident.reportedAt))}</div>
            </div>
            <div class="detail-item">
              <div class="detail-label">Discovered at</div>
              <div class="detail-value muted">${B.esc(B.formatDateTime(incident.discoveredAt))}</div>
            </div>
            <div class="detail-item">
              <div class="detail-label">Assigned to</div>
              <div class="detail-value">
                ${
                  manage && !closed
                    ? `<select class="select" style="height:29px;font-size:9.5px;padding:0 24px 0 7px;background-position:right 6px center;max-width:190px"
                        data-change="incident-assignee" data-id="${B.esc(incident.id)}"
                        aria-label="Assigned team member">${userOptions(incident.assignedTo)}</select>`
                    : `${B.avatar(assignee, "avatar-xs")} ${B.esc(
                        assignee ? assignee.name : "Unassigned"
                      )}`
                }
              </div>
            </div>
            <div class="detail-item">
              <div class="detail-label">Affected asset</div>
              <div class="detail-value ${asset ? "" : "muted"}">${
      asset ? B.esc(asset.name) : "Not identified yet"
    }</div>
            </div>
            <div class="detail-item">
              <div class="detail-label">Severity</div>
              <div class="detail-value">
                ${
                  manage && !closed
                    ? `<select class="select" style="height:29px;font-size:9.5px;padding:0 24px 0 7px;background-position:right 6px center;max-width:150px"
                        data-change="incident-severity" data-id="${B.esc(incident.id)}"
                        aria-label="Incident severity">
                        ${option("low", "Low", incident.severity)}
                        ${option("medium", "Medium", incident.severity)}
                        ${option("high", "High", incident.severity)}
                        ${option("critical", "Critical", incident.severity)}
                      </select>`
                    : `<span class="badge badge-${severity}">${B.esc(
                        B.severityLabel(incident.severity)
                      )}</span>`
                }
              </div>
            </div>
            ${
              closed
                ? `<div class="detail-item">
                    <div class="detail-label">Closed at</div>
                    <div class="detail-value muted">${B.esc(B.formatDateTime(incident.closedAt))}</div>
                  </div>
                  <div class="detail-item">
                    <div class="detail-label">Personal-data review</div>
                    <div class="detail-value muted">${
                      notifications.npcNotified
                        ? "NPC notified"
                        : notifications.noNotificationRequired
                        ? "Not notifiable · decision recorded"
                        : notifications.assessed
                        ? "Assessed · notification not recorded"
                        : "Not recorded"
                    }</div>
                  </div>`
                : ""
            }
          </div>

          <div class="drawer-section">
            <div class="drawer-section-head">
              <h3>Response actions <span>${doneActions}/${actions.length}</span></h3>
              <span class="field-inline-hint">${
                actions.length ? `${doneActions} completed` : "Add the next step"
              }</span>
            </div>
            <div class="action-list">${actionRows}</div>
            ${
              manage && !closed
                ? `<form class="action-form" data-form="incident-action" data-id="${B.esc(incident.id)}">
                    <input class="input" type="text" name="text" required maxlength="180"
                      placeholder="Add a concrete response step" aria-label="New response action">
                    <select class="select" name="ownerId" aria-label="Action owner">${userOptions(
                      incident.assignedTo
                    )}</select>
                    <button type="submit" class="action-add-btn" aria-label="Add action">${B.icon(
                      "plus",
                      15
                    )}</button>
                  </form>`
                : ""
            }
          </div>

          <div class="drawer-section">
            <div class="drawer-section-head">
              <h3>Post-incident review</h3>
              <span class="field-inline-hint">${incident.review ? "Saved" : "Not started"}</span>
            </div>
            <form data-form="incident-review" data-id="${B.esc(incident.id)}">
              <div class="review-box">
                <textarea class="textarea" name="review" rows="4" maxlength="1600"
                  placeholder="What happened, what worked, and what should change next time?"
                  aria-label="Post-incident review" ${manage && !closed ? "" : "disabled"}>${B.esc(
      incident.review || ""
    )}</textarea>
              </div>
              <div class="review-save-row">
                <span>${
                  closed
                    ? "The review stays with the closed case."
                    : incident.review
                    ? "You can keep refining this note."
                    : "A short, honest note is enough."
                }</span>
                ${
                  manage && !closed
                    ? `<button type="submit" class="btn btn-secondary btn-sm">Save review</button>`
                    : ""
                }
              </div>
            </form>
          </div>

          <div class="drawer-section">
            <div class="drawer-section-head">
              <h3>Timeline <span>${(incident.timeline || []).length}</span></h3>
              <span class="field-inline-hint">Newest entry highlighted</span>
            </div>
            ${timelineMarkup(incident)}
          </div>

          <div class="incident-drawer-hint">
            ${B.icon("info", 14)}
            <span>This case is kept in the demo workspace. The 72-hour reminder supports a
            decision and is not legal advice. Record the assessment and the actions taken.</span>
          </div>
        </div>
        <footer class="drawer-foot">
          ${footerAction}
          <div class="drawer-foot-right">
            <button type="button" class="btn btn-ghost" data-action="close-overlay">Close</button>
          </div>
        </footer>
      </div>
    </aside>`;
  };

  B.actions["open-incident"] = function openIncident(el) {
    const id = el.getAttribute("data-id");
    if (!B.incidentById(id)) {
      B.toast("That incident could not be found.", "error");
      return;
    }
    B.openOverlay("incident", { id });
  };

  B.changes["incident-assignee"] = function changeAssignee(el) {
    const incident = B.incidentById(el.getAttribute("data-id"));
    if (!incident) return;
    if (!B.canManage() || incident.status === "closed") {
      B.toast("The workflow is read-only for this profile.", "error");
      B.renderOverlay();
      return;
    }
    const user = B.userById(el.value);
    if (!user) return;
    incident.assignedTo = user.id;
    addTimeline(incident, "triage", `Case reassigned to ${user.name}.`);
    B.log("incident", "Reassigned an incident", `${incident.ref} · ${user.name}`, "Incident");
    B.commit();
    B.toast(`Case assigned to ${user.name}.`);
  };

  B.changes["incident-severity"] = function changeSeverity(el) {
    const incident = B.incidentById(el.getAttribute("data-id"));
    if (!incident) return;
    if (!B.canManage() || incident.status === "closed") {
      B.toast("The workflow is read-only for this profile.", "error");
      B.renderOverlay();
      return;
    }
    const value = el.value;
    if (!["low", "medium", "high", "critical"].includes(value)) return;
    incident.severity = value;
    addTimeline(incident, "triage", `Severity changed to ${B.severityLabel(value)}.`);
    B.log(
      "incident",
      "Changed incident severity",
      `${incident.ref} · ${B.severityLabel(value)}`,
      "Incident"
    );
    B.commit();
    B.toast(`Severity set to ${B.severityLabel(value)}.`);
  };

  B.actions["advance-incident"] = function advanceIncident(el) {
    const incident = B.incidentById(el.getAttribute("data-id"));
    if (!incident) return;
    if (!B.canManage() || incident.status === "closed") {
      B.toast("Only the owner or manager can move this case.", "error");
      return;
    }
    const next = B.nextStage(incident.stage);
    if (next === "closed") {
      B.actions["close-incident"](el);
      return;
    }
    incident.stage = next;
    addTimeline(incident, next, `Moved to ${B.stageMeta(next).longLabel}.`);
    B.log(
      "incident",
      `Moved an incident to ${B.stageMeta(next).longLabel}`,
      `${incident.ref} · ${incident.title}`,
      "Incident"
    );
    B.commit();
    B.toast(`Case moved to ${B.stageMeta(next).longLabel}.`);
  };

  function requestCloseIncident(el) {
    const incident = B.incidentById(el.getAttribute("data-id"));
    if (!incident) return;
    if (!B.canManage()) {
      B.toast("Only the owner or manager can close a case.", "error");
      return;
    }
    if (incident.status === "closed") return;
    if (incident.stage !== "review") {
      B.toast("Move the case to Review before closing it.", "error");
      return;
    }
    if (!String(incident.review || "").trim()) {
      B.toast("Save a short post-incident review before closing the case.", "error");
      return;
    }
    if (
      incident.personalData &&
      !(
        incident.notifications &&
        (incident.notifications.npcNotified || incident.notifications.noNotificationRequired)
      )
    ) {
      B.toast(
        "Record the NPC notification or mark it as not required before closing this case.",
        "error"
      );
      return;
    }
    B.askConfirm({
      title: "Close this incident?",
      message: `“${incident.ref} · ${incident.title}” will move to Closed. Its timeline, actions and review stay in the register.`,
      confirmLabel: "Close incident",
      onCancel() {
        B.openOverlay("incident", { id: incident.id });
      },
      onConfirm() {
        incident.stage = "closed";
        incident.status = "closed";
        incident.closedAt = new Date().toISOString();
        addTimeline(incident, "close", "Incident closed after the post-incident review.");
        B.log("incident", "Closed an incident", `${incident.ref} · ${incident.title}`, "Incident");
        B.save();
        B.render();
        B.renderOverlay();
        B.toast("Incident closed. The review stays with the case.");
        B.openOverlay("incident", { id: incident.id });
      },
    });
  }

  B.actions["close-incident"] = requestCloseIncident;

  B.actions["reopen-incident"] = function reopenIncident(el) {
    const incident = B.incidentById(el.getAttribute("data-id"));
    if (!incident) return;
    if (!B.canManage()) {
      B.toast("Only the owner or manager can reopen a case.", "error");
      return;
    }
    B.askConfirm({
      title: "Reopen this case?",
      message: `“${incident.ref} · ${incident.title}” will return to Review so the team can finish any remaining work.`,
      confirmLabel: "Reopen case",
      onCancel() {
        B.openOverlay("incident", { id: incident.id });
      },
      onConfirm() {
        incident.status = "open";
        incident.stage = "review";
        incident.closedAt = null;
        addTimeline(incident, "review", "Case reopened at the Review stage.");
        B.log("incident", "Reopened an incident", `${incident.ref} · ${incident.title}`, "Incident");
        B.save();
        B.render();
        B.renderOverlay();
        B.toast("Case reopened at the Review stage.");
        B.openOverlay("incident", { id: incident.id });
      },
    });
  };

  B.actions["toggle-incident-action"] = function toggleIncidentAction(el) {
    const found = findAction(el.getAttribute("data-id"));
    if (!found) return;
    const { incident, action } = found;
    const user = B.currentUser();
    if (incident.status === "closed") {
      B.toast("This case is closed. Reopen it to change response actions.", "error");
      return;
    }
    if (!B.canManage() && action.ownerId !== user.id) {
      B.toast("You can complete the response actions assigned to you.", "error");
      return;
    }
    action.done = !action.done;
    addTimeline(
      incident,
      action.done ? "contain" : "triage",
      `${action.done ? "Completed" : "Reopened"} response action: ${action.text}`
    );
    B.log(
      "incident",
      action.done ? "Completed a response action" : "Reopened a response action",
      `${incident.ref} · ${action.text}`,
      "Incident"
    );
    B.commit();
    B.toast(action.done ? "Response action completed." : "Response action reopened.");
  };

  B.forms["incident-action"] = function addIncidentAction(form) {
    const incident = B.incidentById(form.getAttribute("data-id"));
    if (!incident) return;
    if (!B.canManage() || incident.status === "closed") {
      B.toast("Only the owner or manager can add a response action.", "error");
      return;
    }
    const value = (name) => form.elements.namedItem(name);
    const text = value("text").value.trim();
    if (text.length < 3) {
      B.toast("Describe the next response step first.", "error");
      return;
    }
    incident.actions = incident.actions || [];
    incident.actions.push({
      id: B.uid("act"),
      text,
      ownerId: value("ownerId").value,
      dueDate: B.todayKey(),
      done: false,
    });
    addTimeline(incident, "contain", `Added response action: ${text}`);
    B.log("incident", "Added a response action", `${incident.ref} · ${text}`, "Incident");
    B.commit();
    B.toast("Response action added.");
  };

  B.actions["toggle-notification"] = function toggleNotification(el) {
    const incident = B.incidentById(el.getAttribute("data-id"));
    if (!incident) return;
    if (!B.canManage() || incident.status === "closed") {
      B.toast("Only the owner or manager can update the notification steps.", "error");
      return;
    }
    const key = el.getAttribute("data-key");
    if (!["assessed", "npcNotified", "noNotificationRequired", "affectedNotified"].includes(key)) {
      return;
    }
    if (!incident.personalData) {
      B.toast("Flag possible personal data before recording notification steps.", "error");
      return;
    }
    incident.notifications = incident.notifications || {};
    const next = !incident.notifications[key];
    incident.notifications[key] = next;
    if (next && (key === "npcNotified" || key === "noNotificationRequired" || key === "affectedNotified")) {
      incident.notifications.assessed = true;
    }
    if (key === "npcNotified") {
      incident.notifications.npcNotifiedAt = next ? new Date().toISOString() : null;
      if (next) incident.notifications.noNotificationRequired = false;
      addTimeline(
        incident,
        "notify",
        next
          ? "NPC notification recorded. The 72-hour clock is marked as notified."
          : "NPC notification status cleared."
      );
    } else if (key === "noNotificationRequired") {
      if (next) {
        incident.notifications.npcNotified = false;
        incident.notifications.npcNotifiedAt = null;
      }
      addTimeline(
        incident,
        "notify",
        next
          ? "Assessment recorded that no NPC notification is required."
          : "No-notification decision cleared."
      );
    } else if (key === "assessed") {
      addTimeline(
        incident,
        "personal",
        next
          ? "Personal-data impact assessment recorded."
          : "Personal-data assessment marked as not yet done."
      );
    } else {
      addTimeline(
        incident,
        "notify",
        next
          ? "Affected individuals recorded as informed."
          : "Affected-individual notification marked as not yet done."
      );
    }
    B.log(
      "incident",
      "Updated a breach notification step",
      `${incident.ref} · ${key}`,
      "Incident"
    );
    B.commit();
    if (key === "noNotificationRequired") {
      B.toast(next ? "No-notification decision recorded." : "No-notification decision cleared.");
    } else {
      B.toast(next ? "Notification step recorded." : "Notification step reopened.");
    }
  };

  B.actions["toggle-personal-data"] = function togglePersonalData(el) {
    const incident = B.incidentById(el.getAttribute("data-id"));
    if (!incident) return;
    if (!B.canManage() || incident.status === "closed") {
      B.toast("Only the owner or manager can change the privacy flag.", "error");
      return;
    }
    if (!incident.personalData) {
      incident.personalData = true;
      incident.notifications = {
        assessed: false,
        npcNotified: false,
        noNotificationRequired: false,
        affectedNotified: false,
        npcNotifiedAt: null,
      };
      addTimeline(
        incident,
        "personal",
        "Possible personal-data involvement flagged. The 72-hour reminder was started."
      );
      B.log("incident", "Flagged possible personal data", `${incident.ref} · ${incident.title}`, "Incident");
      B.commit();
      B.toast("Personal-data flag added. The 72-hour reminder is running.");
      return;
    }
    B.askConfirm({
      title: "Remove the personal-data flag?",
      message:
        "The 72-hour reminder will stop showing for this case. Only remove the flag if the team has confirmed that no personal data is involved.",
      confirmLabel: "Remove flag",
      danger: true,
      onCancel() {
        B.openOverlay("incident", { id: incident.id });
      },
      onConfirm() {
        incident.personalData = false;
        addTimeline(
          incident,
          "personal",
          "Personal-data flag removed after review. No personal data was confirmed."
        );
        B.log("incident", "Removed a personal-data flag", `${incident.ref}`, "Incident");
        B.save();
        B.render();
        B.renderOverlay();
        B.toast("Personal-data flag removed.");
        B.openOverlay("incident", { id: incident.id });
      },
    });
  };

  B.forms["incident-review"] = function saveIncidentReview(form) {
    const incident = B.incidentById(form.getAttribute("data-id"));
    if (!incident) return;
    if (!B.canManage() || incident.status === "closed") {
      B.toast("Only the owner or manager can save the review.", "error");
      return;
    }
    const review = form.elements.namedItem("review").value.trim();
    if (review.length < 10) {
      B.toast("Write a short review note before saving.", "error");
      return;
    }
    incident.review = review;
    addTimeline(incident, "review", "Post-incident review saved.");
    B.log("incident", "Saved the post-incident review", `${incident.ref} · ${incident.title}`, "Incident");
    B.commit();
    B.toast("Post-incident review saved.");
  };
})();
