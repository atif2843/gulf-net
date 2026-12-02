const sections = [
  { id: "overview", label: "Overview", icon: "overview", description: "A clear view of your digital performance." },
  { id: "traffic", label: "Traffic", icon: "traffic", description: "Understand how visitors engage with your website." },
  { id: "acquisition", label: "Acquisition", icon: "acquisition", description: "See the channels bringing visitors to GULF NET." },
  { id: "pages", label: "Top Pages", icon: "pages", description: "Explore the content your visitors are viewing." },
  { id: "geography", label: "Geography", icon: "geography", description: "See where your website audience is located." },
  { id: "devices", label: "Devices", icon: "devices", description: "Understand the devices and browsers your audience uses." },
  { id: "conversions", label: "Conversions", icon: "conversions", description: "Follow the actions that matter to your business." },
  { id: "campaigns", label: "Campaigns", icon: "acquisition", description: "Review campaign sources, mediums and conversion performance." },
  { id: "enquiries", label: "Enquiries", icon: "enquiries", description: "Read contact form submissions and reply from info@gulf-net.com." },
  { id: "reports", label: "Reports", icon: "reports", description: "Monthly summaries and exports of aggregated analytics data." },
  { id: "settings", label: "Settings", icon: "settings", description: "Your analytics workspace settings." },
] as const;

type Section = typeof sections[number];

const icons: Record<Section["icon"], string> = {
  overview: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  traffic: '<path d="M3 19V5m0 14h18M7 15l4-4 3 2 6-7"/>',
  acquisition: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  pages: '<path d="M6 3h8l4 4v14H6zM14 3v5h5M9 12h6M9 16h6"/>',
  geography: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.5"/>',
  devices: '<rect x="3" y="4" width="14" height="11" rx="1"/><path d="M7 19h6m-3-4v4"/><rect x="18" y="10" width="4" height="9" rx="1"/>',
  conversions: '<path d="M12 3v4m0 10v4M3 12h4m10 0h4"/><circle cx="12" cy="12" r="5"/><path d="m10 12 1.4 1.4L14 10.5"/>',
  enquiries: '<rect x="3" y="5" width="18" height="14" rx="1"/><path d="m3 7 9 6 9-6"/>',
  reports: '<path d="M5 3h14v18H5zM8 16v-3m4 3V8m4 8v-5"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1l1.5-1.2-1.5-2.6-1.8.6a7 7 0 0 0-1.7-1L15 5h-3l-.5 1.8a7 7 0 0 0-1.7 1l-1.8-.6-1.5 2.6L8 11a7 7 0 0 0 0 2l-1.5 1.2L8 16.8l1.8-.6a7 7 0 0 0 1.7 1L12 19h3l.4-1.8a7 7 0 0 0 1.7-1l1.8.6 1.5-2.6L18.9 13c.1-.3.1-.7.1-1z" transform="translate(-1.5 0)"/>',
};

function icon(name: Section["icon"]) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
}

function navigation(selected: Section["id"]) {
  const current = selected === "campaigns" ? "acquisition" : selected;
  return sections.filter((section) => section.id !== "campaigns").map((section) => `<a class="dashboard-nav-link${section.id === current ? " is-active" : ""}" href="/admin/analytics?view=${section.id}"${section.id === current ? ' aria-current="page"' : ""}>${icon(section.icon)}<span>${section.label}</span>${section.id === current ? '<span class="active-dot"></span>' : ""}</a>`).join("");
}

export function dashboardSection(value: string | null): Section {
  return sections.find((section) => section.id === value) ?? sections[0];
}

export type SettingsView = {
  email: string;
  workspace: { admin: { fullName: string | null; role: string; lastLoginAt: string | null } | null; activity: { action: string; createdAt: string }[] } | null;
  ga4Configured: boolean;
};

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
}

function formatTime(value: string | null) {
  const time = value ? new Date(value) : null;
  return time && !Number.isNaN(time.getTime()) ? `${time.toISOString().slice(0, 16).replace("T", " ")} UTC` : "Not recorded";
}

function settingsContent(view?: SettingsView) {
  const row = (label: string, value: string) => `<div class="settings-row"><dt>${label}</dt><dd>${value}</dd></div>`;
  const admin = view?.workspace?.admin;
  const account = view
    ? [
      row("Email", escapeHtml(view.email)),
      row("Name", admin?.fullName ? escapeHtml(admin.fullName) : "Not set"),
      row("Role", admin ? escapeHtml(admin.role) : "Unavailable"),
      row("Last sign-in", admin ? formatTime(admin.lastLoginAt) : "Unavailable"),
    ].join("")
    : row("Account", "Account details are unavailable.");
  const activity = view?.workspace
    ? view.workspace.activity.length
      ? `<ul class="settings-activity">${view.workspace.activity.map((item) => `<li><span>${escapeHtml(item.action.replace(/_/g, " "))}</span><time>${formatTime(item.createdAt)}</time></li>`).join("")}</ul>`
      : '<p class="mini-empty">No recent activity recorded.</p>'
    : '<p class="mini-empty">Recent activity is temporarily unavailable.</p>';
  const status = (ok: boolean) => `<span class="status-pill ${ok ? "is-ok" : "is-warn"}">${ok ? "Configured" : "Not configured"}</span>`;
  const events = ["generate_lead", "click_phone", "click_email", "click_whatsapp", "view_service", "contact_form_start"]
    .map((name) => `<li><code>${name}</code></li>`).join("");
  return `<div class="settings-grid">
<section class="panel"><div class="panel-header"><div><h2>Your account</h2><p>The administrator signed in to this workspace</p></div></div><dl class="settings-list">${account}</dl></section>
<section class="panel"><div class="panel-header"><div><h2>Workspace status</h2><p>Connections and reporting defaults</p></div></div><dl class="settings-list">${row("Google Analytics reporting", view ? status(view.ga4Configured) : "Unavailable")}${row("Website tracking", "Consent-based, through Google Tag Manager")}${row("Default period", "Last 30 completed days")}${row("Maximum range", "366 days")}${row("Report refresh", "Cached for up to 5 minutes; live users every minute")}${row("Request limit", "60 requests per administrator per minute")}</dl></section>
<section class="panel"><div class="panel-header"><div><h2>Recent activity</h2><p>Your latest authentication events</p></div></div>${activity}</section>
<section class="panel"><div class="panel-header"><div><h2>Tracked events</h2><p>Sent only after a visitor accepts analytics cookies; never include personal details</p></div></div><ul class="settings-events">${events}</ul></section>
</div>`;
}

export function dashboardPage(section: Section, csrfToken: string, workspace?: SettingsView) {
  const nav = navigation(section.id);
  const planned = section.id === "settings" || section.id === "enquiries";
  const related = section.id === "acquisition"
    ? '<a class="text-action" href="/admin/analytics?view=campaigns">View campaign performance <span aria-hidden="true">→</span></a>'
    : section.id === "campaigns"
      ? '<a class="text-action" href="/admin/analytics?view=acquisition"><span aria-hidden="true">←</span> Back to acquisition</a>'
      : "";
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>${section.label} | GULF NET Analytics</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/admin-dashboard.css"><script type="module" src="/admin-dashboard.js"></script>${section.id === "enquiries" ? '<script type="module" src="/admin-enquiries.js"></script>' : ""}</head>
<body data-view="${section.id}"><div class="dashboard-shell">
<aside class="dashboard-sidebar" aria-label="Analytics sidebar">
  <a class="dashboard-brand" href="/" aria-label="GULF NET home"><span class="brand-word">GULF NET</span><span class="brand-tagline">NETWORKING SOLUTION</span></a>
  <div class="workspace-label"><span class="workspace-icon">${icon("overview")}</span><span><strong>Analytics</strong><small>ADMIN WORKSPACE</small></span><span class="workspace-status"></span></div>
  <div class="nav-caption">WORKSPACE</div><nav class="dashboard-nav" aria-label="Analytics navigation">${nav}</nav>
  <div class="sidebar-bottom"><span class="secure-mark">${icon("settings")}</span><div><strong>Private workspace</strong><p>Only approved admins can access analytics.</p></div></div>
</aside>
<div class="dashboard-main"><header class="dashboard-header">
  <details class="mobile-menu"><summary aria-label="Open analytics navigation"><span></span><span></span><span></span></summary><nav class="mobile-nav" aria-label="Mobile analytics navigation">${nav}</nav></details>
  <div class="header-crumb"><span>WORKSPACE</span><span class="crumb-divider">/</span><strong>${section.label}</strong></div>
  <div class="header-actions"><a class="site-link" href="/">View website <span aria-hidden="true">↗</span></a><span class="header-divider"></span><span class="admin-avatar" aria-hidden="true">GN</span><span class="admin-label">Administrator<small>GULF NET</small></span>
  <form method="post" action="/api/auth/signout"><input type="hidden" name="csrfToken" value="${csrfToken}"><input type="hidden" name="callbackUrl" value="/admin/login"><button class="sign-out" type="submit">Sign out</button></form></div>
</header>
<main class="dashboard-content"><div class="page-heading"><div><div class="eyebrow"><span></span> ANALYTICS / ${section.label.toUpperCase()}</div><h1>${section.id === "overview" ? "A better view of what matters." : section.label + "."}</h1><p>${section.description}</p>${related}</div>
${planned ? "" : `<form class="date-filter" id="date-filter"><div class="filter-label">REPORTING PERIOD</div><div class="range-presets" role="group" aria-label="Quick date ranges"><button type="button" data-days="7" aria-pressed="false">Last 7 days</button><button type="button" data-days="30" aria-pressed="true">Last 30 days</button><button type="button" data-days="90" aria-pressed="false">Last 90 days</button></div>${section.id === "reports" ? '<div class="month-picker"><label for="month-select">Monthly report</label><select id="month-select"><option value="">Choose a month</option></select></div>' : ""}<div class="date-inputs"><label for="start-date" class="sr-only">Start date</label><input id="start-date" name="startDate" type="date" required><span aria-hidden="true">—</span><label for="end-date" class="sr-only">End date</label><input id="end-date" name="endDate" type="date" required><button type="submit">Apply <span aria-hidden="true">↗</span></button></div></form>`}</div>
${planned ? (section.id === "enquiries" ? '<div id="enquiries-root" aria-live="polite"><div class="loading-panel">Loading enquiries...</div></div><noscript><p class="noscript">JavaScript is required to load enquiries.</p></noscript>' : settingsContent(workspace)) : `${section.id === "overview" ? `<section class="realtime-panel" aria-labelledby="realtime-heading"><div><div class="realtime-label"><span></span> REAL-TIME ACTIVITY</div><h2 id="realtime-heading">Active users in the last 30 minutes</h2><p>Live activity is separate from the reporting period below.</p></div><div id="realtime-report" class="realtime-result" aria-live="polite">Loading live activity...</div></section>` : ""}${section.id === "reports" ? '<div id="export-bar" class="export-bar" hidden><span>Exports contain aggregated data only.</span><button type="button" id="export-csv">Download CSV</button><button type="button" id="export-pdf">Download PDF</button></div>' : ""}<div id="dashboard-status" class="dashboard-status" role="status" aria-live="polite"></div><div id="dashboard-report" aria-live="polite"><div class="loading-panel">Loading analytics...</div></div><noscript><p class="noscript">JavaScript is required to load analytics reports.</p></noscript>`}
<footer class="dashboard-footer"><span>© GULF NET. NETWORKING SOLUTION.</span><span>PRIVATE ANALYTICS WORKSPACE <span class="footer-dot"></span></span></footer>
</main></div></div></body></html>`;
}
