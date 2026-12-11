/* =========================================================
   Bantay Cyber Desk — application shell & interactions
   ========================================================= */

(function () {
  "use strict";

  const B = window.Bantay;
  if (!B) return;

  /* ——— Shared UI fragments ————————————————— */

  B.avatar = function avatar(user, extraClass) {
    if (!user) {
      return `<span class="avatar avatar-neutral ${extraClass || ""}">?</span>`;
    }
    const initials = user.initials || B.initial(user.name);
    return `<span class="avatar avatar-${B.esc(user.color || "lime")} ${
      extraClass || ""
    }">${B.esc(initials)}</span>`;
  };

  B.brand = function brand(onLight) {
    return `<div class="brand-lockup">
      <span class="brand-mark ${onLight ? "on-light" : ""}">${B.logoMark(false)}</span>
      <span class="brand-words">
        <span class="brand-word ${onLight ? "on-light" : ""}">Bantay</span>
        <span class="brand-tag ${onLight ? "on-light" : ""}">Cyber Desk</span>
      </span>
    </div>`;
  };

  B.levelBadgeClass = function levelBadgeClass(level) {
    return (
      {
        Critical: "badge-critical",
        High: "badge-high",
        Moderate: "badge-moderate",
        Low: "badge-low",
      }[level] || "badge-neutral"
    );
  };

  B.stageBadge = function stageBadge(stage) {
    const meta = B.stageMeta(stage);
    return `<span class="badge badge-neutral" style="color:${meta.color};background:${meta.soft}">
      <span class="dot" style="background:${meta.color}"></span>${B.esc(meta.label)}
    </span>`;
  };

  B.emptyState = function emptyState(icon, title, message) {
    return `<div class="empty-state">
      <span class="empty-icon">${B.icon(icon || "search", 20)}</span>
      <strong>${B.esc(title)}</strong>
      <p>${B.esc(message)}</p>
    </div>`;
  };

  B.roleDescription = function roleDescription(role) {
    if (role === "owner") return "Full access · approvals, settings and reports";
    if (role === "manager") return "Day-to-day risks, controls and incident workflow";
    return "My controls, incident reports and awareness lessons";
  };

  B.riskBadge = function riskBadge(score) {
    const level = B.riskLevel(score);
    return `<span class="badge ${B.levelBadgeClass(level)}">${level}</span>`;
  };

  /* ——— Entry screen ——————————————————————— */

  B.renderLogin = function renderLogin() {
    const score = B.protectionScore();
    const band = B.protectionBand(score);
    const training = B.trainingStats();
    const controls = B.controlStats();
    const risks = B.state.risks;
    const riskWork = risks.length
      ? Math.round(
          ((risks.filter((risk) => risk.status === "treated" || risk.status === "accepted").length +
            risks.filter((risk) => risk.status === "treating").length * 0.5) /
            risks.length) *
            100
        )
      : 100;
    const privacy = B.primaryPrivacyIncident();
    const privacyInfo = privacy ? B.breachInfo(privacy) : null;
    const roles = ["owner", "manager", "staff"]
      .map((role) => B.state.users.find((user) => user.role === role))
      .filter(Boolean);

    const roleCards = roles
      .map((user, index) => {
        const featured = index === 0;
        return `<button class="role-option ${featured ? "featured" : ""}" data-action="sign-in" data-user-id="${B.esc(
          user.id
        )}">
          ${B.avatar(user, "avatar-lg")}
          <span class="role-copy">
            <span class="role-name">${B.esc(user.name)}<span class="mini-role">${B.esc(
          user.roleLabel
        )}</span></span>
            <span class="role-desc">${B.esc(B.roleDescription(user.role))}</span>
          </span>
          <span class="role-go">${B.icon("arrow-right", 15)}</span>
        </button>`;
      })
      .join("");

    return `<div class="auth-page">
      <section class="auth-showcase">
        <div class="auth-grid-lines"></div>
        <div class="auth-brand-row">
          ${B.brand(false)}
          <span class="auth-version">Research prototype · v1.0</span>
        </div>
        <div class="auth-copy">
          <span class="auth-kicker"><i></i> Cybersecurity desk for small business</span>
          <h1>Calm, clear protection<em>for the everyday shop.</em></h1>
          <p class="auth-lede">
            Bantay turns security standards into a short, doable routine. See your risks,
            follow the checklist, handle incidents with care, and keep the whole team ready.
          </p>
          <div class="auth-points">
            <span>${B.icon("shield-check", 15)} Guided risk assessment</span>
            <span>${B.icon("clock", 15)} 72-hour privacy clock</span>
            <span>${B.icon("clipboard-check", 15)} Plain-language controls</span>
            <span>${B.icon("file", 15)} Printable management reports</span>
          </div>
        </div>
        <div class="auth-preview">
          <div class="auth-orbit orbit-one"></div>
          <div class="auth-orbit orbit-two"></div>
          <div class="auth-orbit orbit-three"></div>
          <div class="preview-card preview-health">
            <div class="preview-health-top">
              <span>Protection snapshot</span>
              <span class="preview-live">Live demo</span>
            </div>
            <div class="preview-score-row">
              <strong>${score}</strong>
              <span>/ 100</span>
              <span class="badge ${bookBandClass(band.className)}">${B.esc(band.label)}</span>
            </div>
            <div class="preview-bars">
              <div>
                <span>Controls</span>
                <div class="progress-track"><div class="progress-fill lime" style="width:${controls.coverage}%"></div></div>
              </div>
              <div>
                <span>Training</span>
                <div class="progress-track"><div class="progress-fill lime" style="width:${training.pct}%"></div></div>
              </div>
              <div>
                <span>Treatment</span>
                <div class="progress-track"><div class="progress-fill lime" style="width:${riskWork}%"></div></div>
              </div>
            </div>
          </div>
          <div class="preview-card preview-clock">
            <div class="preview-clock-top">
              <span class="preview-clock-icon">${B.icon("clock", 16)}</span>
              <div class="preview-clock-copy">
                <strong>72-hour privacy clock</strong>
                <span>${privacy ? `${B.esc(privacy.ref)} · possible personal data` : "No open privacy clock"}</span>
              </div>
            </div>
            <div class="preview-clock-time">
              <strong>${privacyInfo ? B.esc(privacyInfo.label) : "Clear"}</strong>
              <span>${privacyInfo ? "left to notify the NPC" : "notifications up to date"}</span>
            </div>
          </div>
          <span class="preview-float-pill">${B.icon("sparkles", 13)} Small business, real habits</span>
        </div>
        <div class="auth-foot">
          <span class="foot-standard">${B.icon("shield", 13)} NIST CSF 2.0 · SP 800-61r3 · ISO/IEC 27005</span>
          <span>${B.esc(
            (B.state.business && B.state.business.city) || "Mati City"
          )} · Demo records only</span>
        </div>
      </section>
      <section class="auth-panel">
        <div class="login-box">
          <div class="auth-mobile-brand">${B.brand(true)}</div>
          <div class="auth-panel-topline">
            <span class="auth-mode">${B.icon("user", 13)} Demo access</span>
            <span class="auth-demo-chip">Local workspace</span>
          </div>
          <h2 class="login-title">Choose a <em>view</em></h2>
          <p class="login-sub">
            Pick a demo profile to explore Bantay Cyber Desk. Each role sees the desk
            the way that person would use it in the shop.
          </p>
          <div class="role-picker">${roleCards}</div>
          <div class="auth-actions-row">
            <button class="auth-about" data-action="open-about">About this prototype</button>
            <button class="auth-about" data-action="reset-demo">Reset demo data</button>
          </div>
          <div class="auth-note">
            ${B.icon("info", 15)}
            <span>This is a research prototype. The business and every record are fictional,
            and your changes stay in this browser only.</span>
          </div>
          <p class="auth-smallprint">
            Built around the NIST Cybersecurity Framework 2.0, NIST SP 800-61 Rev. 3,
            ISO/IEC 27005 and the Philippine Data Privacy Act of 2012 (RA 10173).
            The 72-hour reminder supports a decision; it is not legal advice.
          </p>
        </div>
      </section>
    </div>`;
  };

  function bookBandClass(className) {
    return className === "critical"
      ? "badge-red"
      : className === "high"
      ? "badge-amber"
      : "badge-lime-soft";
  }

  /* ——— Shell ——————————————————————————————— */

  B.renderSidebar = function renderSidebar() {
    const user = B.currentUser();
    const nav = B.navigation();
    const score = B.protectionScore();
    const band = B.protectionBand(score);
    const target = B.canAccess("reports") ? "reports" : "controls";
    const business = B.state.business || {};
    const businessName = business.name || "Mati Brew Co.";
    const cityShort = (business.city || "Mati City").split(",")[0].trim();
    const businessKind = `${business.size || "Small enterprise"} · ${cityShort}`;

    const groups = nav
      .map(
        (group) => `<div class="nav-group">
          <div class="nav-label">${B.esc(group.label)}</div>
          ${group.items
            .map(
              (item) => `<button class="nav-item ${
                B.ui.route === item.route ? "active" : ""
              }" data-action="navigate" data-route="${item.route}">
                ${B.icon(item.icon, 17, "nav-icon")}
                <span>${B.esc(item.label)}</span>
                ${
                  item.badge
                    ? `<span class="nav-count ${item.alertBadge ? "alert" : ""}">${item.badge}</span>`
                    : ""
                }
              </button>`
            )
            .join("")}
        </div>`
      )
      .join("");

    return `<aside class="sidebar ${B.ui.navOpen ? "open" : ""}" id="sidebar">
      <div class="sidebar-brand">${B.brand(false)}</div>
      <div class="workspace-switcher">
        <span class="workspace-avatar">${B.esc(B.initial(businessName))}</span>
        <span class="workspace-text">
          <span class="workspace-name">${B.esc(businessName)}</span>
          <span class="workspace-kind">${B.esc(businessKind)}</span>
        </span>
        <span class="workspace-lock" title="Local demo workspace">${B.icon("lock", 13)}</span>
      </div>
      <nav class="nav-groups" aria-label="Main navigation">${groups}</nav>
      <div class="sidebar-spacer"></div>
      <div class="sidebar-health">
        <div class="health-label-row">
          <span>Protection score</span>
          <span class="badge ${bookBandClass(band.className)}">${B.esc(band.label)}</span>
        </div>
        <div class="health-score-row">
          <strong>${score}<span>/100</span></strong>
          <svg class="health-spark" viewBox="0 0 60 20" fill="none" aria-hidden="true">
            <polyline points="1,17 9,15 17,16 25,11 33,12 41,8 49,9 58,4" stroke="#D9F27B" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/>
          </svg>
        </div>
        <div class="progress-track"><div class="progress-fill lime" style="width:${score}%"></div></div>
        <div class="sidebar-health-foot">
          <span>Controls · training · treatment</span>
          <a href="#/${target}" data-action="navigate" data-route="${target}">
            ${target === "reports" ? "View report" : "Open checklist"} ${B.icon("arrow-right", 11)}
          </a>
        </div>
      </div>
      <div class="sidebar-foot">
        ${B.icon("info", 12)}
        <span>Research prototype. Sample records only. Not legal advice.</span>
      </div>
    </aside>`;
  };

  B.renderNotifications = function renderNotifications() {
    const items = B.notificationItems();
    return `<div class="popover notifications-popover" role="dialog" aria-label="Notifications">
      <div class="popover-head">
        <h3>Notifications</h3>
        <span>${items.length} ${B.plural(items.length, "item")}</span>
      </div>
      <div class="popover-list">
        ${
          items.length
            ? items
                .map(
                  (item) => `<button class="notif-item" data-action="navigate" data-route="${item.route}">
                    <span class="notif-icon ${B.esc(item.tone)}">${B.icon(item.icon, 15)}</span>
                    <span class="notif-copy">
                      <strong>${B.esc(item.title)}</strong>
                      <span>${B.esc(item.description)}</span>
                    </span>
                    <span class="notif-time">${B.esc(item.meta)}</span>
                  </button>`
                )
                .join("")
            : `<div class="empty-state" style="padding:26px 18px">
                ${B.icon("check-circle", 22)}
                <strong style="font-size:12px">All clear</strong>
                <p style="font-size:10px">No urgent items in the demo workspace.</p>
              </div>`
        }
      </div>
      <div class="popover-foot">
        <a href="#/incidents" data-action="navigate" data-route="incidents">Open the incident desk</a>
      </div>
    </div>`;
  };

  B.renderUserPopover = function renderUserPopover() {
    const user = B.currentUser();
    if (!user) return "";
    const roles = ["owner", "manager", "staff"]
      .map((role) => B.state.users.find((entry) => entry.role === role))
      .filter(Boolean);

    return `<div class="popover user-popover" role="dialog" aria-label="Account menu">
      <div class="user-popover-head">
        ${B.avatar(user, "avatar-lg")}
        <div>
          <strong>${B.esc(user.name)}</strong>
          <span>${B.esc(user.email)} · ${B.esc(user.roleLabel)}</span>
        </div>
      </div>
      <div class="menu-section">
        <div class="menu-label">Switch demo role</div>
        <div class="role-switch-row">
          ${roles
            .map(
              (entry) => `<button class="role-switch ${entry.id === user.id ? "active" : ""}" data-action="switch-role" data-user-id="${B.esc(
                entry.id
              )}">
                ${B.avatar(entry, "avatar-xs")}
                <span>${B.esc(entry.name)}</span>
                <small>${B.esc(entry.roleLabel)}</small>
                ${entry.id === user.id ? `<span class="check-mark">${B.icon("check", 12)}</span>` : ""}
              </button>`
            )
            .join("")}
        </div>
      </div>
      <div class="menu-divider"></div>
      <div class="menu-section">
        ${
          B.isOwner()
            ? `<button class="menu-item" data-action="open-settings">${B.icon("settings", 15)} Workspace settings</button>`
            : ""
        }
        <button class="menu-item" data-action="open-about">${B.icon("info", 15)} About this prototype</button>
        <button class="menu-item" data-action="export-workspace">${B.icon("download", 15)} Download a copy of the demo</button>
        <button class="menu-item" data-action="reset-demo">${B.icon("refresh", 15)} Reset demo data</button>
      </div>
      <div class="menu-divider"></div>
      <div class="menu-section">
        <button class="menu-item danger" data-action="sign-out">${B.icon("log-out", 15)} Sign out</button>
      </div>
    </div>`;
  };

  B.renderShell = function renderShell() {
    const user = B.currentUser();
    const meta = B.PAGE_META[B.ui.route] || B.PAGE_META.dashboard;
    const notifCount = B.notificationCount();
    const businessName = (B.state.business && B.state.business.name) || "Mati Brew Co.";

    return `<div class="app-shell">
      ${B.renderSidebar()}
      <div class="mobile-scrim ${B.ui.navOpen ? "visible" : ""}" data-action="close-nav"></div>
      <main class="main">
        <header class="topbar">
          <div class="topbar-left">
            <button class="mobile-menu-btn" data-action="toggle-nav" aria-label="Open navigation">
              ${B.icon("menu", 18)}
            </button>
            <div class="crumb">
              <span class="crumb-root">${B.esc(businessName)}</span>
              <span class="crumb-sep">/</span>
              <strong>${B.esc(meta.label)}</strong>
            </div>
          </div>
          <div class="topbar-actions">
            <span class="demo-chip">Demo · ${B.esc(user.roleLabel)} view</span>
            <button class="btn btn-primary" data-action="report-incident">
              ${B.icon("plus", 15)}<span>Report incident</span>
            </button>
            <div class="popover-anchor">
              <button class="icon-button notification-trigger" data-action="toggle-notifications" aria-label="Open notifications">
                ${B.icon("bell", 17)}
                ${notifCount ? `<span class="notif-dot"></span>` : ""}
              </button>
              ${B.ui.notifOpen ? B.renderNotifications() : ""}
            </div>
            <div class="popover-anchor">
              <button class="user-trigger ${B.ui.userOpen ? "open" : ""}" data-action="toggle-user-menu">
                ${B.avatar(user, "avatar-sm")}
                <span class="user-trigger-name">
                  <strong>${B.esc(user.name)}</strong>
                  <span>${B.esc(user.roleLabel)} view</span>
                </span>
                ${B.icon("chevron-down", 13)}
              </button>
              ${B.ui.userOpen ? B.renderUserPopover() : ""}
            </div>
          </div>
        </header>
        <div id="view"></div>
      </main>
    </div>`;
  };

  /* ——— Renderers ————————————————————————— */

  B.renderView = function renderView() {
    const container = document.getElementById("view");
    if (!container) return;
    const renderer = B.views[B.ui.route] || B.views.dashboard;
    container.innerHTML = renderer ? renderer() : "";
    B.updateCountdowns();
  };

  B.render = function render() {
    const app = document.getElementById("app");
    if (!app) return;
    const user = B.currentUser();
    if (!user) {
      B.ui.navOpen = false;
      B.ui.notifOpen = false;
      B.ui.userOpen = false;
      B.ui.overlay = null;
      B.ui.confirm = null;
      app.innerHTML = B.renderLogin();
      B.renderOverlay();
      return;
    }
    if (!B.canAccess(B.ui.route)) B.ui.route = "dashboard";
    app.innerHTML = B.renderShell();
    B.renderView();
    B.renderOverlay();
    document.title = `${B.PAGE_META[B.ui.route].label} · Bantay Cyber Desk`;
  };

  B.renderOverlay = function renderOverlay() {
    const root = document.getElementById("overlay-root");
    if (!root) return;
    const overlay = B.ui.overlay;
    if (!overlay) {
      root.innerHTML = "";
      document.body.classList.remove("overlay-open");
      return;
    }
    const previous = root.querySelector(".drawer-body");
    const scrollTop = previous ? previous.scrollTop : 0;
    const renderer = B.overlayRenderers[overlay.type];
    root.innerHTML = renderer ? renderer(overlay) : "";
    document.body.classList.add("overlay-open");
    if (scrollTop) {
      const next = root.querySelector(".drawer-body");
      if (next) next.scrollTop = scrollTop;
    }
  };

  B.openOverlay = function openOverlay(type, payload) {
    B.ui.overlay = Object.assign({ type }, payload || {});
    B.ui.notifOpen = false;
    B.ui.userOpen = false;
    B.renderOverlay();
  };

  B.closeOverlay = function closeOverlay() {
    const pending = B.ui.confirm;
    B.ui.overlay = null;
    B.ui.confirm = null;
    B.ui.quiz = null;
    B.renderOverlay();
    if (pending && typeof pending.onCancel === "function") pending.onCancel();
  };

  B.commit = function commit() {
    B.save();
    B.render();
    B.renderOverlay();
    B.updateCountdowns();
  };

  B.askConfirm = function askConfirm(options) {
    B.ui.confirm = options;
    B.openOverlay("confirm", {
      title: options.title,
      message: options.message,
      confirmLabel: options.confirmLabel || "Confirm",
      danger: Boolean(options.danger),
    });
  };

  B.download = function download(filename, content, mime) {
    const blob = new Blob([content], { type: mime || "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  B.csvCell = function csvCell(value) {
    let text = String(value == null ? "" : value);
    if (/^[=+\-@\t\r]/.test(text)) text = "'" + text;
    return `"${text.replace(/"/g, '""')}"`;
  };

  B.downloadCSV = function downloadCSV(filename, rows) {
    const csv = rows.map((row) => row.map(B.csvCell).join(",")).join("\r\n");
    B.download(filename, "\uFEFF" + csv, "text/csv;charset=utf-8");
    B.toast("CSV export downloaded.");
  };

  /* ——— Navigation actions ————————————————— */

  B.actions["sign-in"] = function signInAction(el) {
    B.signIn(el.getAttribute("data-user-id"));
  };

  B.actions["sign-out"] = function signOutAction() {
    B.signOut();
    B.toast("Signed out of the demo workspace.");
  };

  B.actions["switch-role"] = function switchRoleAction(el) {
    B.switchRole(el.getAttribute("data-user-id"));
  };

  B.actions["navigate"] = function navigateAction(el) {
    B.navigate(el.getAttribute("data-route"));
  };

  B.actions["toggle-nav"] = function toggleNav() {
    B.ui.navOpen = !B.ui.navOpen;
    B.render();
  };

  B.actions["close-nav"] = function closeNav() {
    if (!B.ui.navOpen) return;
    B.ui.navOpen = false;
    B.render();
  };

  B.actions["toggle-notifications"] = function toggleNotifications() {
    B.ui.notifOpen = !B.ui.notifOpen;
    B.ui.userOpen = false;
    B.render();
  };

  B.actions["toggle-user-menu"] = function toggleUserMenu() {
    B.ui.userOpen = !B.ui.userOpen;
    B.ui.notifOpen = false;
    B.render();
  };

  B.actions["close-overlay"] = function closeOverlayAction() {
    B.closeOverlay();
  };

  B.actions["open-about"] = function openAbout() {
    B.openOverlay("about");
  };

  B.actions["open-settings"] = function openSettings() {
    if (!B.isOwner()) {
      B.toast("Workspace settings are available to the owner profile.", "error");
      return;
    }
    B.openOverlay("settings");
  };

  B.actions["confirm-pending"] = function confirmPending() {
    const pending = B.ui.confirm;
    B.ui.confirm = null;
    B.closeOverlay();
    if (pending && typeof pending.onConfirm === "function") pending.onConfirm();
  };

  B.actions["reset-demo"] = function resetDemo() {
    const signedIn = Boolean(B.currentUser());
    B.askConfirm({
      title: "Reset the demo workspace?",
      message:
        "This restores the original sample business, risks, controls, incidents and training records. Any changes you made in this browser will be cleared.",
      confirmLabel: "Reset demo data",
      danger: true,
      onConfirm() {
        B.resetState(signedIn ? B.state.currentUserId : null);
        B.ui.route = "dashboard";
        B.ui.navOpen = false;
        B.render();
        B.toast("The demo workspace has been reset.");
        if (!signedIn) window.location.hash = "#/dashboard";
      },
    });
  };

  B.actions["export-workspace"] = function exportWorkspace() {
    B.download(
      "bantay-demo-workspace.json",
      JSON.stringify(B.state, null, 2),
      "application/json;charset=utf-8"
    );
    B.toast("A copy of the demo workspace was downloaded.");
  };

  B.actions["print-report"] = function printReport() {
    window.print();
  };

  /* ——— Global events ————————————————————— */

  function closestAction(target) {
    return target && target.closest ? target.closest("[data-action]") : null;
  }

  function actionClick(event) {
    const actionEl = closestAction(event.target);
    if (actionEl) {
      const handler = B.actions[actionEl.getAttribute("data-action")];
      if (handler) {
        event.preventDefault();
        event.stopPropagation();
        handler(actionEl, event);
        return;
      }
    }
    if (
      (B.ui.notifOpen || B.ui.userOpen) &&
      !(event.target.closest && event.target.closest(".popover-anchor"))
    ) {
      B.ui.notifOpen = false;
      B.ui.userOpen = false;
      B.render();
    }
  }

  function submitForm(event) {
    const form = event.target.closest("form[data-form]");
    if (!form) return;
    const handler = B.forms[form.getAttribute("data-form")];
    if (!handler) return;
    event.preventDefault();
    handler(form);
  }

  function restoreFilterFocus(key) {
    const next = document.querySelector(`[data-filter="${key}"]`);
    if (!next) return;
    next.focus();
    if (typeof next.setSelectionRange === "function") {
      const end = next.value.length;
      try {
        next.setSelectionRange(end, end);
      } catch (error) {
        // Some input types do not support selection ranges.
      }
    }
  }

  function filterInput(event) {
    const filterEl = event.target.closest("[data-filter]");
    if (!filterEl || filterEl.tagName !== "INPUT") return;
    const key = filterEl.getAttribute("data-filter");
    B.ui.filters[key] = filterEl.value;
    B.renderView();
    restoreFilterFocus(key);
  }

  function filterChange(event) {
    const changeEl = event.target.closest("[data-change]");
    if (changeEl) {
      const handler = B.changes[changeEl.getAttribute("data-change")];
      if (handler) handler(changeEl, event);
      return;
    }
    const filterEl = event.target.closest("[data-filter]");
    if (!filterEl) return;
    B.ui.filters[filterEl.getAttribute("data-filter")] = filterEl.value;
    B.renderView();
  }

  function globalKeydown(event) {
    if (event.key !== "Escape") return;
    if (B.ui.overlay) {
      B.closeOverlay();
      return;
    }
    if (B.ui.notifOpen || B.ui.userOpen || B.ui.navOpen) {
      B.ui.notifOpen = false;
      B.ui.userOpen = false;
      B.ui.navOpen = false;
      B.render();
    }
  }

  function handleHashChange() {
    const route = B.routeFromHash();
    if (!B.currentUser()) {
      B.ui.route = "dashboard";
      B.render();
      return;
    }
    if (!B.canAccess(route)) {
      B.toast("That area is not available for this demo role.", "error");
      window.location.hash = "#/dashboard";
      return;
    }
    B.ui.route = route;
    B.ui.overlay = null;
    B.ui.navOpen = false;
    B.ui.notifOpen = false;
    B.ui.userOpen = false;
    B.render();
  }

  B.init = function init() {
    document.addEventListener("click", actionClick);
    document.addEventListener("submit", submitForm);
    document.addEventListener("input", filterInput);
    document.addEventListener("change", filterChange);
    document.addEventListener("keydown", globalKeydown);
    window.addEventListener("hashchange", handleHashChange);

    const route = B.routeFromHash();
    B.ui.route = B.currentUser() && B.canAccess(route) ? route : "dashboard";
    B.render();

    window.setInterval(() => {
      B.updateCountdowns();
    }, 30000);
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", B.init);
  } else {
    B.init();
  }
})();
