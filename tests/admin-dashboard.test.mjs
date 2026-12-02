import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import vm from "node:vm";
import { dashboardPage, dashboardSection } from "../src/server/adminDashboard.ts";

test("dashboard shell selects a known section and keeps sign-out CSRF protected", () => {
  const html = dashboardPage(dashboardSection("overview"), "a".repeat(64));
  assert.match(html, /A better view of what matters/);
  assert.match(html, /Active users in the last 30 minutes/);
  assert.doesNotMatch(dashboardPage(dashboardSection("traffic"), "a".repeat(64)), /id="realtime-report"/);
  assert.match(html, /name="csrfToken" value="a{64}"/);
  for (const section of ["overview", "traffic", "acquisition", "pages", "geography", "devices", "conversions", "reports", "settings"]) {
    assert.match(html, new RegExp(`href="/admin/analytics\\?view=${section}"`));
  }
  assert.equal(dashboardSection("<script>").id, "overview");
  const settings = dashboardPage(dashboardSection("settings"), "a".repeat(64), {
    email: "admin@example.test",
    ga4Configured: true,
    workspace: { admin: { fullName: "<b>Admin</b>", role: "admin", lastLoginAt: "2026-12-02T10:30:00Z" }, activity: [{ action: "login_success", createdAt: "2026-12-02T10:30:00Z" }] },
  });
  assert.match(settings, /admin@example\.test/);
  assert.match(settings, /&#60;b&#62;Admin&#60;\/b&#62;|&#60;b&#62;Admin&#60;&#47;b&#62;/);
  assert.doesNotMatch(settings, /<b>Admin/);
  assert.match(settings, /2026-12-02 10:30 UTC/);
  assert.match(settings, /login success/);
  assert.match(settings, /Configured/);
  assert.doesNotMatch(settings, /id="date-filter"|COMING IN A LATER PHASE/);
  const degraded = dashboardPage(dashboardSection("settings"), "a".repeat(64), { email: "a@b.test", ga4Configured: false, workspace: null });
  assert.match(degraded, /temporarily unavailable/);
  assert.match(degraded, /Not configured/);
  const reports = dashboardPage(dashboardSection("reports"), "a".repeat(64));
  assert.match(reports, /id="month-select"/);
  assert.match(reports, /id="export-csv"/);
  assert.doesNotMatch(html, /id="export-bar"/);
});

class Element {
  constructor(tag = "div") { this.tag = tag; this.children = []; this.events = {}; this.dataset = {}; this._text = ""; }
  set textContent(value) { this._text = String(value); this.children = []; }
  get textContent() { return this._text + this.children.map((child) => child.textContent).join(""); }
  append(...children) { this.children.push(...children); }
  replaceChildren(...children) { this._text = ""; this.children = children; }
  addEventListener(name, callback) { this.events[name] = callback; }
  setAttribute(name, value) { this[name] = value; }
  querySelectorAll(selector) { return selector === "[data-days]" ? (this.presets || []) : []; }
}

async function dashboard(view, fetch) {
  const elements = Object.fromEntries(["dashboard-report", "dashboard-status", "date-filter", "start-date", "end-date"].map((id) => [id, new Element()]));
  if (view === "overview") elements["realtime-report"] = new Element();
  if (view === "reports") for (const id of ["month-select", "export-bar", "export-csv", "export-pdf"]) elements[id] = new Element();
  elements["date-filter"].presets = [7, 30, 90].map((days) => { const button = new Element("button"); button.dataset.days = String(days); return button; });
  const document = {
    body: { dataset: { view } },
    events: {},
    getElementById: (id) => elements[id],
    createElement: (tag) => new Element(tag),
    createElementNS: (namespace, tag) => new Element(tag),
    createTextNode: (text) => { const element = new Element("#text"); element.textContent = text; return element; },
    createDocumentFragment: () => new Element("fragment"),
    addEventListener(name, callback) { this.events[name] = callback; },
  };
  elements.document = document;
  const code = await readFile(new URL("../public/admin-dashboard.js", import.meta.url), "utf8");
  const schedule = (callback, delay) => { const timer = setTimeout(callback, delay); if (delay === 60000) timer.unref(); return timer; };
  const printed = [];
  const context = vm.createContext({ document, fetch, window: { location: { assign() {} }, print: () => printed.push(document.title), addEventListener() {} }, URLSearchParams, AbortController, setTimeout: schedule, clearTimeout, Intl });
  elements.context = context;
  elements.printed = printed;
  vm.runInContext(code, context);
  await new Promise((resolve) => setTimeout(resolve, 0));
  return elements;
}

function response(report) {
  return { ok: true, status: 200, json: async () => ({ report }) };
}

test("renders real report data as text and exposes data quality notices", async () => {
  const calls = [];
  const report = { rows: [{ pageTitle: "<img onerror=alert(1)>", pagePath: "/test", screenPageViews: 42, activeUsers: 9, userEngagementDuration: 12 }], rowCount: 1, sampled: true };
  const elements = await dashboard("pages", async (url) => { calls.push(url); return response(report); });
  assert.match(calls[0], /^\/api\/admin\/analytics\/pages\?startDate=\d{4}-\d{2}-\d{2}&endDate=\d{4}-\d{2}-\d{2}$/);
  assert.match(elements["dashboard-report"].textContent, /<img onerror=alert\(1\)>/);
  assert.match(elements["dashboard-report"].textContent, /42/);
  assert.match(elements["dashboard-status"].textContent, /sampled/);
  assert.equal(elements["dashboard-report"].children[0].children.some((child) => child.tag === "img"), false);
});

test("shows empty and rate-limited states without fabricating data", async () => {
  const empty = await dashboard("traffic", async () => response({ rows: [], rowCount: 0 }));
  assert.match(empty["dashboard-report"].textContent, /No data for this period/);
  const blocked = await dashboard("traffic", async () => ({ status: 429, ok: false }));
  assert.match(blocked["dashboard-report"].textContent, /Too many requests/);
});

test("rejects invalid date ranges without making another request", async () => {
  let calls = 0;
  const elements = await dashboard("traffic", async () => { calls++; return response({ rows: [], rowCount: 0 }); });
  elements["start-date"].value = "2024-01-01";
  elements["end-date"].value = "2025-02-01";
  elements["date-filter"].events.submit({ preventDefault() {} });
  assert.equal(calls, 1);
  assert.match(elements["dashboard-status"].textContent, /at most 366 days/);
});

test("live users remain visible when standard reports are empty or unavailable", async () => {
  const elements = await dashboard("overview", async (url) => {
    if (url.endsWith("/realtime")) return response({ activeUsers: 2 });
    return response({ rows: [], rowCount: 0, timeZone: "Asia/Riyadh" });
  });
  assert.match(elements["realtime-report"].textContent, /2/);
  assert.match(elements["dashboard-report"].textContent, /No standard report data/);
  assert.match(elements["dashboard-report"].textContent, /Asia\/Riyadh/);
  const unavailable = await dashboard("overview", async (url) => url.endsWith("/realtime")
    ? ({ status: 429, ok: false })
    : response({ rows: [], rowCount: 0 }));
  assert.match(unavailable["realtime-report"].textContent, /Too many requests/);
  assert.match(unavailable["dashboard-report"].textContent, /No standard report data/);
});

test("live reporting pauses while hidden and refreshes when visible again", async () => {
  let liveCalls = 0;
  const elements = await dashboard("overview", async (url) => {
    if (url.endsWith("/realtime")) return response({ activeUsers: ++liveCalls });
    return response({ rows: [], rowCount: 0 });
  });
  elements.document.hidden = true;
  elements.document.events.visibilitychange();
  assert.equal(liveCalls, 1);
  elements.document.hidden = false;
  elements.document.events.visibilitychange();
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(liveCalls, 2);
  assert.match(elements["realtime-report"].textContent, /2/);
});

function overviewFetch(calls) {
  return async (url) => {
    calls.push(url);
    const name = url.split("?")[0].split("/").pop();
    const start = new URL(url, "http://x").searchParams.get("startDate");
    const rows = {
      overview: start === calls.firstStart ? [{ activeUsers: 150, sessions: 200, screenPageViews: 400, engagedSessions: 100, keyEvents: 8 }]
        : [{ activeUsers: 100, sessions: 0, screenPageViews: 500, engagedSessions: 100, keyEvents: 0 }],
      traffic: [{ date: "20250101", sessions: 5, activeUsers: 4 }, { date: "20250102", sessions: 9, activeUsers: 6 }],
      sources: [{ sessionDefaultChannelGroup: "Organic Search", sessions: 30 }, { sessionDefaultChannelGroup: "Direct", sessions: 10 }],
      "landing-pages": [{ landingPage: "/contact", sessions: 12, keyEvents: 3 }],
      devices: [{ deviceCategory: "mobile", sessions: 30 }, { deviceCategory: "desktop", sessions: 10 }],
      conversions: [{ eventName: "generate_lead", eventCount: 10 }],
    }[name];
    if (!rows) return { status: 200, ok: true, json: async () => ({ report: { activeUsers: 1 } }) };
    return response({ rows, rowCount: rows.length });
  };
}

test("overview compares with the previous period and renders charts from real rows", async () => {
  const calls = [];
  const fetch = overviewFetch(calls);
  const first = await dashboard("overview", async (url) => {
    if (!calls.firstStart && !url.endsWith("/realtime")) calls.firstStart = new URL(url, "http://x").searchParams.get("startDate");
    return fetch(url);
  });
  const ranges = calls.filter((url) => url.includes("/overview?")).map((url) => new URL(url, "http://x").searchParams);
  assert.equal(ranges.length, 2);
  const [current, previous] = ranges;
  const days = (a, b) => (Date.parse(b) - Date.parse(a)) / 86400000;
  assert.equal(days(previous.get("endDate"), current.get("startDate")), 1);
  assert.equal(days(previous.get("startDate"), previous.get("endDate")), days(current.get("startDate"), current.get("endDate")));
  const text = first["dashboard-report"].textContent;
  assert.match(text, /▲ 50\.0% vs previous period/);
  assert.match(text, /▼ 20\.0% vs previous period/);
  assert.match(text, /No prior data/);
  assert.match(text, /Daily traffic/);
  assert.match(text, /\/contact/);
  assert.match(text, /Mobile.*75%/);
  assert.match(text, /10Contact form submissions/);
  assert.match(text, /5\.0% of sessions/);
});

test("quick ranges reload the selected number of completed days", async () => {
  const calls = [];
  const elements = await dashboard("traffic", async (url) => { calls.push(url); return response({ rows: [], rowCount: 0 }); });
  elements["date-filter"].presets[0].events.click();
  const query = new URL(calls.at(-1), "http://x").searchParams;
  assert.equal((Date.parse(query.get("endDate")) - Date.parse(query.get("startDate"))) / 86400000, 6);
  assert.equal(elements["date-filter"].presets[0]["aria-pressed"], "true");
});

test("detail pages zero-fill named conversions and channels and support campaigns", async () => {
  const conversions = await dashboard("conversions", async () => response({ rows: [{ eventName: "click_phone", eventCount: 4 }], rowCount: 1 }));
  assert.match(conversions["dashboard-report"].textContent, /Contact form submissions0/);
  assert.match(conversions["dashboard-report"].textContent, /Phone clicks4/);
  const campaigns = await dashboard("campaigns", async (url) => response({ rows: [{ sessionSource: "google", sessionMedium: "cpc", sessionCampaignName: "spring", sessions: 3, keyEvents: 1 }], rowCount: 1 }));
  assert.match(campaigns["dashboard-report"].textContent, /googlecpcspring3—1/);
  const channels = await dashboard("acquisition", async () => response({ rows: [{ sessionDefaultChannelGroup: "Email", sessions: 6 }], rowCount: 1 }));
  assert.match(channels["dashboard-report"].textContent, /Email: ?6|Email6 · 100%/);
});

test("reports page loads every section, offers completed months and builds a safe CSV", async () => {
  const calls = [];
  const elements = await dashboard("reports", async (url) => {
    calls.push(url);
    const name = url.split("?")[0].split("/").pop();
    const rows = {
      overview: [{ activeUsers: 10, sessions: 20, screenPageViews: 30, engagedSessions: 5, keyEvents: 1 }],
      pages: [{ pageTitle: "=HYPERLINK(\"x\")", pagePath: "/a,b", screenPageViews: 3, activeUsers: 2, userEngagementDuration: 9 }],
      traffic: [{ date: "20250101", sessions: 1, activeUsers: 1, screenPageViews: 1, engagedSessions: 0 }],
    }[name] || [];
    return response({ rows, rowCount: rows.length, timeZone: "Asia/Riyadh" });
  });
  assert.equal(calls.length, 9);
  assert.equal(elements["export-bar"].hidden, false);
  const months = elements["month-select"].children;
  assert.equal(months.length, 13 - 1);
  const [from, to] = months[0].value.split("|");
  assert.ok(to < new Date().toISOString().slice(0, 10) && from.endsWith("-01"));
  const csv = elements.context.buildCsv(vm.runInContext("lastReport", elements.context));
  assert.match(csv, /^GULF NET analytics report\r\nPeriod,\d{4}-\d{2}-\d{2} to /);
  assert.match(csv, /Reporting time zone,Asia\/Riyadh/);
  assert.match(csv, /Sessions,20,20,0/);
  assert.match(csv, /'=HYPERLINK\("x"\)|"'=HYPERLINK/);
  assert.match(csv, /"\/a,b"/);
  assert.match(csv, /2025-01-01,1,1,1,0/);
  elements["export-pdf"].events.click();
  assert.match(elements.printed[0], /^GULF NET analytics /);
  elements["month-select"].value = months[1].value;
  elements["month-select"].events.change();
  assert.equal(elements["start-date"].value, months[1].value.split("|")[0]);
});
