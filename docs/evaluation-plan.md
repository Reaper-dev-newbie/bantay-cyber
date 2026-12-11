# Evaluation Plan and Instruments

**Project:** Bantay Cyber Desk — Cybersecurity Risk and Incident Management System for Small Businesses  
**Version:** 1.0  
**Date:** 11 December 2026  
**Evaluation objective:** Assess the system in terms of functionality, usability, security, reliability, and user acceptance.

---

## 1. Purpose

This document provides a practical evaluation plan for **Specific Objective 4**. It defines:

- the evaluation questions and criteria;
- the suggested participants and session procedure;
- task-based scenarios for observing actual use;
- a questionnaire for functionality, usability, security, reliability, and user acceptance;
- a technical checklist for security and reliability;
- proposed acceptance thresholds; and
- the analysis and reporting approach.

The plan separates **user evaluation** from **technical verification**, so that the security and reliability findings are not based only on participant opinions.

### 1.1 Operational definitions

| Criterion | Operational definition | Primary evidence |
|---|---|---|
| **Functionality** | The system performs the specified risk, control, incident, monitoring, awareness, and reporting functions correctly and completely. | Task completion, functional checklist, questionnaire |
| **Usability** | Target users can understand and operate the interface with minimal assistance, and the layout is clear and readable. | Observed tasks, time/assistance, usability questionnaire |
| **Security** | The prototype enforces its stated role boundaries, handles input safely, warns before destructive actions, and keeps demo data local. | Security checklist, code review, expert review, questionnaire |
| **Reliability** | The system behaves consistently, preserves data across reloads, validates input, and recovers from normal error conditions. | Reliability checklist, task observation, questionnaire |
| **User acceptance** | Target users consider the system useful, appropriate for a small business, and worth using or recommending. | Acceptance questionnaire, short interview |

---

## 2. Evaluation questions

| Code | Evaluation question | Main data source |
|---|---|---|
| **EQ-1** | Does the system perform the required risk, control, incident, monitoring, awareness, and reporting functions correctly? | Task observation, functional test checklist, questionnaire |
| **EQ-2** | Can small-business users complete the main tasks with little or no assistance? | Task observation, usability questionnaire |
| **EQ-3** | Does the prototype enforce its role boundaries and handle input and demo data safely within its stated scope? | Technical security checklist, expert review |
| **EQ-4** | Does the system behave consistently and preserve data across normal use and reloads? | Reliability tests, task observation, questionnaire |
| **EQ-5** | Do target users find the system useful and acceptable for a small business? | User-acceptance questionnaire, short interview |

---

## 3. Evaluation design

A **mixed-methods, task-based evaluation** is recommended:

1. **Observed usability test** — participants complete realistic tasks while the facilitator records completion, assistance, errors, and time.
2. **Post-session questionnaire** — participants rate functionality, usability, security, reliability, and acceptance on a five-point Likert scale.
3. **Short interview** — open-ended questions explain the ratings and reveal usability problems.
4. **Technical security and reliability checklist** — the researcher or an IT reviewer tests role boundaries, input handling, persistence, and error behavior.

This is a descriptive evaluation, not an experiment with a control group. Results describe this prototype and this group of participants; they should not be generalized to all small businesses.

---

## 4. Participants

### Suggested composition

| Group | Suggested number | Purpose |
|---|---:|---|
| Small-business owners and managers | 8–15 | Evaluate usefulness, risk method, incident workflow, and reports |
| Small-business staff | 5–10 | Evaluate assigned controls, incident reporting, and awareness lessons |
| IT or cybersecurity reviewers | 3–5 | Review role security, input handling, reliability, and technical risks |

**Suggested total:** 15–30 end users plus 3–5 technical reviewers. Adjust the number to the sampling plan approved by your adviser.

### Inclusion criteria

- At least 18 years old
- Works in or manages a small business, or has relevant IT/security experience for the technical review
- Able to use a web browser with minimal assistance
- Has not participated in the development of the prototype (for end-user evaluation)

### Sampling

Use **purposive sampling**: select participants who match the intended users of the system. Record their role, experience, device, and prior familiarity with cybersecurity tools.

### Important note on sample size

A small convenience sample is acceptable for a prototype evaluation, but it limits statistical generalization. Report the sample size and its limitations honestly.

---

## 5. Materials and setup

- Live demo: `https://reaper-dev-newbie.github.io/bantay-cyber/`
- Local backup copy on a laptop, in case the venue has no internet
- Laptop with a modern Chromium-based browser at 1366 × 768 or similar
- Optional phone or tablet at 390 × 844 for the responsive check
- Printed or digital consent form
- Task sheet for the facilitator
- Stopwatch or timer
- Printed questionnaire or a form on a separate device
- Technical checklist for the security/reliability reviewer
- Clean browser profile or incognito window for each participant
- Demo reset before each session

**Do not enter real customer, employee, or business data.** Use only the fictional Mati Brew Co. records or clearly fictional test entries.

---

## 6. Session procedure

| Phase | Time | Activity |
|---|---:|---|
| Welcome and consent | 5 min | Explain the study, voluntary participation, anonymity, and the demo boundary |
| Briefing | 5 min | Explain that the system is a research prototype and that the facilitator is testing the system, not the participant |
| Task session | 25–35 min | Participant completes the assigned tasks while thinking aloud if comfortable |
| Questionnaire | 10 min | Participant rates the system and answers open-ended questions |
| Short interview | 5–10 min | Clarify difficulties and suggestions |
| Debrief | 5 min | Thank the participant, answer questions, reset the demo |

**Total:** approximately 50–60 minutes.

### Facilitator rules

- Read each task in a neutral voice; do not demonstrate the answer first.
- Encourage the participant to think aloud, but do not lead them to a feature.
- Record whether a task was completed **unaided**, **with help**, or **not completed**.
- If a participant is completely stuck, give the minimum hint needed and mark the task as “completed with help.”
- Do not correct the participant's opinion during the questionnaire.
- Record the device, browser, and viewport used.

---

## 7. Task scenarios

The facilitator may assign all tasks to technical reviewers and a role-relevant subset to end users. To compare results, keep the wording and success criteria consistent.

| ID | Role | Scenario and steps | Success criteria | What to record |
|---|---|---|---|---|
| **T-01** | Owner | Open the dashboard. Identify the number of open incidents and the highest-priority risk. Explain what the privacy banner is for. | Correctly identifies both figures and explains the 72-hour reminder in plain language | Time, correctness, assistance |
| **T-02** | Owner | Add a risk called “Supplier portal account takeover.” Set likelihood to 4 and impact to 3, assign an owner, choose a treatment status, and save. | Risk appears with score 12 and level High; record persists after reload | Time, errors, correct score/level |
| **T-03** | Owner/Manager | Open the control checklist. Add or update a control, assign an owner, set a due date, and mark its status. | Control is saved with the correct owner/status; activity is recorded | Time, errors, assistance |
| **T-04** | Owner/Manager | Report an incident involving a lost staff phone that may contain customer information. Flag possible personal data and set severity to High. | Incident is recorded; personal-data clock is visible; incident appears in the list | Time, errors, correct flag |
| **T-05** | Owner/Manager | Triage the incident, add one response action, advance the workflow, save a short review, record a privacy decision, and close the case. | Workflow advances; closure is blocked until the review and privacy decision exist; timeline records the steps | Time, errors, gate behavior |
| **T-06** | Staff | Switch to the Staff profile. Open an assigned control and update its status. Try to open the risk register from the menu and by typing the route in the address bar. | Assigned control can be updated; risk register is blocked with a clear message | Time, assistance, restriction behavior |
| **T-07** | Owner | Open the awareness center, complete one lesson quiz, and check the recorded best score. Open the management report and start a print preview or export a CSV. | Quiz result is recorded; report preview opens; CSV downloads | Time, output correctness |
| **T-08** | Any | Reload the page and confirm that saved changes remain. Use Reset demo and confirm that the sample workspace returns. | Saved records persist before reset; reset restores seed data | Pass/fail, data loss |

### Optional observation notes

- Did the participant notice the privacy banner without prompting?
- Did the participant understand the difference between original and residual risk?
- Did the participant understand why a personal-data case cannot close immediately?
- Which labels or messages caused hesitation?
- Did the participant use the method/help explanation?

---

## 8. Questionnaire instrument

### 8.1 Response scale

Use a five-point Likert scale:

| Score | Meaning |
|---:|---|
| 5 | Strongly agree |
| 4 | Agree |
| 3 | Neutral |
| 2 | Disagree |
| 1 | Strongly disagree |
| N/A | Cannot judge this item |

For security and reliability items, allow **N/A** if the participant did not observe the behavior. Exclude N/A responses from the computed mean and clearly report how many were excluded.

**Instruction to participants:** “Rate the prototype you used today. This is a research prototype, not a production system. There are no right or wrong answers.”

### 8.2 Participant profile

- Role: owner / manager / staff / IT or security reviewer / other
- Years in the business or organization
- Experience with cybersecurity tools: none / basic / intermediate / advanced
- Device used: laptop / tablet / phone
- Browser used
- Prior use of Bantay Cyber Desk: yes / no

### 8.3 Functionality items

| Code | Statement |
|---|---|
| **F1** | The system covers the basic functions a small business needs to manage cybersecurity risks. |
| **F2** | I was able to record and update risks correctly. |
| **F3** | I was able to record and follow up an incident using the system. |
| **F4** | The activity log gives a useful record of what happened in the workspace. |
| **F5** | The awareness lessons, report, and exports provide useful outputs. |

### 8.4 Usability items

| Code | Statement |
|---|---|
| **U1** | The system is easy to understand without special cybersecurity training. |
| **U2** | The labels, instructions, and messages are clear and use plain language. |
| **U3** | I completed the main tasks without asking for help. |
| **U4** | Navigation and page layout are consistent and predictable. |
| **U5** | The interface is readable on the device I used. |
| **U6** | Error and confirmation messages helped me recover or avoid mistakes. |
| **U7** | The printed management report is easy to read and understand. |

### 8.5 Security items

| Code | Statement |
|---|---|
| **S1** | The pages and actions available to me matched the selected role. |
| **S2** | The system warned me before actions that could delete records or reset the demo. |
| **S3** | The system handled incomplete or invalid entries safely. |
| **S4** | The prototype clearly explained that it uses fictional data and stores information only in this browser. |
| **S5** | The privacy countdown and closure checks helped me handle a possible personal-data incident carefully. |

### 8.6 Reliability items

| Code | Statement |
|---|---|
| **R1** | The system loaded reliably during the session. |
| **R2** | Information I saved was still there after I reloaded the page. |
| **R3** | The system responded consistently without unexpected errors. |
| **R4** | Success and error messages helped me understand what happened after an action. |
| **R5** | Incident status and the privacy countdown stayed consistent after I navigated away and returned. |

### 8.7 User-acceptance items

| Code | Statement |
|---|---|
| **A1** | I would use this system in a small business. |
| **A2** | It covers the basic cybersecurity needs of a small business. |
| **A3** | It is suitable for an owner or manager without a dedicated IT team. |
| **A4** | I would recommend it to another small business. |
| **A5** | Overall, I am satisfied with the system. |
| **A6** | It is better than tracking these tasks only in spreadsheets or paper. |

### 8.8 Open-ended questions

1. What was the easiest part of the system to use? Why?
2. What was confusing or difficult? What would you change?
3. Which feature is most useful for a small business? Why?
4. Would you trust this system for basic cybersecurity tracking? Why or why not?
5. What feature or information is missing that a small business would need?
6. Other comments or suggestions.

---

## 9. Technical security and reliability checklist

This checklist should be completed by the researcher and, where possible, an IT/cybersecurity reviewer. It complements the participant questionnaire.

### 9.1 Security checks

| ID | Check | Pass criterion | Preliminary status |
|---|---|---|---|
| **SEC-01** | Role-based menu visibility | Staff cannot see owner/manager-only areas; manager cannot open workspace settings | Pass in preliminary QA |
| **SEC-02** | Direct-route guard | Staff entering a restricted hash route is redirected and told the area is unavailable | Pass in preliminary QA |
| **SEC-03** | Action-level authorization | Restricted actions are rejected even if a user attempts them | Pass in preliminary QA |
| **SEC-04** | Output escaping | HTML or script input is displayed as text and does not execute | Code review; formal payload test pending |
| **SEC-05** | Local-only data | Browser network log shows no transmission of workspace records to a server | Preliminary check; repeat during evaluation |
| **SEC-06** | Secret scan | No API keys, tokens, or private credentials are present in the repository | Pass in preliminary scan |
| **SEC-07** | Destructive-action guards | Delete, reset, and close actions require confirmation and can be cancelled safely | Pass in preliminary QA |
| **SEC-08** | Privacy closure gate | A personal-data case cannot close until an NPC notification or not-notifiable decision is recorded | Pass in preliminary QA |
| **SEC-09** | Reset behavior | Reset clears the saved workspace and restores seed data | Pass in preliminary QA |
| **SEC-10** | Prototype disclosure | The interface states that the workspace is fictional, local, and not legal advice | Inspection |

### 9.2 Reliability checks

| ID | Check | Pass criterion | Preliminary status |
|---|---|---|---|
| **REL-01** | CRUD persistence | Created and edited risks, assets, and controls remain after reload | Pass in preliminary QA |
| **REL-02** | Incident persistence | Incident state, actions, timeline, and review remain after reload | Pass in preliminary QA |
| **REL-03** | Privacy persistence | NPC/not-notifiable decisions remain after reload; countdown recalculates | Pass in preliminary QA |
| **REL-04** | Validation | Incomplete or invalid forms show a clear message and do not create partial records | Pass in preliminary QA |
| **REL-05** | Navigation | All main routes load without page errors or unhandled console errors | Pass in preliminary QA |
| **REL-06** | Responsive layout | No horizontal overflow at 360, 390, 768, 920, 1000, and 1440 px | Pass in preliminary QA |
| **REL-07** | Print output | Report prints as a readable two-page A4 summary | Pass in preliminary QA |
| **REL-08** | Unknown route | An unknown route falls back safely without crashing the shell | Inspection; formal test pending |
| **REL-09** | Multi-tab behavior | Changes in one tab do not silently corrupt another tab's view | Not yet tested; document as a limitation |

### 9.3 Security scope note

Bantay Cyber Desk uses **demo role selection**, not real authentication. The role checks are application-level demonstrations, not a production security boundary. The security evaluation should state this explicitly and must not claim that the prototype provides production-grade access control, encryption, or server-side audit logging.

---

## 10. Metrics and acceptance criteria

The following thresholds are **suggested starting points**. Confirm them with your adviser before data collection.

| Criterion | Metric | Suggested target | Data source |
|---|---|---|---|
| **Functionality** | Critical task completion; critical defects; mean F score | ≥ 90% of critical tasks completed; 0 critical defects; mean ≥ 4.0 | Task sheet, F items |
| **Usability** | Unaided task completion; mean U score; percentage agreeing | ≥ 85% unaided completion; mean ≥ 4.0; ≥ 80% rated 4 or 5 | Observation, U items |
| **Security** | Critical security checks passed; high-risk findings; perceived security mean | 100% of critical checks pass; 0 high-risk findings; mean S ≥ 4.0 | Security checklist, expert review, S items |
| **Reliability** | Reliability checks passed; unhandled errors; mean R score | 100% of critical checks pass; 0 unhandled errors; mean ≥ 4.0 | Reliability checklist, R items |
| **User acceptance** | Mean A score; percentage agreeing | Mean ≥ 4.0; ≥ 80% rated 4 or 5 | A items |
| **Overall** | All criteria | Every criterion meets its target | Synthesis |

**Interpretation:** A mean of 4.0 means the average response is “Agree.” “Percentage agreeing” means the percentage of valid responses rated 4 or 5. Report N/A exclusions.

If the adviser prefers a different scale or weighted criteria, document the change before collecting data.

---

## 11. Data analysis plan

### 11.1 Quantitative analysis

- Frequency and percentage for participant profiles and each Likert response.
- Mean and standard deviation for each item.
- Composite mean and standard deviation for each criterion.
- Percentage of participants who agreed (rated 4 or 5).
- Task completion rate: unaided, with help, not completed.
- Average time and error count per task.
- Security and reliability checklist pass rate.

### 11.2 Qualitative analysis

- Transcribe or summarize open-ended answers and interview notes.
- Use thematic analysis: familiarization, initial codes, grouping into themes, review, and reporting.
- Separate findings into strengths, difficulties, suggested improvements, and trust concerns.
- Use representative anonymized quotes where appropriate.

### 11.3 Triangulation

Compare questionnaire results with observed task behavior and technical checks. For example, a high usability rating should be interpreted alongside actual task completion and errors. A high security rating should not override a failed role or input-handling check.

### 11.4 Optional reliability of the instrument

If the sample is large enough, compute Cronbach's alpha for each multi-item criterion. Report the value and interpret it cautiously; a prototype evaluation with a small sample may not support strong reliability claims.

---

## 12. Ethics and data protection

- Obtain **informed consent** before the session. Explain the purpose, procedure, expected duration, voluntary participation, and the right to withdraw without penalty.
- Keep responses **anonymous** unless the participant explicitly agrees to be identified.
- Do not collect real customer, employee, or business data during the demo. Instruct participants to use only fictional records.
- Reset the demo workspace after each participant.
- Store consent forms and notes securely and separately from the demo data.
- Do not record audio or video without explicit permission.
- Follow the institution's research ethics review requirements. If the study involves human participants, secure approval before data collection.
- Explain that the system is a research prototype and that the 72-hour reminder is not legal advice.

### Consent statement template

> “You are invited to participate in a research evaluation of Bantay Cyber Desk, a cybersecurity risk and incident management prototype for small businesses. The session will take about 50–60 minutes. You will be asked to complete several tasks and a short questionnaire. Participation is voluntary, and you may stop at any time without penalty. We will not collect real customer or business data. Your responses will be reported in aggregate and will not be linked to your name unless you give permission. The prototype is for research and demonstration only and does not provide legal advice. Do you consent to participate?”

---

## 13. Limitations to report

- The prototype uses demo role selection, browser storage, and no backend; results do not establish production security.
- The sample is purposive and small; findings are not generalizable to all small businesses.
- The evaluation measures a short first-use session, not long-term adoption.
- Self-reported ratings may be affected by politeness or facilitator presence.
- The security review is limited to the prototype's scope and is not a penetration test.
- Cross-browser behavior, multi-tab consistency, and large datasets were not fully tested.
- The 72-hour reminder is a decision aid; legal compliance depends on the actual facts and NPC guidance.

---

## 14. Reporting template

### Table 1. Participant profile

| Participant | Role | Cybersecurity experience | Device | Browser |
|---|---|---|---|---|
| P01 |  |  |  |  |

### Table 2. Task results

| Task | Unaided | With help | Not completed | Average time | Common errors |
|---|---:|---:|---:|---:|---|
| T-01 |  |  |  |  |  |

### Table 3. Questionnaire summary

| Criterion | Items | Mean | SD | % agree | Interpretation |
|---|---|---:|---:|---:|---|
| Functionality | F1–F5 |  |  |  |  |
| Usability | U1–U7 |  |  |  |  |
| Security | S1–S5 |  |  |  |  |
| Reliability | R1–R5 |  |  |  |  |
| User acceptance | A1–A6 |  |  |  |  |

### Table 4. Technical checks

| Check group | Passed | Failed | Notes |
|---|---:|---:|---|
| Security |  |  |  |
| Reliability |  |  |  |

### Table 5. Qualitative themes

| Theme | Example participant comment | Implication |
|---|---|---|
|  |  |  |

### Overall conclusion

State whether each criterion met its target, identify the main strengths and weaknesses, and recommend specific improvements. Do not describe the prototype as production-ready.

---

## 15. References

- National Institute of Standards and Technology. (2024). *The NIST Cybersecurity Framework (CSF) 2.0* (NIST CSWP 29). https://doi.org/10.6028/NIST.CSWP.29
- National Institute of Standards and Technology. (2025). *Incident Response Recommendations and Considerations for Cybersecurity Risk Management: A CSF 2.0 Community Profile* (NIST SP 800-61 Rev. 3). https://doi.org/10.6028/NIST.SP.800-61r3
- International Organization for Standardization. (2022). *ISO/IEC 27005:2022 — Information security, cybersecurity and privacy protection — Guidance on managing information security risks.*
- International Organization for Standardization. (2023). *ISO/IEC 25010:2023 — Systems and software Quality Requirements and Evaluation (SQuaRE) — Product quality model.*
- Republic Act No. 10173. *Data Privacy Act of 2012.* https://privacy.gov.ph/data-privacy-act/
- National Privacy Commission. (2016). *NPC Circular No. 16-03: Personal Data Breach Management.* https://privacy.gov.ph/wp-content/uploads/2016/12/sgd-npc-circular-16-03-personal-data-breach-management.pdf
- National Privacy Commission. *Breach Reporting.* https://privacy.gov.ph/pips-and-pics/breach-reporting

---

*This evaluation plan is a research instrument. Adapt the sample size, thresholds, and consent process to the approved thesis methodology and institutional ethics requirements.*
