# Requirements Traceability Matrix

**Project:** Bantay Cyber Desk — Cybersecurity Risk and Incident Management System for Small Businesses  
**Version:** 1.0  
**Date:** 11 December 2026  
**Status:** Research prototype baseline for adviser review

---

## 1. Purpose

This document identifies the functional and non-functional requirements of Bantay Cyber Desk and traces each requirement to:

- its source in cybersecurity frameworks, Philippine law, or small-business needs;
- the part of the prototype that implements it; and
- the verification evidence collected during development.

It supports **Specific Objective 1** (identify functional and non-functional requirements) and provides the requirements baseline for **Specific Objective 4** (evaluation).

---

## 2. Scope and boundaries

### Included in the prototype

- Role-based dashboard for owner, manager, and staff
- Risk register with a plain-language likelihood × impact method
- Asset inventory linked to risks
- Control checklist with owners, priorities, and due dates
- Activity log for accountability and monitoring
- Incident reporting, response workflow, timeline, actions, and review
- Personal-data breach countdown and NPC notification decision tracking
- Cybersecurity awareness lessons and quizzes
- Printable management report and CSV exports
- Browser-based persistence and demo reset

### Excluded from the prototype

- Production authentication and authorization
- A server-side database or multi-user synchronization
- Real submission to the National Privacy Commission (NPC)
- Live network monitoring, endpoint detection, or malware scanning
- Automated vulnerability scanning or penetration testing
- Encryption at rest or encrypted backups
- Multi-tenant or enterprise deployment

These exclusions are stated so that the evaluation does not overstate what the prototype can do.

---

## 3. Requirement sources

| Code | Source | How it informs the requirements |
|---|---|---|
| **S1** | NIST Cybersecurity Framework (CSF) 2.0 | Organizes capabilities around Govern, Identify, Protect, Detect, Respond, and Recover |
| **S2** | NIST SP 800-61 Rev. 3 | Guides incident recording, response workflow, evidence/timeline, review, and improvement |
| **S3** | ISO/IEC 27005:2022 | Guides risk identification, analysis, evaluation, treatment, and residual risk |
| **S4** | RA 10173, its IRR, and NPC Circular No. 16-03 | Guides personal-data flags, the 72-hour notification reminder, NPC notification tracking, and closure safeguards |
| **S5** | Small-business context and the Mati Brew Co. scenario | Constrains the design to limited staff, limited time, no dedicated IT team, and plain-language use |
| **S6** | Project usability and accessibility decisions | Supports readable layouts, keyboard focus, reduced motion, responsive behavior, and print output |

### Requirement identification approach

1. **Framework analysis.** Each CSF 2.0 function was reviewed for a basic small-business capability that could be represented in a lightweight desk.
2. **Legal analysis.** RA 10173 and NPC breach-management guidance were translated into a personal-data flag, a 72-hour reminder, notification checkpoints, and a closure gate.
3. **Incident-response analysis.** SP 800-61r3 concepts were simplified into a visible workflow and a timestamped case record.
4. **Risk-method analysis.** ISO/IEC 27005 concepts were reduced to a two-input scoring method with treatment and residual tracking.
5. **User-context analysis.** The owner, manager, and staff roles were derived from how a small shop divides security work.
6. **Quality-attribute analysis.** Non-functional requirements were derived from usability, security, reliability, portability, and maintainability concerns.

### Small-business needs represented in the design

| Small-business need | Design response |
|---|---|
| Limited time and attention | One-screen dashboard, short forms, plain-language summaries, and a visible next action |
| No dedicated IT team | Role-based views, built-in method guidance, and simple two-input risk scoring |
| Customer and staff data must be handled carefully | Personal-data flag, 72-hour reminder, notification checkpoints, and a closure gate |
| Work is shared among a few people | Owner, manager, and staff roles; named owners; activity log and incident timeline |
| Limited budget and infrastructure | Static browser-based prototype with no server, database, or paid service required |
| Owner needs a simple progress view | Protection score, control coverage, risk posture, and a printable management report |
| Devices vary | Responsive layout for desktop, tablet, and phone; print-specific report layout |

> **Research note:** This baseline was derived from document analysis and the small-business scenario. If the thesis gathered interviews, surveys, or expert validation, merge those findings into this matrix before final submission.

---

## 4. Functional requirements

**Verification legend:** **D** = demonstration, **T** = scripted test, **I** = inspection, **E** = end-user evaluation (planned).

| ID | Requirement | Source | Implementation | Verification | Status |
|---|---|---|---|---|---|
| **FR-01** | Provide a consolidated dashboard of protection score, open incidents, risk posture, control coverage, and recent activity. | S1, S5 | `js/views-dashboard.js`, `js/core.js` | D, T | Implemented |
| **FR-02** | Restrict pages and actions according to the selected role. | S1, S5 | Role checks in `js/core.js`; routing guard and shell in `js/app.js` | D, T | Implemented |
| **FR-03** | Maintain a risk register with create, view, edit, and delete operations. | S1, S3 | `js/views-risks.js`, `js/overlays-records.js` | D, T | Implemented |
| **FR-04** | Score each risk with likelihood × impact on a 1–5 scale and map the score to a risk level. | S1, S3, S5 | Score builder and 5×5 matrix; `B.riskLevel()` in `js/core.js` | D, T | Implemented |
| **FR-05** | Record a risk owner, treatment status, target date, and treatment notes. | S1, S3 | Risk drawer and register columns | D, T | Implemented |
| **FR-06** | Record residual likelihood and residual impact after treatment. | S3 | Residual fields and score display in `js/overlays-records.js` | D, T | Implemented |
| **FR-07** | Maintain an asset inventory and link assets to risks and incidents. | S1, S3 | Assets tab in `js/views-risks.js`; asset drawer | D, T | Implemented |
| **FR-08** | Maintain a prioritized control checklist with category, owner, status, and due date. | S1, S5 | `js/views-controls.js`, `js/overlays-records.js` | D, T | Implemented |
| **FR-09** | Allow staff to update controls assigned to them without giving them full register access. | S1, S5 | Role-scoped control view in `js/views-controls.js` | D, T | Implemented |
| **FR-10** | Record user and system activity for monitoring and accountability. | S1, S2 | Activity log in `js/views-activity.js`; `B.log()` in `js/core.js` | D, T | Implemented |
| **FR-11** | Allow a user to report an incident with description, type, severity, discovery time, affected asset, and personal-data flag. | S2, S4 | Incident drawer in `js/overlays-incidents.js` | D, T | Implemented |
| **FR-12** | Progress incidents through a defined response workflow. | S2 | Report → Triage → Contain → Recover → Review → Closed in `js/overlays-incidents.js` | D, T | Implemented |
| **FR-13** | Assign an incident owner, set severity, and manage response actions with owners and due dates. | S2 | Incident drawer and action list | D, T | Implemented |
| **FR-14** | Keep a timestamped incident timeline of reports, changes, notifications, and decisions. | S2, S4 | Timeline rendering and `addTimeline()` in `js/overlays-incidents.js` | D, T | Implemented |
| **FR-15** | Require a post-incident review before closure. | S2 | Review form and closure validation | D, T | Implemented |
| **FR-16** | Start a visible 72-hour countdown for incidents flagged as involving personal data. | S4 | `B.breachInfo()`, privacy banner, and incident panel | D, T | Implemented |
| **FR-17** | Record either an NPC notification or a documented not-notifiable decision, and block closure until a decision exists. | S4 | Notification checklist, decision state, and closure gate | D, T | Implemented |
| **FR-18** | Provide short awareness lessons with quizzes, a pass mark, and best-score tracking. | S1, S5 | `js/views-awareness.js`, `js/overlays-lessons.js` | D, T | Implemented |
| **FR-19** | Generate a printable management report for the owner. | S1, S5 | `js/views-reports.js`, print rules in `css/responsive.css` | D, T | Implemented |
| **FR-20** | Export risk, control, incident, training, and activity data to CSV. | S1, S5 | Export handlers in `js/views-reports.js` and related view modules | D, T | Implemented |
| **FR-21** | Search and filter the risk register, activity log, and incident list. | S5 | Search fields and severity/stage filters | D, T | Implemented |
| **FR-22** | Manage workspace details and restore the original demo data. | S1, S5 | Settings and reset actions in `js/overlays-shared.js` | D, T | Implemented |

---

## 5. Non-functional requirements

| ID | Category | Requirement | How it is addressed | Verification | Status |
|---|---|---|---|---|---|
| **NFR-01** | Usability | A small-business user should understand the main tasks without special cybersecurity training. | Plain-language labels, inline guidance, a method tab, example risks, and role-specific dashboards | I, E | Implemented; formal UAT pending |
| **NFR-02** | Usability | Common tasks should be learnable with minimal assistance. | Consistent navigation, one primary action per panel, readable form grouping | I, E | Implemented; formal UAT pending |
| **NFR-03** | Accessibility | The interface should support keyboard use, visible focus, readable contrast, and reduced motion. | Focus styles, semantic buttons/forms, `prefers-reduced-motion` rules | I | Partially verified; formal audit pending |
| **NFR-04** | Responsiveness | The system should work on desktop, tablet, and phone widths without horizontal overflow. | Breakpoints in `css/responsive.css`; tested at 360, 390, 768, 920, 1000, and 1440 px | T | Implemented and tested |
| **NFR-05** | Printability | The management report should print cleanly on A4. | Dedicated print styles; tested as a two-page A4 PDF | T | Implemented and tested |
| **NFR-06** | Portability | The prototype should run without a build step or server-side dependency. | Plain HTML, CSS, and JavaScript; self-hosted fonts; static GitHub Pages deployment | I, T | Implemented and tested |
| **NFR-07** | Reliability | Changes should persist across reloads on the same browser. | `localStorage` key and load/save lifecycle in `js/core.js` | T | Implemented and tested |
| **NFR-08** | Data integrity | The system should validate required inputs and guard destructive actions. | Required-field checks, review length validation, confirmation dialogs, closure gates | T | Implemented and tested |
| **NFR-09** | Security | Access to pages and actions should follow the selected role. | Route guard and action-level permission checks | T | Implemented; prototype-level only |
| **NFR-10** | Security | User-entered text should be rendered safely. | HTML escaping through `B.esc()` before rendering | I, T | Implemented; formal security test pending |
| **NFR-11** | Privacy | Demo data should remain in the browser and should not be sent to a server. | No backend, no analytics, no external data calls; local-only storage | I, T | Implemented and tested |
| **NFR-12** | Auditability | Important changes should record who did them and when. | Activity log entries; incident timeline with user and timestamp | I, T | Implemented |
| **NFR-13** | Maintainability | The code should be divided by concern and documented. | Separate CSS/JS modules, README, and this requirements document | I | Implemented |
| **NFR-14** | Recoverability | Users should be able to restore the demo after experimentation. | Reset demo action with confirmation | T | Implemented and tested |
| **NFR-15** | Compatibility | The prototype should run in modern browsers. | Standards-based HTML/CSS/JS; tested in Chromium | T | Chromium verified; cross-browser test pending |

---

## 6. Risk assessment method (Specific Objective 2)

### 6.1 Inputs

The method uses only two inputs, each scored from **1 to 5**:

| Score | Likelihood | Impact |
|---:|---|---|
| 1 | Rare | Minor |
| 2 | Unlikely | Moderate |
| 3 | Possible | Significant |
| 4 | Likely | Major |
| 5 | Almost certain | Severe |

### 6.2 Formula and levels

```text
Risk score = likelihood × impact
```

| Score | Level |
|---:|---|
| 1–4 | Low |
| 5–9 | Moderate |
| 10–16 | High |
| 17–25 | Critical |

### 6.3 Treatment and residual risk

Each risk records:

- a named owner;
- a treatment status (open, treating, treated, accepted);
- a target date;
- treatment notes; and
- optional residual likelihood and impact after controls are applied.

The system displays both the original and residual scores so the owner can see whether treatment is reducing exposure.

### 6.4 Why the method is usable without special training

- Only two judgments are required.
- The scale uses everyday words rather than probabilities or monetary estimates.
- A visual 5×5 matrix shows how the two inputs combine.
- The score is calculated automatically.
- The method tab explains the levels and gives guidance in plain language.
- The result is linked directly to one owner and one treatment status.

### 6.5 Method limitations

- The scores are ordinal judgments, not statistically calibrated probabilities.
- Different owners may interpret the same anchor differently; calibration examples help.
- The method does not calculate annualized loss expectancy or perform a full quantitative ISO/IEC 27005 analysis.
- Residual risk depends on the quality of the evidence that a control is actually working.

---

## 7. Traceability to the study objectives

| Study objective | Requirements that support it | Evidence |
|---|---|---|
| **General:** Develop a Cybersecurity Risk and Incident Management System for small businesses | FR-01 to FR-22; NFR-01 to NFR-15 | Working prototype, live deployment, QA summary |
| **1.** Identify functional and non-functional requirements | Sections 3–5 of this document | Source mapping, requirement IDs, implementation references |
| **2.** Design a risk assessment method usable without special training | FR-04, FR-05, FR-06; Section 6 | 1–5 likelihood × impact method, matrix, residual scoring |
| **3.** Develop incident recording, activity monitoring, and awareness modules | FR-10 to FR-18 | Activity log, incident desk, privacy clock, lessons, quizzes |
| **4.** Evaluate functionality, usability, security, reliability, and user acceptance | FR and NFR verification columns; `docs/evaluation-plan.md` | Preliminary QA evidence plus planned formal evaluation |

---

## 8. Verification evidence

The following checks were performed during development on **11 December 2026**. They are internal quality-assurance evidence, not a substitute for the formal evaluation in Objective 4.

| ID | Check | Result |
|---|---|---|
| **QA-01** | JavaScript syntax check on all application scripts | Pass |
| **QA-02** | Landing page and all seven main routes load | Pass; no console or page errors |
| **QA-03** | Risk, asset, and control create/edit/delete flows, including reload persistence | Pass |
| **QA-04** | Owner, manager, and staff permission boundaries and staff route guard | Pass |
| **QA-05** | Incident report, workflow, review gate, privacy decision, closure, and reopen flows | Pass |
| **QA-06** | Responsive layout at 360, 390, 768, 920, 1000, and 1440 px | Pass; no horizontal overflow |
| **QA-07** | Management report print output | Pass; clean two-page A4 PDF |
| **QA-08** | Public GitHub Pages deployment and asset delivery | Pass; all routes and static assets returned HTTP 200 |

### QA limitations

- Tests were executed in Chromium through Playwright; Firefox and Safari were not formally tested.
- Automated checks confirm behavior, not user satisfaction.
- Security checks cover role behavior and input handling at prototype level; they are not a penetration test.
- Formal usability, security, reliability, and user-acceptance evaluation is still required.

---

## 9. Open items before final submission

1. Align requirement IDs and wording with the final Chapter 1 objectives and Chapter 3 methodology.
2. Add any interview, survey, or expert-validation findings used to identify small-business needs.
3. Confirm the treatment-status vocabulary with the adviser.
4. Conduct the formal evaluation in `docs/evaluation-plan.md` and replace the preliminary evidence with actual results.
5. Document the prototype limitations clearly in the thesis, especially demo authentication, browser-only storage, and the legal limits of the 72-hour reminder.

---

## 10. References

- National Institute of Standards and Technology. (2024). *The NIST Cybersecurity Framework (CSF) 2.0* (NIST CSWP 29). https://doi.org/10.6028/NIST.CSWP.29
- National Institute of Standards and Technology. (2025). *Incident Response Recommendations and Considerations for Cybersecurity Risk Management: A CSF 2.0 Community Profile* (NIST SP 800-61 Rev. 3). https://doi.org/10.6028/NIST.SP.800-61r3
- International Organization for Standardization. (2022). *ISO/IEC 27005:2022 — Information security, cybersecurity and privacy protection — Guidance on managing information security risks.*
- Republic Act No. 10173. *Data Privacy Act of 2012.* https://privacy.gov.ph/data-privacy-act/
- National Privacy Commission. *Implementing Rules and Regulations of the Data Privacy Act of 2012.* https://privacy.gov.ph/implementing-rules-regulations-data-privacy-act-2012/
- National Privacy Commission. (2016). *NPC Circular No. 16-03: Personal Data Breach Management.* https://privacy.gov.ph/wp-content/uploads/2016/12/sgd-npc-circular-16-03-personal-data-breach-management.pdf
- National Privacy Commission. *Breach Reporting.* https://privacy.gov.ph/pips-and-pics/breach-reporting

---

*This is a research prototype. The 72-hour reminder supports a notification decision; it is not legal advice.*
