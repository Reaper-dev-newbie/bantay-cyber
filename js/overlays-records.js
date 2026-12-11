/* =========================================================
   Bantay Cyber Desk — record drawers
   Risk, asset and control forms
   ========================================================= */

(function () {
  "use strict";

  const B = window.Bantay;
  if (!B) return;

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

  function assetOptions(selected, blankLabel) {
    return (
      `<option value="" ${!selected ? "selected" : ""}>${B.esc(blankLabel || "Not linked")}</option>` +
      B.state.assets.map((asset) => option(asset.id, asset.name, selected)).join("")
    );
  }

  function riskOptions(selected) {
    return (
      `<option value="" ${!selected ? "selected" : ""}>No linked risk</option>` +
      B.state.risks
        .map((risk) =>
          option(risk.id, `${risk.title} · ${B.riskLevel(B.riskScore(risk))}`, selected)
        )
        .join("")
    );
  }

  function levelColor(level) {
    return (
      {
        Critical: "var(--critical)",
        High: "var(--high)",
        Moderate: "var(--moderate)",
        Low: "var(--low)",
      }[level] || "var(--ink)"
    );
  }

  function levelHelper(level) {
    return (
      {
        Low: "Low — note it and review the register at a steady interval.",
        Moderate: "Moderate — choose a treatment, an owner and a target date.",
        High: "High — give it a near-term plan and check progress this month.",
        Critical: "Critical — the owner should treat this as a priority now.",
      }[level] || ""
    );
  }

  function importanceBadge(importance) {
    return (
      {
        critical: "badge-critical",
        high: "badge-high",
        medium: "badge-moderate",
        low: "badge-low",
      }[importance] || "badge-neutral"
    );
  }

  function closeButton() {
    return `<button type="button" class="drawer-close" data-action="close-overlay" aria-label="Close">${B.icon(
      "x",
      15
    )}</button>`;
  }

  /* ——— Risk drawer ————————————————————————— */

  B.overlayRenderers.risk = function riskOverlay(payload) {
    const risk = payload && payload.id ? B.riskById(payload.id) : null;
    if (payload && payload.id && !risk) return "";
    const user = B.currentUser();
    const data = risk || {
      title: "",
      assetId: "",
      threatId: "phishing",
      likelihood: 3,
      impact: 3,
      status: "open",
      ownerId: user.id,
      targetDate: B.dateOffsetKey(14),
      residualLikelihood: null,
      residualImpact: null,
      notes: "",
    };
    const score = Number(data.likelihood) * Number(data.impact);
    const level = B.riskLevel(score);
    const canManage = B.canManage();
    const residualOpen = Boolean(data.residualLikelihood && data.residualImpact);
    const scaleLabels = ["Rare", "Unlikely", "Possible", "Likely", "Almost certain"];
    const impactLabels = ["Minor", "Moderate", "Significant", "Major", "Severe"];

    const ratingRow = (name, selected, left, right) => `<div class="rating-factor">
      <span>${B.esc(B.capitalize(name))} <small>1 ${left} – 5 ${right}</small></span>
      <div class="rating-scale">
        ${[1, 2, 3, 4, 5]
          .map(
            (number) => `<label class="scale-option">
              <input type="radio" name="${name}" value="${number}" data-change="risk-score-input" ${
              Number(selected) === number ? "checked" : ""
            }>
              <span>${number}</span>
            </label>`
          )
          .join("")}
      </div>
      <div class="scale-labels"><span>1 ${B.esc(left)}</span><span>5 ${B.esc(right)}</span></div>
    </div>`;

    return `<div class="drawer-scrim" data-action="close-overlay"></div>
    <aside class="drawer" role="dialog" aria-modal="true" aria-label="${
      risk ? "Risk detail" : "Add a risk"
    }">
      <form class="drawer-form" data-form="risk" ${risk ? `data-id="${B.esc(risk.id)}"` : ""}>
        <header class="drawer-head">
          <div class="drawer-head-copy">
            <div class="drawer-kicker">${B.icon("shield-alert", 12)} ${
      risk ? `Risk register · ${B.esc(risk.id)}` : "Risk register · new entry"
    }</div>
            <h2 class="drawer-title">${B.esc(risk ? risk.title : "Add a risk")}</h2>
            <p class="drawer-sub">Score the risk with likelihood × impact, name one owner, and
            choose a sensible treatment.</p>
            ${
              risk
                ? `<div class="drawer-badges">
                    <span class="badge ${B.levelBadgeClass(level)}">${level} · ${score}</span>
                    <span class="treatment-pill ${B.riskStatusClass(risk.status)}"><span class="dot"></span>${B.esc(
                    B.riskStatusLabel(risk.status)
                  )}</span>
                  </div>`
                : ""
            }
          </div>
          ${closeButton()}
        </header>
        <div class="drawer-body">
          <div class="score-builder">
            <div class="score-builder-head">Score builder <span>Likelihood × impact</span></div>
            <div class="rating-grid">
              ${ratingRow("likelihood", data.likelihood, "Rare", "Almost certain")}
              ${ratingRow("impact", data.impact, "Minor", "Severe")}
            </div>
            <div class="rating-helper" data-risk-helper>${B.esc(levelHelper(level))}</div>
            <div class="risk-live-preview">
              <span class="preview-label">Current level</span>
              <span class="preview-result">
                <strong data-risk-score style="color:${levelColor(level)}">${score}</strong>
                <span class="badge ${B.levelBadgeClass(level)}" data-risk-level>${level}</span>
              </span>
            </div>
          </div>

          <div class="form-grid">
            <div class="field field-full">
              <label for="risk-title">Risk statement</label>
              <input class="input" id="risk-title" name="title" type="text" required maxlength="160"
                placeholder="For example: Customer list stolen through a phishing email"
                value="${B.esc(data.title)}">
            </div>
            <div class="field">
              <label for="risk-asset">Asset at risk</label>
              <select class="select" id="risk-asset" name="assetId">
                ${assetOptions(data.assetId, "No asset linked")}
              </select>
            </div>
            <div class="field">
              <label for="risk-threat">Threat scenario</label>
              <select class="select" id="risk-threat" name="threatId">
                ${B.THREATS.map((threat) => option(threat.id, threat.label, data.threatId)).join("")}
              </select>
            </div>
            <div class="field">
              <label for="risk-owner">Risk owner</label>
              <select class="select" id="risk-owner" name="ownerId">
                ${userOptions(data.ownerId)}
              </select>
            </div>
            <div class="field">
              <label for="risk-status">Treatment status</label>
              <select class="select" id="risk-status" name="status">
                ${option("open", "Open", data.status)}
                ${option("treating", "Treating", data.status)}
                ${option("treated", "Treated", data.status)}
                ${option("accepted", "Accepted", data.status)}
              </select>
            </div>
            <div class="field">
              <label for="risk-target">Target date</label>
              <input class="input" id="risk-target" name="targetDate" type="date" required value="${B.esc(
                data.targetDate || ""
              )}">
            </div>
            <div class="field">
              <span class="field-label">Plain-language notes</span>
              <span class="field-note">What would make it happen? What is already in place?</span>
            </div>
            <div class="field field-full">
              <textarea class="textarea" name="notes" rows="3" maxlength="900"
                placeholder="Keep it short and honest. Add the context a new manager would need."
                aria-label="Risk notes">${B.esc(data.notes || "")}</textarea>
            </div>
          </div>

          <details class="residual-box" ${residualOpen ? "open" : ""}>
            <summary>Residual score after treatment <span>Optional · re-score when a control is in place ${B.icon(
              "chevron-down",
              11
            )}</span></summary>
            <div class="residual-content">
              <div class="residual-fields">
                <div class="field">
                  <label for="risk-residual-likelihood">Residual likelihood</label>
                  <select class="select" id="risk-residual-likelihood" name="residualLikelihood">
                    <option value="">Not assessed</option>
                    ${[1, 2, 3, 4, 5]
                      .map((number) =>
                        option(number, `${number} · ${scaleLabels[number - 1]}`, data.residualLikelihood)
                      )
                      .join("")}
                  </select>
                </div>
                <div class="field">
                  <label for="risk-residual-impact">Residual impact</label>
                  <select class="select" id="risk-residual-impact" name="residualImpact">
                    <option value="">Not assessed</option>
                    ${[1, 2, 3, 4, 5]
                      .map((number) =>
                        option(number, `${number} · ${impactLabels[number - 1]}`, data.residualImpact)
                      )
                      .join("")}
                  </select>
                </div>
              </div>
            </div>
          </details>

          <div class="inline-note">
            ${B.icon("info", 14)}
            <span>A risk is not a promise of disaster. It is a short, honest note about what could
            interrupt the shop, so the owner can decide what to do next.</span>
          </div>
        </div>
        <footer class="drawer-foot">
          <div>
            ${
              risk
                ? `<button type="button" class="btn btn-ghost btn-sm" data-action="delete-risk" data-id="${B.esc(
                    risk.id
                  )}">${B.icon("trash", 13)} Delete risk</button>`
                : `<span class="foot-hint">Saved to the risk register</span>`
            }
          </div>
          <div class="drawer-foot-right">
            <button type="button" class="btn btn-ghost" data-action="close-overlay">Cancel</button>
            <button type="submit" class="btn btn-primary">${risk ? "Save changes" : "Add risk"}</button>
          </div>
        </footer>
      </form>
    </aside>`;
  };

  B.actions["open-risk"] = function openRisk(el) {
    const id = el.getAttribute("data-id");
    if (!B.riskById(id)) {
      B.toast("That risk could not be found.", "error");
      return;
    }
    B.openOverlay("risk", { id });
  };

  B.actions["add-risk"] = function addRisk() {
    B.openOverlay("risk");
  };

  B.changes["risk-score-input"] = function riskScoreInput(el) {
    const form = el.closest('form[data-form="risk"]');
    if (!form) return;
    const likelihood = Number((form.elements.namedItem("likelihood") || {}).value);
    const impact = Number((form.elements.namedItem("impact") || {}).value);
    if (!likelihood || !impact) return;
    const score = likelihood * impact;
    const level = B.riskLevel(score);
    const scoreNode = form.querySelector("[data-risk-score]");
    const levelNode = form.querySelector("[data-risk-level]");
    const helper = form.querySelector("[data-risk-helper]");
    if (scoreNode) {
      scoreNode.textContent = String(score);
      scoreNode.style.color = levelColor(level);
    }
    if (levelNode) {
      levelNode.textContent = level;
      levelNode.className = `badge ${B.levelBadgeClass(level)}`;
    }
    if (helper) helper.textContent = levelHelper(level);
  };

  B.forms.risk = function saveRisk(form) {
    const value = (name) => form.elements.namedItem(name);
    const title = value("title").value.trim();
    if (title.length < 3) {
      B.toast("Please give the risk a short, clear title.", "error");
      return;
    }
    const likelihood = Number(value("likelihood").value);
    const impact = Number(value("impact").value);
    if (!likelihood || !impact) {
      B.toast("Choose a likelihood and an impact from 1 to 5.", "error");
      return;
    }
    const residualLikelihood = value("residualLikelihood").value
      ? Number(value("residualLikelihood").value)
      : null;
    const residualImpact = value("residualImpact").value
      ? Number(value("residualImpact").value)
      : null;
    const payload = {
      title,
      assetId: value("assetId").value,
      threatId: value("threatId").value,
      likelihood,
      impact,
      status: value("status").value,
      ownerId: value("ownerId").value,
      targetDate: value("targetDate").value,
      residualLikelihood,
      residualImpact,
      notes: value("notes").value.trim(),
    };
    const id = form.getAttribute("data-id");
    const existing = id ? B.riskById(id) : null;
    const score = likelihood * impact;
    const level = B.riskLevel(score);
    if (existing) {
      Object.assign(existing, payload, { updatedAt: new Date().toISOString() });
    } else {
      B.state.risks.push(
        Object.assign(
          {
            id: B.uid("r"),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          payload
        )
      );
    }
    B.log(
      "risk",
      existing ? "Updated a risk" : "Added a risk",
      `${title} · ${level} (${score})`,
      "Risk"
    );
    B.closeOverlay();
    B.commit();
    B.toast(existing ? "Risk updated." : "Risk added to the register.");
  };

  B.actions["delete-risk"] = function deleteRisk(el) {
    const risk = B.riskById(el.getAttribute("data-id"));
    if (!risk) return;
    if (!B.canManage()) {
      B.toast("Only the owner or manager can delete a risk.", "error");
      return;
    }
    B.askConfirm({
      title: "Delete this risk?",
      message: `“${risk.title}” will be removed from the register. Any controls linked to it will stay, but will no longer be linked.`,
      confirmLabel: "Delete risk",
      danger: true,
      onCancel() {
        B.openOverlay("risk", { id: risk.id });
      },
      onConfirm() {
        B.state.risks = B.state.risks.filter((entry) => entry.id !== risk.id);
        B.state.controls.forEach((control) => {
          if (control.linkedRiskId === risk.id) control.linkedRiskId = null;
        });
        B.log("risk", "Deleted a risk", risk.title, "Risk");
        B.save();
        B.render();
        B.renderOverlay();
        B.toast("Risk removed from the register.");
      },
    });
  };

  /* ——— Asset drawer ———————————————————————— */

  B.overlayRenderers.asset = function assetOverlay(payload) {
    const asset = payload && payload.id ? B.assetById(payload.id) : null;
    if (payload && payload.id && !asset) return "";
    const user = B.currentUser();
    const data = asset || {
      name: "",
      type: "Device",
      importance: "medium",
      ownerId: user.id,
      lastReview: B.todayKey(),
      notes: "",
    };
    const linked = asset
      ? B.sortedRisks(B.state.risks.filter((risk) => risk.assetId === asset.id))
      : [];

    return `<div class="drawer-scrim" data-action="close-overlay"></div>
    <aside class="drawer" role="dialog" aria-modal="true" aria-label="${
      asset ? "Asset detail" : "Add an asset"
    }">
      <form class="drawer-form" data-form="asset" ${asset ? `data-id="${B.esc(asset.id)}"` : ""}>
        <header class="drawer-head">
          <div class="drawer-head-copy">
            <div class="drawer-kicker">${B.icon(B.typeIcon(data.type), 12)} ${
      asset ? "Asset inventory · identify" : "Asset inventory · new record"
    }</div>
            <h2 class="drawer-title">${B.esc(asset ? asset.name : "Add an asset")}</h2>
            <p class="drawer-sub">A short asset list is enough. Focus on the things that hold
            customer data, money, or the ability to keep serving.</p>
            ${
              asset
                ? `<div class="drawer-badges">
                    <span class="badge ${importanceBadge(asset.importance)}">${B.esc(
                    B.capitalize(asset.importance)
                  )} importance</span>
                    <span class="badge badge-neutral">${B.esc(asset.type)}</span>
                    <span class="badge badge-neutral">${linked.length} linked ${B.plural(
                    linked.length,
                    "risk"
                  )}</span>
                  </div>`
                : ""
            }
          </div>
          ${closeButton()}
        </header>
        <div class="drawer-body">
          <div class="form-grid">
            <div class="field field-full">
              <label for="asset-name">Asset name</label>
              <input class="input" id="asset-name" name="name" type="text" required maxlength="120"
                placeholder="For example: Front counter POS" value="${B.esc(data.name)}">
            </div>
            <div class="field">
              <label for="asset-type">Type</label>
              <select class="select" id="asset-type" name="type">
                ${option("Device", "Device", data.type)}
                ${option("Account", "Account", data.type)}
                ${option("Data", "Data", data.type)}
                ${option("Online service", "Online service", data.type)}
              </select>
            </div>
            <div class="field">
              <label for="asset-importance">Importance</label>
              <select class="select" id="asset-importance" name="importance">
                ${option("critical", "Critical · the shop stops without it", data.importance)}
                ${option("high", "High · serious disruption", data.importance)}
                ${option("medium", "Medium · inconvenient but recoverable", data.importance)}
                ${option("low", "Low · minor impact", data.importance)}
              </select>
            </div>
            <div class="field">
              <label for="asset-owner">Caretaker</label>
              <select class="select" id="asset-owner" name="ownerId">
                ${userOptions(data.ownerId)}
              </select>
            </div>
            <div class="field">
              <label for="asset-review">Last reviewed</label>
              <input class="input" id="asset-review" name="lastReview" type="date" value="${B.esc(
                data.lastReview || ""
              )}">
            </div>
            <div class="field field-full">
              <label for="asset-notes">What lives here?</label>
              <textarea class="textarea" id="asset-notes" name="notes" rows="3" maxlength="600"
                placeholder="What data or access does this asset hold? Who relies on it?"
                aria-label="Asset notes">${B.esc(data.notes || "")}</textarea>
            </div>
          </div>

          ${
            asset
              ? `<div class="drawer-section">
                  <div class="drawer-section-head">
                    <h3>Linked risks <span>${linked.length}</span></h3>
                    <span class="field-inline-hint">Open a risk to review its treatment</span>
                  </div>
                  ${
                    linked.length
                      ? `<div class="notify-list">${linked
                          .map((risk) => {
                            const level = B.riskLevel(B.riskScore(risk));
                            return `<button type="button" class="notify-item" data-action="open-risk" data-id="${B.esc(
                              risk.id
                            )}">
                              <span class="risk-icon ${level.toLowerCase()}">${B.icon("shield-alert", 13)}</span>
                              <span class="notify-copy">
                                <strong>${B.esc(risk.title)}</strong>
                                <span>${level} · score ${B.riskScore(risk)} · ${B.esc(
                              B.riskStatusLabel(risk.status)
                            )}</span>
                              </span>
                            </button>`;
                          })
                          .join("")}</div>`
                      : `<div class="inline-note">${B.icon(
                          "shield-check",
                          14
                        )}<span>No risks are linked to this asset yet. If it matters, add the risk to the register.</span></div>`
                  }
                </div>`
              : ""
          }

          <div class="inline-note">
            ${B.icon("info", 14)}
            <span>Examples: the POS, the business email, the loyalty list, the owner's laptop,
            supplier accounts, payroll files and the shop router.</span>
          </div>
        </div>
        <footer class="drawer-foot">
          <div>
            ${
              asset
                ? `<button type="button" class="btn btn-ghost btn-sm" data-action="delete-asset" data-id="${B.esc(
                    asset.id
                  )}">${B.icon("trash", 13)} Delete asset</button>`
                : `<span class="foot-hint">Saved to the asset inventory</span>`
            }
          </div>
          <div class="drawer-foot-right">
            <button type="button" class="btn btn-ghost" data-action="close-overlay">Cancel</button>
            <button type="submit" class="btn btn-primary">${asset ? "Save changes" : "Add asset"}</button>
          </div>
        </footer>
      </form>
    </aside>`;
  };

  B.actions["open-asset"] = function openAsset(el) {
    const id = el.getAttribute("data-id");
    if (!B.assetById(id)) {
      B.toast("That asset could not be found.", "error");
      return;
    }
    B.openOverlay("asset", { id });
  };

  B.actions["add-asset"] = function addAsset() {
    B.openOverlay("asset");
  };

  B.forms.asset = function saveAsset(form) {
    const value = (name) => form.elements.namedItem(name);
    const name = value("name").value.trim();
    if (name.length < 2) {
      B.toast("Please give the asset a short name.", "error");
      return;
    }
    const payload = {
      name,
      type: value("type").value,
      importance: value("importance").value,
      ownerId: value("ownerId").value,
      lastReview: value("lastReview").value,
      notes: value("notes").value.trim(),
    };
    const id = form.getAttribute("data-id");
    const existing = id ? B.assetById(id) : null;
    if (existing) {
      Object.assign(existing, payload);
    } else {
      B.state.assets.push(Object.assign({ id: B.uid("a") }, payload));
    }
    B.log(
      "risk",
      existing ? "Updated an asset" : "Added an asset",
      `${name} · ${payload.type}`,
      "Asset"
    );
    B.closeOverlay();
    B.commit();
    B.toast(existing ? "Asset updated." : "Asset added to the inventory.");
  };

  B.actions["delete-asset"] = function deleteAsset(el) {
    const asset = B.assetById(el.getAttribute("data-id"));
    if (!asset) return;
    if (!B.canManage()) {
      B.toast("Only the owner or manager can delete an asset.", "error");
      return;
    }
    const linked = B.state.risks.filter((risk) => risk.assetId === asset.id);
    if (linked.length) {
      B.toast(
        `This asset still has ${linked.length} linked ${B.plural(
          linked.length,
          "risk"
        )}. Re-link or delete those risks first.`,
        "error"
      );
      return;
    }
    B.askConfirm({
      title: "Delete this asset?",
      message: `“${asset.name}” will be removed from the asset inventory.`,
      confirmLabel: "Delete asset",
      danger: true,
      onCancel() {
        B.openOverlay("asset", { id: asset.id });
      },
      onConfirm() {
        B.state.assets = B.state.assets.filter((entry) => entry.id !== asset.id);
        B.log("risk", "Removed an asset", asset.name, "Asset");
        B.save();
        B.render();
        B.renderOverlay();
        B.toast("Asset removed from the inventory.");
      },
    });
  };

  /* ——— Control drawer ——————————————————————— */

  B.overlayRenderers.control = function controlOverlay(payload) {
    const control = payload && payload.id ? B.byId(B.state.controls, payload.id) : null;
    if (payload && payload.id && !control) return "";
    const user = B.currentUser();
    const manage = B.canManage();
    const editable = manage;
    const data = control || {
      title: "",
      description: "",
      category: B.CATEGORY_ORDER[0],
      priority: "medium",
      status: "todo",
      ownerId: user.id,
      dueDate: B.dateOffsetKey(14),
      linkedRiskId: null,
    };
    const categories = [...B.CATEGORY_ORDER];
    if (data.category && !categories.includes(data.category)) categories.push(data.category);
    const disabled = editable ? "" : "disabled";

    return `<div class="drawer-scrim" data-action="close-overlay"></div>
    <aside class="drawer" role="dialog" aria-modal="true" aria-label="${
      control ? "Control detail" : "Add a control"
    }">
      <form class="drawer-form" data-form="control" ${control ? `data-id="${B.esc(control.id)}"` : ""}>
        <header class="drawer-head">
          <div class="drawer-head-copy">
            <div class="drawer-kicker">${B.icon("clipboard-check", 12)} Control checklist · protect</div>
            <h2 class="drawer-title">${B.esc(control ? control.title : "Add a control")}</h2>
            <p class="drawer-sub">A control is a small, repeatable safeguard. Name one owner and a
            target date so it does not float.</p>
            ${
              control
                ? `<div class="drawer-badges">
                    <span class="badge badge-neutral">${B.esc(control.category)}</span>
                    <span class="priority-flag ${B.esc(control.priority)}">${B.esc(
                    B.capitalize(control.priority)
                  )} priority</span>
                    <span class="badge ${
                      control.status === "done"
                        ? "badge-green"
                        : control.status === "progress"
                        ? "badge-amber"
                        : "badge-neutral"
                    }">${B.esc(B.STATUS_LABELS[control.status] || control.status)}</span>
                  </div>`
                : ""
            }
          </div>
          ${closeButton()}
        </header>
        <div class="drawer-body">
          ${
            !editable
              ? `<div class="inline-note">${B.icon(
                  "info",
                  14
                )}<span>You can update the status of your assigned controls from the checklist.
                This detailed view is read-only for the staff demo profile.</span></div>`
              : ""
          }
          <div class="form-grid">
            <div class="field field-full">
              <label for="control-title">Control</label>
              <input class="input" id="control-title" name="title" type="text" required maxlength="160"
                placeholder="For example: Turn on MFA for business email"
                value="${B.esc(data.title)}" ${disabled}>
            </div>
            <div class="field field-full">
              <label for="control-description">What does done look like?</label>
              <textarea class="textarea" id="control-description" name="description" rows="3"
                maxlength="700" placeholder="Describe the simple action that makes this real."
                aria-label="Control description" ${disabled}>${B.esc(data.description || "")}</textarea>
            </div>
            <div class="field">
              <label for="control-category">Category</label>
              <select class="select" id="control-category" name="category" ${disabled}>
                ${categories.map((category) => option(category, category, data.category)).join("")}
              </select>
            </div>
            <div class="field">
              <label for="control-priority">Priority</label>
              <select class="select" id="control-priority" name="priority" ${disabled}>
                ${option("critical", "Critical", data.priority)}
                ${option("high", "High", data.priority)}
                ${option("medium", "Medium", data.priority)}
                ${option("low", "Low", data.priority)}
              </select>
            </div>
            <div class="field">
              <label for="control-status">Status</label>
              <select class="select" id="control-status" name="status" ${disabled}>
                ${option("todo", "To do", data.status)}
                ${option("progress", "In progress", data.status)}
                ${option("done", "Done", data.status)}
              </select>
            </div>
            <div class="field">
              <label for="control-owner">Owner</label>
              <select class="select" id="control-owner" name="ownerId" ${disabled}>
                ${userOptions(data.ownerId)}
              </select>
            </div>
            <div class="field">
              <label for="control-due">Target date</label>
              <input class="input" id="control-due" name="dueDate" type="date" value="${B.esc(
                data.dueDate || ""
              )}" ${disabled}>
            </div>
            <div class="field">
              <label for="control-risk">Linked risk</label>
              <select class="select" id="control-risk" name="linkedRiskId" ${disabled}>
                ${riskOptions(data.linkedRiskId)}
              </select>
            </div>
          </div>
          ${
            control
              ? `<div class="inline-note">${B.icon("refresh", 14)}<span>Last updated ${B.esc(
                  B.formatDateTime(control.lastUpdated)
                )} by the workspace team. Status changes are recorded in the activity log.</span></div>`
              : ""
          }
        </div>
        <footer class="drawer-foot">
          <div>
            ${
              control && manage
                ? `<button type="button" class="btn btn-ghost btn-sm" data-action="delete-control" data-id="${B.esc(
                    control.id
                  )}">${B.icon("trash", 13)} Delete control</button>`
                : `<span class="foot-hint">${
                    editable ? "Saved to the checklist" : "Read-only staff view"
                  }</span>`
            }
          </div>
          <div class="drawer-foot-right">
            <button type="button" class="btn btn-ghost" data-action="close-overlay">${
              editable ? "Cancel" : "Close"
            }</button>
            ${
              editable
                ? `<button type="submit" class="btn btn-primary">${
                    control ? "Save changes" : "Add control"
                  }</button>`
                : ""
            }
          </div>
        </footer>
      </form>
    </aside>`;
  };

  B.actions["open-control"] = function openControl(el) {
    const id = el.getAttribute("data-id");
    if (!B.byId(B.state.controls, id)) {
      B.toast("That control could not be found.", "error");
      return;
    }
    B.openOverlay("control", { id });
  };

  B.actions["add-control"] = function addControl() {
    if (!B.canManage()) {
      B.toast("Only the owner or manager can add a control.", "error");
      return;
    }
    B.openOverlay("control");
  };

  B.forms.control = function saveControl(form) {
    if (!B.canManage()) {
      B.toast("Only the owner or manager can edit a control.", "error");
      return;
    }
    const value = (name) => form.elements.namedItem(name);
    const title = value("title").value.trim();
    if (title.length < 3) {
      B.toast("Please give the control a clear title.", "error");
      return;
    }
    const status = value("status").value;
    const payload = {
      title,
      description: value("description").value.trim(),
      category: value("category").value,
      priority: value("priority").value,
      status,
      ownerId: value("ownerId").value,
      dueDate: value("dueDate").value,
      linkedRiskId: value("linkedRiskId").value || null,
      lastUpdated: new Date().toISOString(),
    };
    const id = form.getAttribute("data-id");
    const existing = id ? B.byId(B.state.controls, id) : null;
    if (existing) {
      Object.assign(existing, payload);
    } else {
      B.state.controls.push(Object.assign({ id: B.uid("c") }, payload));
    }
    B.log(
      "control",
      existing ? "Updated a control" : "Added a control",
      `${title} · ${B.STATUS_LABELS[status] || status}`,
      "Control"
    );
    B.closeOverlay();
    B.commit();
    B.toast(existing ? "Control updated." : "Control added to the checklist.");
  };

  B.actions["delete-control"] = function deleteControl(el) {
    const control = B.byId(B.state.controls, el.getAttribute("data-id"));
    if (!control) return;
    if (!B.canManage()) {
      B.toast("Only the owner or manager can delete a control.", "error");
      return;
    }
    B.askConfirm({
      title: "Delete this control?",
      message: `“${control.title}” will be removed from the checklist. The activity log will keep the record of this change.`,
      confirmLabel: "Delete control",
      danger: true,
      onCancel() {
        B.openOverlay("control", { id: control.id });
      },
      onConfirm() {
        B.state.controls = B.state.controls.filter((entry) => entry.id !== control.id);
        B.log("control", "Deleted a control", control.title, "Control");
        B.save();
        B.render();
        B.renderOverlay();
        B.toast("Control removed from the checklist.");
      },
    });
  };
})();
