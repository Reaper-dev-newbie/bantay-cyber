/* =========================================================
   Bantay Cyber Desk — shared overlays
   Confirmation, about, workspace settings
   ========================================================= */

(function () {
  "use strict";

  const B = window.Bantay;
  if (!B) return;

  B.overlayRenderers.confirm = function confirmOverlay(payload) {
    const close = `<button type="button" class="modal-close" data-action="close-overlay" aria-label="Close">${B.icon(
      "x",
      15
    )}</button>`;
    return `<div class="modal-scrim" data-action="close-overlay"></div>
    <div class="modal-wrap">
      <div class="modal small" role="alertdialog" aria-modal="true" aria-label="${B.esc(
        payload.title || "Please confirm"
      )}">
        <div class="modal-body">
          <div class="confirm-body">
            <span class="confirm-icon">${B.icon(payload.danger ? "alert-circle" : "info", 21)}</span>
            <h2>${B.esc(payload.title || "Please confirm")}</h2>
            <p>${B.esc(payload.message || "")}</p>
          </div>
        </div>
        <div class="modal-foot">
          <button type="button" class="btn btn-ghost" data-action="close-overlay">Cancel</button>
          <button type="button" class="btn ${
            payload.danger ? "btn-danger" : "btn-primary"
          }" data-action="confirm-pending">${B.esc(payload.confirmLabel || "Confirm")}</button>
        </div>
      </div>
    </div>`;
  };

  B.overlayRenderers.about = function aboutOverlay() {
    const modules = [
      ["dashboard", "Dashboard", "One calm view of protection score, risks, incidents and learning."],
      ["shield-alert", "Risk register", "A short 5 × 5 assessment with owners and treatment plans."],
      ["clipboard-check", "Control checklist", "Plain-language safeguards that can be ticked off over time."],
      ["siren", "Incident desk", "Report, triage, contain, recover and review, with a 72-hour privacy clock."],
      ["activity", "Activity log", "A simple history of sign-ins and changes for the team."],
      ["graduation", "Awareness center", "Six short lessons with quick knowledge checks."],
      ["file", "Management report", "A printable management summary for the owner."],
    ]
      .map(
        ([icon, title, text]) => `<div class="about-module">
          ${B.icon(icon, 15)}
          <div><strong>${B.esc(title)}</strong><span>${B.esc(text)}</span></div>
        </div>`
      )
      .join("");

    return `<div class="modal-scrim" data-action="close-overlay"></div>
    <div class="modal-wrap">
      <div class="modal about-modal" role="dialog" aria-modal="true" aria-label="About Bantay Cyber Desk">
        <div class="modal-body">
          <div class="about-hero">
            <button type="button" class="modal-close" style="position:absolute;z-index:3;top:17px;right:17px;color:#fff;border-color:rgba(255,255,255,.22);background:rgba(255,255,255,.1)" data-action="close-overlay" aria-label="Close">${B.icon(
              "x",
              15
            )}</button>
            ${B.brand(false)}
            <div class="about-eyebrow">Research prototype · v1.0</div>
            <h1>A small business <em>can</em> run a calm security routine.</h1>
            <p>
              Bantay Cyber Desk is a working prototype built around the cybersecurity risk and
              incident management needs described in the research study. It turns framework
              language into a short, practical desk for a small team.
            </p>
          </div>

          <section class="about-section">
            <h3>The demo scenario</h3>
            <p>
              The sample workspace is <strong>${B.esc(
                (B.state.business && B.state.business.name) || "Mati Brew Co."
              )}</strong>, a fictional coffee shop in ${B.esc(
                (B.state.business && B.state.business.city) || "Mati City, Davao Oriental"
              )}, with an owner, a manager, and a small service crew.
              Every person, risk, incident and training record is sample data created for
              demonstration. Nothing leaves this browser.
            </p>
          </section>

          <section class="about-section">
            <h3>What is inside</h3>
            <div class="about-modules">${modules}</div>
          </section>

          <section class="about-section">
            <h3>How to explore the prototype</h3>
            <p>
              Use the profile menu or sign-in screen to switch between the owner, manager and staff
              views. The owner sees everything, including workspace settings. The manager runs the
              day-to-day risk, control and incident workflow. Staff see their assigned controls,
              incident reporting, awareness lessons and a focused dashboard.
            </p>
          </section>

          <section class="about-section">
            <h3>Built around</h3>
            <div class="about-standards">
              <span>NIST Cybersecurity Framework 2.0</span>
              <span>NIST SP 800-61 Rev. 3</span>
              <span>ISO/IEC 27005</span>
              <span>Philippine Data Privacy Act (RA 10173)</span>
            </div>
          </section>

          <div class="about-disclaimer">
            <strong>Research disclaimer.</strong> This is a low-fidelity functional prototype, not a
            certified or production security system. The 72-hour reminder supports a decision and
            is not legal advice. A real deployment would need secure authentication, encrypted
            storage, backups, access reviews and legal guidance.
          </div>
        </div>
      </div>
    </div>`;
  };

  function switchRow(name, title, description, checked) {
    return `<div class="setting-switch-row">
      <div class="setting-switch-copy">
        <strong>${B.esc(title)}</strong>
        <span>${B.esc(description)}</span>
      </div>
      <label class="switch">
        <input type="checkbox" name="${B.esc(name)}" ${checked ? "checked" : ""}>
        <span class="switch-track"></span>
      </label>
    </div>`;
  }

  B.overlayRenderers.settings = function settingsOverlay() {
    const business = B.state.business || {};
    const prefs = B.state.preferences || {};
    const team = B.state.users
      .map(
        (user) => `<div class="team-member-row">
          ${B.avatar(user, "")}
          <div class="team-member-row-name">
            <strong>${B.esc(user.name)}</strong>
            <span>${B.esc(user.email)}</span>
          </div>
          <span class="team-member-role">${B.esc(user.roleLabel)}</span>
        </div>`
      )
      .join("");

    return `<div class="drawer-scrim" data-action="close-overlay"></div>
    <aside class="drawer" role="dialog" aria-modal="true" aria-label="Workspace settings">
      <form class="drawer-form" data-form="settings">
        <header class="drawer-head">
          <div class="drawer-head-copy">
            <div class="drawer-kicker">${B.icon("settings", 12)} Workspace · Owner only</div>
            <h2 class="drawer-title">Workspace settings</h2>
            <p class="drawer-sub">
              Keep the business profile and demo preferences tidy. Roles are fixed for this
              research prototype.
            </p>
          </div>
          <button type="button" class="drawer-close" data-action="close-overlay" aria-label="Close">${B.icon(
            "x",
            15
          )}</button>
        </header>
        <div class="drawer-body">
          <section class="settings-section">
            <div class="settings-section-head">
              <div>
                <h3>Business profile</h3>
                <p>Used on the dashboard, reports and printed summaries.</p>
              </div>
            </div>
            <div class="form-grid">
              <div class="field field-full">
                <label for="settings-business-name">Business name</label>
                <input class="input" id="settings-business-name" name="businessName" type="text" value="${B.esc(
                  business.name || ""
                )}" required>
              </div>
              <div class="field">
                <label for="settings-business-type">Business type</label>
                <input class="input" id="settings-business-type" name="businessType" type="text" value="${B.esc(
                  business.type || ""
                )}">
              </div>
              <div class="field">
                <label for="settings-business-city">Location</label>
                <input class="input" id="settings-business-city" name="businessCity" type="text" value="${B.esc(
                  business.city || ""
                )}">
              </div>
              <div class="field">
                <label for="settings-business-email">Contact email</label>
                <input class="input" id="settings-business-email" name="businessEmail" type="email" value="${B.esc(
                  business.email || ""
                )}">
              </div>
              <div class="field">
                <label for="settings-business-phone">Contact number</label>
                <input class="input" id="settings-business-phone" name="businessPhone" type="text" value="${B.esc(
                  business.phone || ""
                )}">
              </div>
            </div>
          </section>

          <section class="settings-section">
            <div class="settings-section-head">
              <div>
                <h3>Team</h3>
                <p>${B.state.users.length} demo profiles · one owner, one manager and the crew.</p>
              </div>
              <span class="badge badge-neutral">${B.esc(business.size || "Small enterprise")}</span>
            </div>
            <div class="team-list">${team}</div>
          </section>

          <section class="settings-section">
            <div class="settings-section-head">
              <div>
                <h3>Reminder preferences</h3>
                <p>These are demo preferences. No email is actually sent from this prototype.</p>
              </div>
            </div>
            ${switchRow(
              "emailReminders",
              "Email reminders",
              "A gentle nudge before a control or review target date.",
              Boolean(prefs.emailReminders)
            )}
            ${switchRow(
              "weeklyDigest",
              "Weekly digest",
              "A short summary of open incidents, risks and learning progress.",
              Boolean(prefs.weeklyDigest)
            )}
            ${switchRow(
              "personalDataAlerts",
              "Privacy clock alerts",
              "Show the 72-hour personal-data reminder wherever it matters.",
              Boolean(prefs.personalDataAlerts)
            )}
          </section>

          <section class="settings-section">
            <div class="settings-section-head">
              <div>
                <h3>Demo data</h3>
                <p>Everything is stored locally in this browser. Download a copy before resetting.</p>
              </div>
            </div>
            <div class="settings-data-box">
              <h4>Research workspace</h4>
              <p>
                Export keeps the current users, risks, controls, incidents and training records.
                Reset restores the original fictional scenario.
              </p>
              <div class="settings-data-actions">
                <button type="button" class="btn btn-secondary" data-action="export-workspace">${B.icon(
                  "download",
                  13
                )} Download JSON</button>
                <button type="button" class="btn btn-danger" data-action="reset-demo">${B.icon(
                  "refresh",
                  13
                )} Reset demo</button>
              </div>
            </div>
          </section>

          <div class="inline-note">
            ${B.icon("info", 14)}
            <span>Our settings change only the local demo. A production system would need secure
            authentication, role administration and server-side audit records.</span>
          </div>
        </div>
        <footer class="drawer-foot">
          <span class="foot-hint">Saved in this browser</span>
          <div class="drawer-foot-right">
            <button type="button" class="btn btn-ghost" data-action="close-overlay">Cancel</button>
            <button type="submit" class="btn btn-primary">Save settings</button>
          </div>
        </footer>
      </form>
    </aside>`;
  };

  B.forms.settings = function saveSettings(form) {
    if (!B.isOwner()) {
      B.toast("Workspace settings are available to the owner profile.", "error");
      return;
    }
    const value = (name) => form.elements.namedItem(name);
    const name = value("businessName").value.trim();
    if (!name) {
      B.toast("Please keep a business name in the profile.", "error");
      return;
    }
    B.state.business = Object.assign({}, B.state.business, {
      name,
      type: value("businessType").value.trim(),
      city: value("businessCity").value.trim(),
      email: value("businessEmail").value.trim(),
      phone: value("businessPhone").value.trim(),
    });
    B.state.preferences = {
      emailReminders: value("emailReminders").checked,
      weeklyDigest: value("weeklyDigest").checked,
      personalDataAlerts: value("personalDataAlerts").checked,
    };
    B.log("settings", "Updated workspace details", name + " · business profile", "Workspace");
    B.closeOverlay();
    B.commit();
    B.toast("Workspace settings saved.");
  };
})();
