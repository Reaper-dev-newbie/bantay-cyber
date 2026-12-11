/* =========================================================
   Bantay Cyber Desk — control checklist
   ========================================================= */

(function () {
  "use strict";

  const B = window.Bantay;

  function scopeControls() {
    if (B.canManage()) return B.state.controls;
    const user = B.currentUser();
    return B.state.controls.filter((control) => control.ownerId === user.id);
  }

  function scopeStats() {
    const controls = scopeControls();
    const total = controls.length;
    const done = controls.filter((control) => control.status === "done").length;
    const progress = controls.filter((control) => control.status === "progress").length;
    const todo = controls.filter((control) => control.status === "todo").length;
    const overdue = controls.filter((control) => B.isOverdue(control)).length;
    return {
      controls,
      total,
      done,
      progress,
      todo,
      overdue,
      pct: total ? Math.round((done / total) * 100) : 0,
      coverage: total ? Math.round(((done + progress * 0.5) / total) * 100) : 0,
    };
  }

  function option(value, label, selected) {
    return `<option value="${B.esc(value)}" ${selected === value ? "selected" : ""}>${B.esc(label)}</option>`;
  }

  function categoryGroups(controls) {
    const map = new Map();
    controls.forEach((control) => {
      if (!map.has(control.category)) map.set(control.category, []);
      map.get(control.category).push(control);
    });
    const order = [...B.CATEGORY_ORDER];
    [...map.keys()].forEach((category) => {
      if (!order.includes(category)) order.push(category);
    });
    return order
      .filter((category) => map.has(category))
      .map((category) => {
        const items = map
          .get(category)
          .sort((a, b) => {
            const doneDiff = Number(a.status === "done") - Number(b.status === "done");
            if (doneDiff !== 0) return doneDiff;
            return String(a.dueDate).localeCompare(String(b.dueDate));
          });
        const done = items.filter((item) => item.status === "done").length;
        return { category, items, done, total: items.length };
      });
  }

  function visibleControls() {
    const filters = B.ui.filters;
    const query = filters.controlSearch.trim().toLowerCase();
    return scopeControls()
      .filter((control) => {
        if (filters.controlStatus !== "all" && control.status !== filters.controlStatus) return false;
        if (filters.controlCategory !== "all" && control.category !== filters.controlCategory) return false;
        if (!query) return true;
        const owner = B.userById(control.ownerId);
        const risk = control.linkedRiskId ? B.riskById(control.linkedRiskId) : null;
        return [control.title, control.description, control.category, owner ? owner.name : "", risk ? risk.title : ""]
          .join(" ")
          .toLowerCase()
          .includes(query);
      })
      .sort((a, b) => {
        const doneDiff = Number(a.status === "done") - Number(b.status === "done");
        if (doneDiff !== 0) return doneDiff;
        return String(a.dueDate).localeCompare(String(b.dueDate));
      });
  }

  function hero(stats) {
    const categories = categoryGroups(stats.controls);
    const latest = [...stats.controls].sort(
      (a, b) => new Date(b.lastUpdated || 0) - new Date(a.lastUpdated || 0)
    )[0];
    return `<div class="card control-hero">
      <div class="control-hero-main">
        <div class="ring-chart" style="background:conic-gradient(var(--forest-3) ${stats.coverage}%, #edf0e7 0)">
          <div class="ring-centre"><strong>${stats.coverage}</strong><span>%</span></div>
        </div>
        <div class="control-hero-copy">
          <div class="hero-kicker">${B.canManage() ? "Workspace checklist" : "My assigned checklist"}</div>
          <h2>${stats.done} of ${stats.total} controls complete</h2>
          <p>Weighted coverage counts in-progress controls at half. Small, steady habits are the point.</p>
        </div>
      </div>
      <div class="control-hero-categories">
        ${categories
          .slice(0, 6)
          .map(
            (group) => `<div class="control-category-item">
              <div class="category-row">
                <span>${B.esc(group.category)}</span>
                <b>${group.done}/${group.total}</b>
              </div>
              <div class="progress-track"><div class="progress-fill" style="width:${
                group.total ? Math.round((group.done / group.total) * 100) : 0
              }%"></div></div>
            </div>`
          )
          .join("")}
      </div>
      <div class="control-hero-foot">
        <span>${B.icon("refresh", 12)} Last update ${
      latest ? B.esc(B.formatDateShort(latest.lastUpdated)) : "—"
    }</span>
        ${
          stats.overdue
            ? `<span class="control-alert-inline">${B.icon("alert-circle", 13)} ${stats.overdue} ${B.plural(
                stats.overdue,
                "control"
              )} past the target date</span>`
            : `<span class="control-alert-inline" style="color:var(--green)">${B.icon(
                "check-circle",
                13
              )} No overdue controls</span>`
        }
      </div>
    </div>`;
  }

  function controlRow(control) {
    const owner = B.userById(control.ownerId);
    const editable = B.canEditControl(control);
    const overdue = B.isOverdue(control);
    const done = control.status === "done";
    const progress = control.status === "progress";
    const risk = control.linkedRiskId ? B.riskById(control.linkedRiskId) : null;
    const statusClass = done ? "status-done" : progress ? "status-progress" : "";

    return `<div class="control-row ${done ? "is-done" : ""} ${overdue ? "is-overdue" : ""}">
      <button class="control-check ${done ? "done" : ""} ${progress ? "progress" : ""}" data-action="toggle-control" data-id="${B.esc(
      control.id
    )}" ${editable ? "" : "disabled"} title="${done ? "Mark as to do" : "Mark as done"}">
        ${B.icon(done ? "check" : progress ? "clock" : "check", 12)}
      </button>
      <div class="control-main" data-action="open-control" data-id="${B.esc(control.id)}" role="button" tabindex="0">
        <div class="control-title-row">
          <strong>${B.esc(control.title)}</strong>
          <span class="priority-flag ${B.esc(control.priority)}">${B.esc(
      B.capitalize(control.priority)
    )} priority</span>
          ${overdue ? `<span class="badge badge-amber" style="min-height:18px;padding:1px 6px;font-size:7.5px">Overdue</span>` : ""}
        </div>
        <div class="control-desc">${B.esc(control.description)}</div>
        <div class="control-meta-row">
          ${
            risk
              ? `<span>${B.icon("shield-alert", 11)} ${B.esc(risk.title)}</span>`
              : `<span>${B.icon("shield", 11)} General safeguard</span>`
          }
          <span>${B.icon("refresh", 11)} Updated ${B.esc(B.timeAgo(control.lastUpdated))}</span>
        </div>
      </div>
      <div class="control-owner">
        ${B.avatar(owner, "avatar-xs")}
        <span>${B.esc(owner ? owner.name : "Unassigned")}</span>
      </div>
      <div class="control-right">
        <select class="status-select ${statusClass}" data-change="control-status" data-id="${B.esc(
      control.id
    )}" ${editable ? "" : "disabled"} aria-label="Control status for ${B.esc(control.title)}">
          ${option("todo", "To do", control.status)}
          ${option("progress", "In progress", control.status)}
          ${option("done", "Done", control.status)}
        </select>
        <span class="control-due ${overdue ? "overdue" : ""}">
          ${B.icon(overdue ? "alert-circle" : done ? "check-circle" : "calendar", 11)}
          ${done ? "Completed" : B.esc(B.dueLabel(control.dueDate))}
        </span>
      </div>
    </div>`;
  }

  function groupsMarkup(controls) {
    const groups = categoryGroups(controls);
    return groups
      .map(
        (group) => `<div class="control-group">
          <div class="control-group-head">
            <h3>${B.esc(group.category)} <span>${group.total}</span></h3>
            <div class="group-progress">
              <span>${group.done}/${group.total} done</span>
              <div class="progress-track"><div class="progress-fill ${group.done === group.total ? "green" : ""}" style="width:${
          group.total ? Math.round((group.done / group.total) * 100) : 0
        }%"></div></div>
            </div>
          </div>
          <div class="control-list">${group.items.map(controlRow).join("")}</div>
        </div>`
      )
      .join("");
  }

  B.views.controls = function controlsView() {
    const stats = scopeStats();
    const filters = B.ui.filters;
    const controls = visibleControls();
    const categories = [...new Set(scopeControls().map((control) => control.category))].sort(
      (a, b) => B.CATEGORY_ORDER.indexOf(a) - B.CATEGORY_ORDER.indexOf(b)
    );
    const filtersActive =
      filters.controlSearch || filters.controlStatus !== "all" || filters.controlCategory !== "all";

    return `<div class="page">
      <div class="page-head">
        <div>
          <div class="eyebrow">
            <span>Protect</span><span class="dot-sep"></span><span>Small habits, real coverage</span>
          </div>
          <h1 class="page-title">${B.canManage() ? "Control" : "My control"} <span class="serif">checklist</span></h1>
          <p class="page-sub">
            ${
              B.canManage()
                ? "A short list of safeguards for the whole shop. Tick items off as they become real, not just as they are planned."
                : "These are the safeguards assigned to you. Tick one off when it is genuinely done, or move it forward when you have started."
            }
          </p>
        </div>
        <div class="head-actions">
          ${
            B.canManage()
              ? `<button class="btn btn-primary" data-action="add-control">${B.icon(
                  "plus",
                  15
                )} Add a control</button>`
              : `<button class="btn btn-secondary" data-action="navigate" data-route="awareness">${B.icon(
                  "graduation",
                  15
                )} Continue learning</button>`
          }
        </div>
      </div>

      ${hero(stats)}

      <div class="toolbar">
        <div class="search-field">
          ${B.icon("search", 15)}
          <input class="input" type="text" placeholder="Search this checklist" data-filter="controlSearch" value="${B.esc(
          filters.controlSearch
        )}" aria-label="Search controls">
        </div>
        <select class="select toolbar-select" data-filter="controlStatus" aria-label="Filter by status">
          ${option("all", "All statuses", filters.controlStatus)}
          ${option("todo", "To do", filters.controlStatus)}
          ${option("progress", "In progress", filters.controlStatus)}
          ${option("done", "Done", filters.controlStatus)}
        </select>
        <select class="select toolbar-select" data-filter="controlCategory" aria-label="Filter by category">
          ${option("all", "All categories", filters.controlCategory)}
          ${categories.map((category) => option(category, category, filters.controlCategory)).join("")}
        </select>
        ${
          filtersActive
            ? `<button class="btn btn-ghost btn-sm" data-action="clear-control-filters">Clear</button>`
            : ""
        }
        <span class="toolbar-spacer"></span>
        <span class="result-count">${controls.length} of ${stats.total} controls shown${B.canManage() ? "" : " · assigned to you"}</span>
      </div>

      ${
        controls.length
          ? `<div class="control-groups">${groupsMarkup(controls)}</div>`
          : `<div class="card">${B.emptyState(
              "clipboard-check",
              "No controls match",
              "Try a different search or filter to bring the checklist back."
            )}</div>`
      }

      <div class="audit-note">
        ${B.icon("info", 13)}
        <span>Status changes are written to the activity log with the person and time. Staff can update
        their own assigned controls; owners and managers can update any control.</span>
      </div>
    </div>`;
  };

  B.actions["toggle-control"] = function toggleControl(el) {
    const control = B.state.controls.find((entry) => entry.id === el.getAttribute("data-id"));
    if (!control) return;
    if (!B.canEditControl(control)) {
      B.toast("You can update the controls assigned to you.", "error");
      return;
    }
    const nextStatus = control.status === "done" ? "todo" : "done";
    control.status = nextStatus;
    control.lastUpdated = new Date().toISOString();
    B.log(
      "control",
      nextStatus === "done" ? "Completed a control" : "Reopened a control",
      control.title,
      "Control"
    );
    B.commit();
    B.toast(nextStatus === "done" ? "Control completed. Nice work." : "Control moved back to To do.");
  };

  B.changes["control-status"] = function controlStatus(el) {
    const control = B.state.controls.find((entry) => entry.id === el.getAttribute("data-id"));
    if (!control) return;
    if (!B.canEditControl(control)) {
      B.toast("You can update the controls assigned to you.", "error");
      B.renderView();
      return;
    }
    const value = el.value;
    if (!["todo", "progress", "done"].includes(value)) return;
    control.status = value;
    control.lastUpdated = new Date().toISOString();
    B.log(
      "control",
      value === "done"
        ? "Completed a control"
        : value === "progress"
        ? "Moved a control to In progress"
        : "Moved a control to To do",
      control.title,
      "Control"
    );
    B.commit();
    B.toast(
      value === "done"
        ? "Control completed. Nice work."
        : value === "progress"
        ? "Control moved to In progress."
        : "Control moved to To do."
    );
  };

  B.actions["clear-control-filters"] = function clearControlFilters() {
    B.ui.filters.controlSearch = "";
    B.ui.filters.controlStatus = "all";
    B.ui.filters.controlCategory = "all";
    B.renderView();
  };
})();
