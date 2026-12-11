/* Lightweight inline icon set for Bantay Cyber Desk. */

(function () {
  const paths = {
    dashboard:
      '<rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/>',
    shield:
      '<path d="M12 21.2s7.4-3.7 7.4-9.2V5.6L12 2.8 4.6 5.6V12c0 5.5 7.4 9.2 7.4 9.2Z"/>',
    "shield-check":
      '<path d="M12 21.2s7.4-3.7 7.4-9.2V5.6L12 2.8 4.6 5.6V12c0 5.5 7.4 9.2 7.4 9.2Z"/><path d="m8.8 11.8 2.2 2.2 4.6-5"/>',
    "shield-alert":
      '<path d="M12 21.2s7.4-3.7 7.4-9.2V5.6L12 2.8 4.6 5.6V12c0 5.5 7.4 9.2 7.4 9.2Z"/><path d="M12 8v4.4"/><path d="M12 16h.01"/>',
    clipboard:
      '<rect x="5" y="4.5" width="14" height="17" rx="2"/><path d="M9 4.5V3.3c0-.7.6-1.3 1.3-1.3h3.4c.7 0 1.3.6 1.3 1.3v1.2"/><path d="M8.5 9h7"/><path d="M8.5 13h7"/><path d="M8.5 17h4"/>',
    "clipboard-check":
      '<rect x="5" y="4.5" width="14" height="17" rx="2"/><path d="M9 4.5V3.3c0-.7.6-1.3 1.3-1.3h3.4c.7 0 1.3.6 1.3 1.3v1.2"/><path d="m8.5 13.2 2.2 2.2 4.8-5"/>',
    activity:
      '<path d="M3 12h4l2.4-6.5 4.2 13 2.4-6.5h5"/>',
    alert:
      '<path d="M10.4 3.7 2.8 17a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3L13.6 3.7a1.84 1.84 0 0 0-3.2 0Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    "alert-circle":
      '<circle cx="12" cy="12" r="9"/><path d="M12 8v4.5"/><path d="M12 16h.01"/>',
    graduation:
      '<path d="m2.8 8.7 9.2-4.4 9.2 4.4-9.2 4.4-9.2-4.4Z"/><path d="M6 10.8v5.2c0 1.4 2.7 3 6 3s6-1.6 6-3v-5.2"/><path d="M21.2 8.7v5.4"/>',
    file:
      '<path d="M14 2.8H6.8A1.8 1.8 0 0 0 5 4.6v14.8a1.8 1.8 0 0 0 1.8 1.8h10.4a1.8 1.8 0 0 0 1.8-1.8V8Z"/><path d="M14 2.8V8h5"/><path d="M8.5 13h7"/><path d="M8.5 17h5"/>',
    settings:
      '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-2.83 2.83-.06-.06a1.7 1.7 0 0 0-1.88-.34 1.7 1.7 0 0 0-1.03 1.56V21h-4v-.08A1.7 1.7 0 0 0 8.96 19.4a1.7 1.7 0 0 0-1.88.34l-.06.06-2.83-2.83.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.56-1.03H3v-4h.08A1.7 1.7 0 0 0 4.6 8.96a1.7 1.7 0 0 0-.34-1.88L4.2 7.02l2.83-2.83.06.06a1.7 1.7 0 0 0 1.88.34A1.7 1.7 0 0 0 10 3.03V3h4v.08a1.7 1.7 0 0 0 1.03 1.56 1.7 1.7 0 0 0 1.88-.34l.06-.06 2.83 2.83-.06.06a1.7 1.7 0 0 0-.34 1.88A1.7 1.7 0 0 0 20.97 10H21v4h-.08A1.7 1.7 0 0 0 19.4 15Z"/>',
    bell:
      '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10.3 21a2 2 0 0 0 3.4 0"/>',
    search:
      '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    plus:
      '<path d="M12 5v14"/><path d="M5 12h14"/>',
    "arrow-right":
      '<path d="M4 12h16"/><path d="m14 6 6 6-6 6"/>',
    "arrow-left":
      '<path d="M20 12H4"/><path d="m10 18-6-6 6-6"/>',
    "arrow-up-right":
      '<path d="M7 17 17 7"/><path d="M7 7h10v10"/>',
    "chevron-right":
      '<path d="m9 18 6-6-6-6"/>',
    "chevron-down":
      '<path d="m6 9 6 6 6-6"/>',
    "chevron-left":
      '<path d="m15 18-6-6 6-6"/>',
    x:
      '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    menu:
      '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>',
    users:
      '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    user:
      '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    clock:
      '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    calendar:
      '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4"/><path d="M8 3v4"/><path d="M3 10h18"/>',
    download:
      '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>',
    upload:
      '<path d="M12 21V9"/><path d="m7 14 5-5 5 5"/><path d="M5 3h14"/>',
    printer:
      '<path d="M6 9V3h12v6"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="7" rx="1.2"/>',
    "log-out":
      '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    lock:
      '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><path d="M12 14v3"/>',
    check:
      '<path d="m4.5 12.5 5 5L19.5 7"/>',
    "check-circle":
      '<circle cx="12" cy="12" r="9"/><path d="m8 12 2.6 2.6 5.4-5.4"/>',
    edit:
      '<path d="M12 20H4a2 2 0 0 1-2-2v-8"/><path d="M18.5 2.5a2.1 2.1 0 0 1 3 3L10 17l-4 1 1-4Z"/>',
    refresh:
      '<path d="M20 7h-5V2"/><path d="M20 7a9 9 0 1 0 2 6"/>',
    mail:
      '<rect x="2.5" y="4.5" width="19" height="15" rx="2"/><path d="m3 6 9 6.5L21 6"/>',
    key:
      '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m11 12 9-9"/><path d="m16 3 4 4"/><path d="m14.5 4.5 4 4"/>',
    smartphone:
      '<rect x="6.5" y="2" width="11" height="20" rx="2.2"/><path d="M11 18.5h2"/>',
    database:
      '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    globe:
      '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.8 3.1 4 6 4 9s-1.2 5.9-4 9c-2.8-3.1-4-6-4-9s1.2-5.9 4-9Z"/>',
    siren:
      '<path d="M6 18v-5a6 6 0 0 1 12 0v5"/><path d="M4 18h16"/><path d="M12 2v2"/><path d="m19.1 4.9 1.4 1.4"/><path d="m3.5 6.3 1.4-1.4"/><path d="M9 22h6"/><path d="M6 18v-5a6 6 0 0 1 12 0v5"/>',
    info:
      '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/>',
    external:
      '<path d="M15 3h6v6"/><path d="m10 14 11-11"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    eye:
      '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    "eye-off":
      '<path d="m3 3 18 18"/><path d="M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 5.2A10.2 10.2 0 0 1 12 5c6.5 0 10 7 10 7a17.7 17.7 0 0 1-3.2 4.2"/><path d="M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a10.7 10.7 0 0 0 5.4-1.4"/>',
    trash:
      '<path d="M3 6h18"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/><path d="m19 6-.7 13a2 2 0 0 1-2 1.9H7.7a2 2 0 0 1-2-1.9L5 6"/><path d="M10 11v5"/><path d="M14 11v5"/>',
    sparkles:
      '<path d="m12 3-1.4 4.1a4.4 4.4 0 0 1-2.7 2.7L3.8 11l4.1 1.4a4.4 4.4 0 0 1 2.7 2.7L12 19l1.4-4.1a4.4 4.4 0 0 1 2.7-2.7l4.1-1.3-4.1-1.4a4.4 4.4 0 0 1-2.7-2.7L12 3Z"/><path d="M19 17v4"/><path d="M17 19h4"/>',
    filter:
      '<path d="M4 5h16l-6.4 7.1v5.3l-3.2 1.8v-7.1L4 5Z"/>',
    wifi:
      '<path d="M2.8 8.5a15.2 15.2 0 0 1 18.4 0"/><path d="M5.7 12a10.5 10.5 0 0 1 12.6 0"/><path d="M8.7 15.5a5.6 5.6 0 0 1 6.6 0"/><path d="M12 19h.01"/>',
    receipt:
      '<path d="M5 3v18l2.5-1.5L10 21l2-1.5L14 21l2.5-1.5L19 21V3Z"/><path d="M9 8h6"/><path d="M9 12h6"/><path d="M9 16h3"/>',
    laptop:
      '<rect x="4.5" y="4" width="15" height="11" rx="1.5"/><path d="M3 18h18l-1.5-3h-15L3 18Z"/>',
    monitor:
      '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8"/><path d="M12 17v4"/>',
    "more-horizontal":
      '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    "book-open":
      '<path d="M2.5 4.5h6a3.5 3.5 0 0 1 3.5 3.5v12a3 3 0 0 0-3-3H2.5Z"/><path d="M21.5 4.5h-6A3.5 3.5 0 0 0 12 8v12a3 3 0 0 1 3-3h6.5Z"/>',
    "trend-up":
      '<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    send:
      '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    briefcase:
      '<rect x="2.5" y="7" width="19" height="13" rx="2"/><path d="M8 7V4.5A1.5 1.5 0 0 1 9.5 3h5A1.5 1.5 0 0 1 16 4.5V7"/><path d="M2.5 12h19"/>',
    flag:
      '<path d="M5 22V4"/><path d="M5 4c4-2 8 2 14 0v9c-6 2-10-2-14 0"/>',
    play:
      '<path d="M7 4.5v15l12-7.5Z"/>',
    "panel-left":
      '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/>',
    "dots-grid":
      '<circle cx="5" cy="5" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="19" cy="5" r="1"/><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="19" r="1"/><circle cx="12" cy="19" r="1"/><circle cx="19" cy="19" r="1"/>',
  };

  function icon(name, size = 18, className = "") {
    const body = paths[name] || paths.info;
    return `<svg class="icon ${className}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  function logoMark(dark = false) {
    return `<svg class="brand-mark-svg" viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <path d="M20 4.5 33 9.3v10.5c0 7.9-8.8 13.2-13 15.2-4.2-2-13-7.3-13-15.2V9.3L20 4.5Z" stroke="${dark ? "#0B2B27" : "#D9F27B"}" stroke-width="2.1"/>
      <path d="m13.7 20.1 4.2 4.2 8.8-9.1" stroke="${dark ? "#0B2B27" : "#D9F27B"}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="20" cy="20" r="16.4" stroke="${dark ? "#0B2B27" : "#D9F27B"}" stroke-opacity=".16"/>
    </svg>`;
  }

  window.BantayIcons = { icon, paths, logoMark };
})();
