# Bantay Cyber Desk

A working research prototype of a **cybersecurity risk and incident management system for small businesses**, built for the fictional **Mati Brew Co.** of Mati City, Davao Oriental.

The prototype turns framework language from **NIST CSF 2.0**, **NIST SP 800-61 Rev. 3**, **ISO/IEC 27005**, and the **Philippine Data Privacy Act (RA 10173)** into a calm, plain-language desk that a small team can actually use.

> **Research prototype.** Every person, risk, incident, and training record is fictional sample data. The workspace lives entirely in this browser. The 72-hour privacy reminder supports a decision; it is not legal advice.

**Live demo:** [https://reaper-dev-newbie.github.io/bantay-cyber/](https://reaper-dev-newbie.github.io/bantay-cyber/)

**Public source:** [https://github.com/Reaper-dev-newbie/bantay-cyber](https://github.com/Reaper-dev-newbie/bantay-cyber)

---

## Run the prototype

No install or build step is required.

**Option 1 — open the file**

Double-click `index.html` in a modern browser.

**Option 2 — local static server (recommended)**

From this folder:

```powershell
# With Node.js
npx serve .

# Or with Python
python -m http.server 8080
```

Then open `http://localhost:8080` (or the port that `serve` prints).

A local server is recommended because some browsers restrict `localStorage` on `file://` pages. The demo still runs without saving in that case, but changes will not persist.

---

## Edit with your group

The public repository is open for the group to clone and edit:

```powershell
git clone https://github.com/Reaper-dev-newbie/bantay-cyber.git
cd bantay-cyber
npx serve .
```

Use a branch for each change, then open a pull request:

```powershell
git checkout -b my-change
git add .
git commit -m "Describe the change"
git push -u origin my-change
```

Pushes to `main` update the public GitHub Pages demo after deployment finishes. Demo data is still stored per browser, so changes to records do not sync between groupmates.

---

## Demo profiles

Use the sign-in screen or the profile menu to switch roles.

| Profile | Role | What they can do |
| --- | --- | --- |
| **Maria Santos** | Owner | Full workspace, reports, workspace settings, demo reset |
| **Paolo Reyes** | Manager | Day-to-day risks, controls, incident workflow, awareness, reports |
| **Ana Dela Cruz** | Staff | Focused dashboard, assigned controls, incident reporting, awareness lessons |

All roles are demo-only. There is no real authentication.

---

## What is inside

### Dashboard
- Protection score built from control coverage, awareness completion, and risk treatment
- Open incidents, risk posture, control focus, recent activity, team learning
- A prominent **72-hour privacy clock** when a personal-data incident is open

### Risk register
- Short **likelihood × impact** assessment (1–5 × 1–5)
- Levels: **Low 1–4**, **Moderate 5–9**, **High 10–16**, **Critical 17–25**
- Risk owners, treatment status, target dates, residual scoring
- Asset inventory linked to risks
- CSV export for the register and assets

### Control checklist
- Plain-language safeguards grouped by category
- Owner, priority, status, and target date
- Status changes are written to the activity log
- Staff can update the status of their own assigned controls

### Activity log
- A readable history of sign-ins, risk changes, control updates, incidents, and training
- Search, type filters, and time-period filters
- CSV export

### Incident desk
- Report form that starts with what the person actually saw
- Workflow: **Report → Triage → Contain → Recover → Review → Closed**
- Severity, assignee, response actions, and a timestamped timeline
- Post-incident review required before closure; personal-data cases also need an NPC notification decision
- **72-hour personal-data breach countdown** based on the time the incident was discovered
- Notification checkpoints: assess impact, notify the NPC when required, record a not-notifiable decision, inform affected individuals
- Closed cases stay in the register with their review

### Awareness center
- Six short lessons: phishing, passwords, updates, backups, lost devices, and privacy
- 60% pass mark; best score is recorded
- Team completion and average quiz score
- Lessons open in a focused reader with explanations after each check

### Reports
- Printable management report for the owner
- Posture summary, top risks, control progress, incident summary, and training completion
- Print layout hides navigation and controls

---

## Role permissions

| Area | Owner | Manager | Staff |
| --- | :---: | :---: | :---: |
| Dashboard | ✓ | ✓ | ✓ |
| Risk register & assets | ✓ | ✓ | — |
| Control checklist | ✓ | ✓ | assigned controls |
| Activity log | ✓ | ✓ | — |
| Incident desk | ✓ | ✓ | report & assigned actions |
| Awareness center | ✓ | ✓ | ✓ |
| Reports | ✓ | ✓ | — |
| Workspace settings | ✓ | — | — |

---

## How the privacy clock works

1. A staff member reports an incident and flags that personal data may be involved.
2. The clock starts from the **time discovered** (`discoveredAt`) or, if that is missing, the report time.
3. The deadline is **72 hours** from that moment.
4. The clock turns overdue when the deadline passes without an NPC notification record or a not-notifiable decision.
5. Ticking **Notify the National Privacy Commission** records the notification time and stops the clock.
6. Ticking **No NPC notification required** records the assessment decision for a non-notifiable incident and stops the clock.
7. A personal-data case cannot be closed until the team records either the NPC notification or the not-notifiable decision.

The reminder is a decision aid. Real obligations depend on the facts, the Data Privacy Act, NPC guidance, and legal advice.

---

## Data & reset

- Saving uses the browser key `bantay.workspace.v1`.
- **Download JSON** exports the current demo workspace.
- **Reset demo** restores the original Mati Brew Co. scenario.
- Nothing is sent to a server.
- No real customer, staff, or business data should be entered.

---

## Project documents

- [`docs/requirements-traceability.md`](docs/requirements-traceability.md) — functional and non-functional requirements, sources, implementation, and verification evidence
- [`docs/evaluation-plan.md`](docs/evaluation-plan.md) — evaluation design, task scenarios, questionnaire, security/reliability checks, and acceptance criteria

---

## Project structure

```
bantay-cyber/
├── index.html
├── README.md
├── robots.txt
├── sitemap.xml
├── docs/
│   ├── requirements-traceability.md
│   └── evaluation-plan.md
├── assets/
│   ├── favicon.svg
│   ├── og-cover.png
│   └── fonts/
│       ├── dm-sans-latin.woff2
│       ├── instrument-serif-latin.woff2
│       └── instrument-serif-italic-latin.woff2
├── css/
│   ├── base.css        design tokens, typography, buttons, forms, badges
│   ├── auth.css        sign-in / role selection screen
│   ├── layout.css      app shell, sidebar, topbar, dashboard
│   ├── pages.css       register, checklist, incidents, awareness, reports
│   ├── overlays.css    drawers, modals, lessons, settings, toasts
│   └── responsive.css  tablet, mobile, and print rules
└── js/
    ├── icons.js        inline SVG icon set and brand mark
    ├── data.js         seed workspace, lessons, threats, entity shapes
    ├── core.js         state, permissions, calculations, helpers, toast
    ├── views-*.js      page modules
    ├── overlays-*.js   drawer, modal, incident, lesson modules
    └── app.js          shell, routing, event delegation, init
```

### Script order

`icons.js → data.js → core.js → view modules → overlay modules → app.js`

The app is plain HTML, CSS, and JavaScript. There is no framework, bundler, or dependency to install.

---

## Design notes

- Warm cream canvas, deep forest sidebar, lime accents
- **DM Sans** for interface text and **Instrument Serif** for emphasis
- Self-hosted WOFF2 fonts
- Responsive layout for desktop, tablet, and phone
- Print styles for the management report
- Visible focus states and reduced-motion support
- All user-entered text is escaped before rendering

---

## Standards mapping (summary)

| Concept | Prototype expression |
| --- | --- |
| NIST CSF 2.0 — Govern | Roles, ownership, reports, workspace settings |
| NIST CSF 2.0 — Identify | Asset inventory, risk register, likelihood × impact |
| NIST CSF 2.0 — Protect | Control checklist, awareness lessons |
| NIST CSF 2.0 — Detect | Activity log, notifications, incident reporting |
| NIST CSF 2.0 — Respond | Incident workflow, response actions, breach clock |
| NIST CSF 2.0 — Recover | Recovery stage, post-incident review, closure |
| NIST SP 800-61 Rev. 3 | Report → Triage → Contain → Recover → Review |
| ISO/IEC 27005 | Risk assessment, treatment, residual risk |
| RA 10173 | Personal-data flag, 72-hour reminder, notification checkpoints |

---

## Limitations

This is a low-fidelity functional prototype for research and demonstration:

- Demo role selection, not authentication
- `localStorage`, not an encrypted or multi-user backend
- No email, SMS, or real NPC submission
- No server-side audit trail, backups, or access reviews
- No legal determination of breach-notification duties

A production deployment would need secure authentication, encrypted storage, backups, audit logging, access reviews, incident-response exercises, privacy impact assessments, and legal guidance.
