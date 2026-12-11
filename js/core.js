/* =========================================================
   Bantay Cyber Desk — core state, calculations & utilities
   ========================================================= */

(function () {
  "use strict";

  const B = (window.Bantay = window.Bantay || {});
  const STORAGE_KEY = "bantay.workspace.v1";

  B.icon = window.BantayIcons.icon;
  B.logoMark = window.BantayIcons.logoMark;
  B.content = window.BantayContent;
  B.LESSONS = window.BantayContent.LESSONS;
  B.THREATS = window.BantayContent.THREATS;

  const DTF_LONG = new Intl.DateTimeFormat("en-PH", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const DTF_MED = new Intl.DateTimeFormat("en-PH", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const DTF_SHORT = new Intl.DateTimeFormat("en-PH", {
    day: "numeric",
    month: "short",
  });
  const DTF_TIME = new Intl.DateTimeFormat("en-PH", {
    hour: "numeric",
    minute: "2-digit",
  });

  const ROLE_ACCESS = {
    owner: ["dashboard", "risks", "controls", "activity", "incidents", "awareness", "reports"],
    manager: ["dashboard", "risks", "controls", "activity", "incidents", "awareness", "reports"],
    staff: ["dashboard", "controls", "incidents", "awareness"],
  };

  const PAGE_META = {
    dashboard: {
      label: "Dashboard",
      csf: "NIST CSF · Govern",
      title: "Dashboard",
    },
    risks: {
      label: "Risk register",
      csf: "NIST CSF · Identify",
      title: "Risk assessment",
    },
    controls: {
      label: "Control checklist",
      csf: "NIST CSF · Protect",
      title: "Control checklist",
    },
    activity: {
      label: "Activity log",
      csf: "NIST CSF · Detect",
      title: "Activity monitoring",
    },
    incidents: {
      label: "Incident desk",
      csf: "NIST CSF · Respond & Recover",
      title: "Incident management",
    },
    awareness: {
      label: "Awareness center",
      csf: "NIST CSF · Protect",
      title: "Cybersecurity awareness",
    },
    reports: {
      label: "Reports",
      csf: "NIST CSF · Govern",
      title: "Management report",
    },
  };

  const STAGE_META = {
    report: {
      label: "Reported",
      longLabel: "Report",
      number: 1,
      color: "#5477c5",
      soft: "#eaf0fb",
      icon: "flag",
    },
    triage: {
      label: "Triage",
      longLabel: "Triage",
      number: 2,
      color: "#ad7a1d",
      soft: "#fdf1d8",
      icon: "search",
    },
    contain: {
      label: "Contain",
      longLabel: "Contain & eradicate",
      number: 3,
      color: "#b96835",
      soft: "#fceee3",
      icon: "shield",
    },
    recover: {
      label: "Recover",
      longLabel: "Recover",
      number: 4,
      color: "#327b63",
      soft: "#e5f3ed",
      icon: "refresh",
    },
    review: {
      label: "Review",
      longLabel: "Post-incident review",
      number: 5,
      color: "#467e6a",
      soft: "#e8f3ed",
      icon: "clipboard-check",
    },
    closed: {
      label: "Closed",
      longLabel: "Closed",
      number: 6,
      color: "#87948d",
      soft: "#eef0e9",
      icon: "check-circle",
    },
  };

  const STATUS_LABELS = {
    open: "Open",
    treating: "Treating",
    treated: "Treated",
    accepted: "Accepted",
    progress: "In progress",
    todo: "To do",
    done: "Done",
  };

  const SEVERITY_CLASS = {
    critical: "critical",
    high: "high",
    medium: "moderate",
    low: "low",
  };

  const CATEGORY_ORDER = [
    "Account security",
    "Backups & recovery",
    "Updates & devices",
    "Email & web safety",
    "Incident readiness",
    "Data privacy",
  ];

  B.PAGE_META = PAGE_META;
  B.STAGE_META = STAGE_META;
  B.CATEGORY_ORDER = CATEGORY_ORDER;
  B.STATUS_LABELS = STATUS_LABELS;

  /* ——— State ——————————————————————————————— */

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.version === 1 && Array.isArray(parsed.users)) {
          return parsed;
        }
      }
    } catch (error) {
      // A malformed local demo should not block the interface.
    }
    const seeded = window.createSeedState();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    } catch (error) {
      // Storage can be unavailable in some embedded browsers.
    }
    return seeded;
  }

  B.state = loadState();
  B.views = {};
  B.actions = {};
  B.forms = {};
  B.changes = {};
  B.overlayRenderers = {};

  B.ui = {
    route: "dashboard",
    navOpen: false,
    notifOpen: false,
    userOpen: false,
    overlay: null,
    confirm: null,
    riskTab: "register",
    filters: {
      riskSearch: "",
      riskLevel: "all",
      riskStatus: "all",
      assetSearch: "",
      controlSearch: "",
      controlStatus: "all",
      controlCategory: "all",
      activitySearch: "",
      activityType: "all",
      activityPeriod: "all",
      incidentSearch: "",
      incidentSeverity: "all",
      incidentStage: "all",
    },
    quiz: null,
  };

  B.save = function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(B.state));
      return true;
    } catch (error) {
      B.toast("Your browser could not save the latest change.", "error");
      return false;
    }
  };

  B.resetState = function resetState(preserveUserId) {
    const fresh = window.createSeedState();
    fresh.currentUserId = preserveUserId || null;
    B.state = fresh;
    B.save();
    return fresh;
  };

  B.currentUser = function currentUser() {
    if (!B.state.currentUserId) return null;
    return B.state.users.find((user) => user.id === B.state.currentUserId) || null;
  };

  B.userById = function userById(id) {
    return B.state.users.find((user) => user.id === id) || null;
  };

  B.owner = function owner() {
    return B.state.users.find((user) => user.role === "owner") || B.state.users[0];
  };

  B.roleLabel = function roleLabel(user) {
    return user ? user.roleLabel || user.role : "Guest";
  };

  B.canAccess = function canAccess(route) {
    const user = B.currentUser();
    if (!user) return false;
    return (ROLE_ACCESS[user.role] || ROLE_ACCESS.staff).includes(route);
  };

  B.canManage = function canManage() {
    const user = B.currentUser();
    return Boolean(user && (user.role === "owner" || user.role === "manager"));
  };

  B.canEditControl = function canEditControl(control) {
    const user = B.currentUser();
    if (!user) return false;
    if (user.role === "owner" || user.role === "manager") return true;
    return control.ownerId === user.id;
  };

  B.isOwner = function isOwner() {
    const user = B.currentUser();
    return Boolean(user && user.role === "owner");
  };

  B.routeFromHash = function routeFromHash() {
    const raw = window.location.hash.replace(/^#\/?/, "").split("?")[0];
    return raw || "dashboard";
  };

  B.navigate = function navigate(route) {
    if (!B.canAccess(route)) {
      B.toast("That area is not available for this demo role.", "error");
      route = "dashboard";
    }
    B.ui.navOpen = false;
    B.ui.notifOpen = false;
    B.ui.userOpen = false;
    B.ui.overlay = null;
    B.ui.quiz = null;
    const target = "#/" + route;
    const same = window.location.hash === target;
    B.ui.route = route;
    if (same) {
      B.render();
    } else {
      window.location.hash = target;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  B.openOverlay = function openOverlay(type, payload) {
    B.ui.overlay = Object.assign({ type }, payload || {});
    B.ui.notifOpen = false;
    B.ui.userOpen = false;
    B.renderOverlay();
  };

  B.closeOverlay = function closeOverlay() {
    B.ui.overlay = null;
    B.ui.quiz = null;
    B.renderOverlay();
  };

  B.signIn = function signIn(userId) {
    const user = B.userById(userId);
    if (!user) return;
    B.state.currentUserId = userId;
    B.ui.route = "dashboard";
    B.ui.overlay = null;
    B.ui.quiz = null;
    B.log("auth", "Signed in to the workspace", "Demo profile · Chrome on Windows", "Session");
    B.save();
    B.toast("Welcome, " + user.name.split(" ")[0] + ". Your workspace is ready.");
    if (window.location.hash === "#/dashboard") {
      B.render();
    } else {
      window.location.hash = "#/dashboard";
    }
  };

  B.switchRole = function switchRole(userId) {
    const user = B.userById(userId);
    if (!user) return;
    B.state.currentUserId = userId;
    B.ui.notifOpen = false;
    B.ui.userOpen = false;
    if (!B.canAccess(B.ui.route)) {
      B.ui.route = "dashboard";
      B.ui.overlay = null;
      window.location.hash = "#/dashboard";
    }
    B.log("auth", "Signed in to the workspace", "Demo role · " + user.roleLabel, "Session");
    B.save();
    B.closeOverlay();
    B.render();
    B.toast("Now exploring as " + user.name + " · " + user.roleLabel);
  };

  B.signOut = function signOut() {
    B.state.currentUserId = null;
    B.ui.navOpen = false;
    B.ui.notifOpen = false;
    B.ui.userOpen = false;
    B.ui.overlay = null;
    B.ui.quiz = null;
    B.ui.route = "dashboard";
    B.save();
    B.render();
  };

  /* ——— Generic helpers —————————————————————— */

  const ESC_MAP = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };

  B.esc = function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, (char) => ESC_MAP[char]);
  };

  B.attr = B.esc;

  B.uid = function uid(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  };

  B.plural = function plural(count, single, multiple) {
    return count === 1 ? single : multiple || single + "s";
  };

  B.capitalize = function capitalize(value) {
    if (!value) return "";
    return value.charAt(0).toUpperCase() + value.slice(1);
  };

  B.initial = function initial(name) {
    return String(name || "")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase();
  };

  B.byId = function byId(list, id) {
    return (list || []).find((entry) => entry.id === id) || null;
  };

  B.assetById = function assetById(id) {
    return B.byId(B.state.assets, id);
  };

  B.userName = function userName(id) {
    const user = B.userById(id);
    return user ? user.name : "Unassigned";
  };

  B.firstName = function firstName(id) {
    const user = B.userById(id);
    return user ? user.name.split(" ")[0] : "there";
  };

  B.threatById = function threatById(id) {
    return B.THREATS.find((threat) => threat.id === id) || B.THREATS[B.THREATS.length - 1];
  };

  B.lessonById = function lessonById(id) {
    return B.LESSONS.find((lesson) => lesson.id === id) || null;
  };

  B.typeIcon = function typeIcon(type) {
    const icons = {
      Device: "laptop",
      Account: "key",
      Data: "database",
      "Online service": "globe",
    };
    return icons[type] || "briefcase";
  };

  B.priorityRank = function priorityRank(priority) {
    return { critical: 0, high: 1, medium: 2, low: 3 }[priority] ?? 4;
  };

  /* ——— Dates ——————————————————————————————— */

  B.asDate = function asDate(value) {
    if (value instanceof Date) return new Date(value.getTime());
    if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
      const [year, month, day] = value.split("-").map(Number);
      return new Date(year, month - 1, day);
    }
    return new Date(value);
  };

  B.formatDate = function formatDate(value) {
    if (!value) return "—";
    return DTF_MED.format(B.asDate(value));
  };

  B.formatDateShort = function formatDateShort(value) {
    if (!value) return "—";
    return DTF_SHORT.format(B.asDate(value));
  };

  B.formatTime = function formatTime(value) {
    if (!value) return "—";
    return DTF_TIME.format(new Date(value));
  };

  B.formatDateTime = function formatDateTime(value) {
    if (!value) return "—";
    return `${DTF_MED.format(new Date(value))} · ${DTF_TIME.format(new Date(value))}`;
  };

  B.todayLabel = function todayLabel() {
    return DTF_LONG.format(new Date());
  };

  B.localDateKey = function localDateKey(value) {
    const date = B.asDate(value);
    if (Number.isNaN(date.getTime())) return "";
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  B.todayKey = function todayKey() {
    return B.localDateKey(new Date());
  };

  B.dateOffsetKey = function dateOffsetKey(days) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return B.localDateKey(date);
  };

  B.localDateTimeValue = function localDateTimeValue(value) {
    const date = value ? new Date(value) : new Date();
    if (Number.isNaN(date.getTime())) return "";
    const pad = (number) => String(number).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
      date.getHours()
    )}:${pad(date.getMinutes())}`;
  };

  B.timeAgo = function timeAgo(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    const diff = Date.now() - date.getTime();
    if (diff < 0) {
      const forward = Math.abs(diff);
      if (forward < 60 * 1000) return "in a moment";
      if (forward < 60 * 60 * 1000) return `in ${Math.round(forward / 60000)}m`;
      if (forward < 24 * 60 * 60 * 1000) return `in ${Math.round(forward / 3600000)}h`;
      return `in ${Math.round(forward / 86400000)}d`;
    }
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days === 1) return "Yesterday";
    if (days < 7) return `${days}d ago`;
    if (days < 365) return B.formatDateShort(date);
    return B.formatDate(date);
  };

  B.calendarDayLabel = function calendarDayLabel(value) {
    const date = B.asDate(value);
    const today = B.asDate(new Date());
    const target = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const current = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const diff = Math.round((current - target) / 86400000);
    if (diff === 0) return "Today";
    if (diff === 1) return "Yesterday";
    return DTF_MED.format(date);
  };

  B.dueLabel = function dueLabel(value) {
    if (!value) return "No date set";
    const key = B.localDateKey(value);
    const today = B.todayKey();
    const tomorrowDate = new Date();
    tomorrowDate.setDate(tomorrowDate.getDate() + 1);
    const tomorrow = B.localDateKey(tomorrowDate);
    if (key === today) return "Today";
    if (key === tomorrow) return "Tomorrow";
    if (key < today) return B.formatDateShort(value);
    return B.formatDateShort(value);
  };

  B.isOverdue = function isOverdue(control) {
    if (!control || control.status === "done" || !control.dueDate) return false;
    return B.localDateKey(control.dueDate) < B.todayKey();
  };

  B.formatDuration = function formatDuration(ms) {
    const totalMinutes = Math.max(0, Math.floor(Math.abs(ms) / 60000));
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return `${hours}h ${String(minutes).padStart(2, "0")}m`;
  };

  B.incidentDeadline = function incidentDeadline(incident) {
    const start = new Date(incident.discoveredAt || incident.reportedAt);
    return new Date(start.getTime() + 72 * 60 * 60 * 1000);
  };

  B.breachInfo = function breachInfo(incident) {
    const deadline = B.incidentDeadline(incident);
    if (incident.notifications && incident.notifications.npcNotified) {
      return {
        status: "notified",
        deadline,
        label: "NPC notified",
        notifiedAt: incident.notifications.npcNotifiedAt,
      };
    }
    if (incident.notifications && incident.notifications.noNotificationRequired) {
      return {
        status: "not-required",
        deadline,
        label: "Not required",
      };
    }
    const remaining = deadline.getTime() - Date.now();
    if (remaining <= 0) {
      return {
        status: "overdue",
        deadline,
        remaining,
        label: B.formatDuration(remaining) + " overdue",
      };
    }
    return {
      status: "active",
      deadline,
      remaining,
      label: B.formatDuration(remaining),
    };
  };

  B.primaryPrivacyIncident = function primaryPrivacyIncident() {
    return B.state.incidents
      .filter(
        (incident) =>
          incident.status === "open" &&
          incident.personalData &&
          !(incident.notifications && incident.notifications.npcNotified) &&
          !(incident.notifications && incident.notifications.noNotificationRequired)
      )
      .sort((a, b) => B.incidentDeadline(a) - B.incidentDeadline(b))[0] || null;
  };

  B.openIncidents = function openIncidents() {
    return B.state.incidents.filter((incident) => incident.status === "open");
  };

  B.activeRisks = function activeRisks() {
    return B.state.risks.filter(
      (risk) => risk.status === "open" || risk.status === "treating"
    );
  };

  B.sortedRisks = function sortedRisks(risks) {
    return [...(risks || B.state.risks)].sort((a, b) => {
      const scoreDiff = B.riskScore(b) - B.riskScore(a);
      if (scoreDiff !== 0) return scoreDiff;
      return new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0);
    });
  };

  B.topRisks = function topRisks(limit) {
    return B.activeRisks()
      .sort((a, b) => B.riskScore(b) - B.riskScore(a))
      .slice(0, limit || 3);
  };

  B.overdueControls = function overdueControls() {
    return B.state.controls.filter((control) => B.isOverdue(control));
  };

  /* ——— Risk helpers ————————————————————————— */

  B.riskScore = function riskScore(risk) {
    return Number(risk.likelihood) * Number(risk.impact);
  };

  B.riskLevel = function riskLevel(score) {
    if (score >= 17) return "Critical";
    if (score >= 10) return "High";
    if (score >= 5) return "Moderate";
    return "Low";
  };

  B.levelClass = function levelClass(level) {
    return String(level || "").toLowerCase();
  };

  B.residualScore = function residualScore(risk) {
    if (!risk.residualLikelihood || !risk.residualImpact) return null;
    return Number(risk.residualLikelihood) * Number(risk.residualImpact);
  };

  B.riskStatusClass = function riskStatusClass(status) {
    return (
      {
        open: "treatment-open",
        treating: "treatment-treating",
        treated: "treatment-treated",
        accepted: "treatment-accepted",
      }[status] || "treatment-open"
    );
  };

  B.riskStatusLabel = function riskStatusLabel(status) {
    return (
      {
        open: "Open",
        treating: "Treating",
        treated: "Treated",
        accepted: "Accepted",
      }[status] || status
    );
  };

  B.riskById = function riskById(id) {
    return B.byId(B.state.risks, id);
  };

  B.incidentById = function incidentById(id) {
    return B.byId(B.state.incidents, id);
  };

  B.severityClass = function severityClass(severity) {
    return SEVERITY_CLASS[severity] || "moderate";
  };

  B.severityLabel = function severityLabel(severity) {
    return (
      {
        critical: "Critical",
        high: "High",
        medium: "Medium",
        low: "Low",
      }[severity] || severity
    );
  };

  B.stageMeta = function stageMeta(stage) {
    return STAGE_META[stage] || STAGE_META.report;
  };

  B.nextStage = function nextStage(stage) {
    const order = ["report", "triage", "contain", "recover", "review", "closed"];
    const index = order.indexOf(stage);
    return index >= 0 && index < order.length - 1 ? order[index + 1] : "closed";
  };

  B.nextIncidentRef = function nextIncidentRef() {
    const year = new Date().getFullYear();
    const numbers = B.state.incidents
      .map((incident) => {
        const match = String(incident.ref || "").match(/(\d+)$/);
        return match ? Number(match[1]) : 0;
      })
      .filter((number) => Number.isFinite(number));
    const next = numbers.length ? Math.max(...numbers) + 1 : 1;
    return `INC-${year}-${String(next).padStart(3, "0")}`;
  };

  B.stageCount = function stageCount(stage) {
    if (stage === "closed") {
      return B.state.incidents.filter((incident) => incident.status === "closed").length;
    }
    return B.state.incidents.filter(
      (incident) => incident.status === "open" && incident.stage === stage
    ).length;
  };

  /* ——— Controls & training ————————————————— */

  B.controlStats = function controlStats() {
    const controls = B.state.controls;
    const done = controls.filter((control) => control.status === "done").length;
    const progress = controls.filter((control) => control.status === "progress").length;
    const todo = controls.filter((control) => control.status === "todo").length;
    const overdue = controls.filter((control) => B.isOverdue(control)).length;
    const total = controls.length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    const coverage = total ? Math.round(((done + progress * 0.5) / total) * 100) : 0;
    return { total, done, progress, todo, overdue, pct, coverage };
  };

  B.controlCategoryStats = function controlCategoryStats() {
    const map = new Map();
    B.state.controls.forEach((control) => {
      if (!map.has(control.category)) {
        map.set(control.category, { name: control.category, total: 0, done: 0, progress: 0, todo: 0 });
      }
      const item = map.get(control.category);
      item.total += 1;
      item[control.status] = (item[control.status] || 0) + 1;
    });
    const order = [...CATEGORY_ORDER];
    B.state.controls.forEach((control) => {
      if (!order.includes(control.category)) order.push(control.category);
    });
    return order
      .filter((category) => map.has(category))
      .map((category) => {
        const item = map.get(category);
        return {
          ...item,
          pct: item.total ? Math.round((item.done / item.total) * 100) : 0,
        };
      });
  };

  B.completionFor = function completionFor(lessonId, userId) {
    const id = userId || (B.currentUser() ? B.currentUser().id : null);
    return (
      B.state.completions.find(
        (completion) => completion.lessonId === lessonId && completion.userId === id
      ) || null
    );
  };

  B.trainingStats = function trainingStats() {
    const completed = B.state.completions.length;
    const possible = B.state.users.length * B.LESSONS.length;
    const pct = possible ? Math.round((completed / possible) * 100) : 0;
    return { completed, possible, pct };
  };

  B.userTraining = function userTraining(userId) {
    const completed = B.state.completions.filter(
      (completion) => completion.userId === userId
    ).length;
    return {
      completed,
      total: B.LESSONS.length,
      pct: B.LESSONS.length ? Math.round((completed / B.LESSONS.length) * 100) : 0,
    };
  };

  B.nextLessonFor = function nextLessonFor(userId) {
    const id = userId || (B.currentUser() ? B.currentUser().id : null);
    return (
      B.LESSONS.find((lesson) => !B.completionFor(lesson.id, id)) ||
      B.LESSONS[0]
    );
  };

  B.averageQuizScore = function averageQuizScore(userId) {
    const completions = userId
      ? B.state.completions.filter((completion) => completion.userId === userId)
      : B.state.completions;
    if (!completions.length) return 0;
    return Math.round(
      completions.reduce((sum, completion) => sum + Number(completion.score || 0), 0) /
        completions.length
    );
  };

  B.protectionScore = function protectionScore() {
    const control = B.controlStats();
    const training = B.trainingStats();
    const risks = B.state.risks;
    const riskCoverage = risks.length
      ? ((risks.filter((risk) => risk.status === "treated" || risk.status === "accepted").length +
          risks.filter((risk) => risk.status === "treating").length * 0.5) /
          risks.length) *
        100
      : 100;
    const score = control.coverage * 0.45 + training.pct * 0.3 + riskCoverage * 0.25;
    return Math.max(0, Math.min(100, Math.round(score)));
  };

  B.protectionBand = function protectionBand(score) {
    if (score >= 80) return { label: "Strong", className: "low" };
    if (score >= 65) return { label: "Good", className: "low" };
    if (score >= 45) return { label: "Needs focus", className: "high" };
    return { label: "At risk", className: "critical" };
  };

  /* ——— Navigation & activity ——————————————— */

  B.navigation = function navigation() {
    return [
      {
        label: "Overview",
        items: [{ route: "dashboard", label: "Dashboard", icon: "dashboard" }],
      },
      {
        label: "Manage",
        items: [
          { route: "risks", label: "Risk register", icon: "shield-alert" },
          { route: "controls", label: "Control checklist", icon: "clipboard-check" },
          {
            route: "incidents",
            label: "Incident desk",
            icon: "siren",
            badge: B.openIncidents().length,
            alertBadge: Boolean(B.primaryPrivacyIncident()),
          },
        ],
      },
      {
        label: "Monitor & learn",
        items: [
          { route: "activity", label: "Activity log", icon: "activity" },
          { route: "awareness", label: "Awareness center", icon: "graduation" },
        ],
      },
      {
        label: "Share",
        items: [{ route: "reports", label: "Management report", icon: "file" }],
      },
    ]
      .map((group) => ({
        ...group,
        items: group.items.filter((item) => B.canAccess(item.route)),
      }))
      .filter((group) => group.items.length);
  };

  B.log = function log(type, action, detail, entity) {
    const user = B.currentUser();
    if (!user) return;
    B.state.logs.unshift({
      id: B.uid("log"),
      type,
      action,
      detail: detail || "",
      userId: user.id,
      at: new Date().toISOString(),
      entity: entity || "",
    });
    if (B.state.logs.length > 400) B.state.logs.length = 400;
    B.save();
  };

  B.notificationItems = function notificationItems() {
    const items = [];
    const primary = B.primaryPrivacyIncident();
    if (primary) {
      const info = B.breachInfo(primary);
      items.push({
        tone: info.status === "overdue" ? "red" : "amber",
        icon: "clock",
        title: "72-hour privacy clock",
        description: `${primary.ref} · ${primary.title}`,
        meta: info.label,
        route: "incidents",
      });
    }

    const overdue = B.overdueControls();
    if (overdue.length) {
      items.push({
        tone: "amber",
        icon: "clipboard-check",
        title: `${overdue.length} overdue ${B.plural(overdue.length, "control")}`,
        description: overdue[0].title,
        meta: "Needs follow-up",
        route: "controls",
      });
    }

    const highRisks = B.activeRisks().filter(
      (risk) => B.riskScore(risk) >= 10
    ).length;
    if (highRisks) {
      items.push({
        tone: "red",
        icon: "shield-alert",
        title: `${highRisks} high or critical risks`,
        description: "Review treatment owners and target dates.",
        meta: "Risk register",
        route: "risks",
      });
    }

    const training = B.trainingStats();
    if (training.pct < 100) {
      const remaining = B.state.users.filter((user) => B.userTraining(user.id).completed < B.LESSONS.length)
        .length;
      items.push({
        tone: "blue",
        icon: "graduation",
        title: `Team training at ${training.pct}%`,
        description: `${remaining} ${B.plural(remaining, "team member")} still ${
          remaining === 1 ? "has" : "have"
        } lessons to finish.`,
        meta: "Awareness",
        route: "awareness",
      });
    }

    return items.slice(0, 4);
  };

  B.notificationCount = function notificationCount() {
    return B.notificationItems().length;
  };

  B.greeting = function greeting() {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  /* ——— Toast ——————————————————————————————— */

  B.toast = function toast(message, tone) {
    const root = document.getElementById("toast-root");
    if (!root) return;
    while (root.children.length > 2) root.removeChild(root.firstElementChild);
    const node = document.createElement("div");
    node.className = "toast" + (tone === "error" ? " error" : "");
    node.setAttribute("role", "status");
    node.innerHTML = `<span class="toast-icon">${B.icon(
      tone === "error" ? "alert-circle" : "check",
      13
    )}</span><span>${B.esc(message)}</span>`;
    root.appendChild(node);
    window.setTimeout(() => {
      node.classList.add("is-leaving");
      window.setTimeout(() => node.remove(), 210);
    }, 4300);
  };

  B.updateCountdowns = function updateCountdowns() {
    document.querySelectorAll("[data-countdown-at]").forEach((node) => {
      const incident = B.incidentById(node.getAttribute("data-countdown-at"));
      if (!incident) return;
      const info = B.breachInfo(incident);
      const text = node.querySelector("[data-countdown-value]") || node;
      if (info.status === "notified") {
        text.textContent = "Notified";
      } else if (info.status === "not-required") {
        text.textContent = "Not required";
      } else {
        text.textContent = info.label;
      }
      const caption = node.querySelector("[data-countdown-caption]");
      if (caption) {
        caption.textContent =
          info.status === "notified"
            ? "recorded"
            : info.status === "not-required"
            ? "recorded"
            : info.status === "overdue"
            ? "past due"
            : "remaining";
      }
      node.classList.toggle("is-overdue", info.status === "overdue");
      node.classList.toggle(
        "is-notified",
        info.status === "notified" || info.status === "not-required"
      );
    });
  };

  /* ——— initialize route ————————————————————— */
  B.ui.route = B.routeFromHash();
  if (!B.currentUser() || !B.canAccess(B.ui.route)) {
    B.ui.route = "dashboard";
  }
})();
