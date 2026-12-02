const view = document.body.dataset.view;
const reportRoot = document.getElementById("dashboard-report");
const status = document.getElementById("dashboard-status");
const form = document.getElementById("date-filter");
const realtimeRoot = document.getElementById("realtime-report");

const columns = {
  traffic: [
    ["date", "Date"], ["sessions", "Sessions"], ["activeUsers", "Active users"],
    ["screenPageViews", "Page views"], ["engagedSessions", "Engaged sessions"],
  ],
  acquisition: [
    ["sessionDefaultChannelGroup", "Channel"], ["sessions", "Sessions"],
    ["activeUsers", "Active users"], ["keyEvents", "Key events"],
  ],
  pages: [
    ["pageTitle", "Page title"], ["pagePath", "Page path"], ["screenPageViews", "Views"],
    ["activeUsers", "Active users"], ["userEngagementDuration", "Engagement time"],
  ],
  geography: [["country", "Country"], ["city", "City"], ["activeUsers", "Active users"], ["sessions", "Sessions"]],
  devices: [["deviceCategory", "Device"], ["browser", "Browser"], ["operatingSystem", "Operating system"], ["activeUsers", "Active users"], ["sessions", "Sessions"]],
  conversions: [["eventName", "Event"], ["eventCount", "Events"], ["activeUsers", "Active users"], ["keyEvents", "Key events"]],
  campaigns: [
    ["sessionSource", "Source"], ["sessionMedium", "Medium"], ["sessionCampaignName", "Campaign"],
    ["sessions", "Sessions"], ["activeUsers", "Active users"], ["keyEvents", "Key events"],
  ],
};
const endpoints = { acquisition: "sources", pages: "pages" };
const numberFormat = new Intl.NumberFormat("en");
let controller;
let sequence = 0;

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function valueFor(value, key) {
  if (value === undefined || value === null || value === "") return "—";
  if (key === "date" && typeof value === "string" && /^\d{8}$/.test(value)) {
    return `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}`;
  }
  if (key === "userEngagementDuration" && typeof value === "number") {
    return `${numberFormat.format(Math.round(value))} sec`;
  }
  if (key === "eventName" && typeof value === "string") {
    return ({ generate_lead: "Contact form submissions", click_phone: "Phone clicks", click_email: "Email clicks", click_whatsapp: "WhatsApp clicks" })[value] || value;
  }
  return typeof value === "number" ? numberFormat.format(value) : String(value);
}

function panelHeader(title, subtitle, link) {
  const header = node("div", "panel-header");
  const text = node("div");
  text.append(node("h2", "", title), node("p", "", subtitle));
  header.append(text);
  if (link) {
    const anchor = node("a", "panel-link", "VIEW REPORT ↗");
    anchor.href = `/admin/analytics?view=${link}`;
    header.append(anchor);
  }
  return header;
}

function emptyMessage() {
  const empty = node("div", "empty-state");
  empty.append(node("span", "empty-symbol", "↗"), node("strong", "", "No data for this period"),
    node("p", "", "Try another date range or check that GA4 tracking is configured."));
  return empty;
}

function qualityMessage(reports) {
  const flags = new Set();
  for (const report of reports) {
    if (report.sampled) flags.add("Some data is sampled.");
    if (report.subjectToThresholding) flags.add("Some data is subject to privacy thresholds.");
    if (report.dataLossFromOtherRow) flags.add("Some data is grouped in an other row.");
    if (report.truncated) flags.add("Results are limited to the first 1,000 rows.");
    if (report.redactionsApplied) flags.add("Some values were redacted or shortened.");
  }
  return [...flags].join(" ");
}

function table(report, definitions) {
  if (!report.rows.length) return emptyMessage();
  const wrapper = node("div", "table-wrap");
  const tableElement = node("table", "report-table");
  const thead = document.createElement("thead");
  const headRow = document.createElement("tr");
  for (const [, label] of definitions) headRow.append(node("th", "", label));
  thead.append(headRow);
  const tbody = document.createElement("tbody");
  for (const row of report.rows) {
    const tr = document.createElement("tr");
    for (const [key] of definitions) tr.append(node("td", "", valueFor(row[key], key)));
    tbody.append(tr);
  }
  tableElement.append(thead, tbody);
  wrapper.append(tableElement);
  return wrapper;
}

const svgNamespace = "http://www.w3.org/2000/svg";
const channelNames = ["Organic Search", "Paid Search", "Direct", "Referral", "Organic Social", "Email"];
const deviceNames = ["desktop", "mobile", "tablet"];
const eventNames = ["generate_lead", "click_phone", "click_email", "click_whatsapp"];

function count(value) {
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : 0;
}

function sumBy(rows, groupKey, metric) {
  const totals = new Map();
  for (const row of rows) {
    const name = typeof row[groupKey] === "string" && row[groupKey] ? row[groupKey] : "(not set)";
    totals.set(name, (totals.get(name) || 0) + count(row[metric]));
  }
  return totals;
}

function changeBadge(current, previous) {
  if (typeof current !== "number" || typeof previous !== "number" || !Number.isFinite(current) || !Number.isFinite(previous)) {
    return node("span", "metric-change is-neutral", "No prior data");
  }
  if (previous === 0) {
    return node("span", "metric-change is-neutral", current === 0 ? "No change" : "No prior data");
  }
  const change = ((current - previous) / previous) * 100;
  const rounded = Math.round(change * 10) / 10;
  if (rounded === 0) return node("span", "metric-change is-neutral", "0% vs previous period");
  const direction = rounded > 0 ? "is-up" : "is-down";
  const text = `${rounded > 0 ? "▲" : "▼"} ${Math.abs(rounded).toFixed(1)}% vs previous period`;
  return node("span", `metric-change ${direction}`, text);
}

function barList(items, emptyLabel) {
  if (!items.length || items.every(([, value]) => value === 0)) {
    const empty = node("p", "mini-empty", emptyLabel || "No data for this period.");
    return empty;
  }
  const total = items.reduce((sum, [, value]) => sum + value, 0);
  const largest = Math.max(...items.map(([, value]) => value), 1);
  const list = node("div", "source-list");
  for (const [label, value] of items) {
    const row = node("div", "source-row");
    const top = node("div", "source-row-label");
    const share = total ? ` · ${Math.round((value / total) * 100)}%` : "";
    top.append(node("span", "", label), node("strong", "", `${numberFormat.format(value)}${share}`));
    const progress = document.createElement("progress");
    progress.max = largest;
    progress.value = value;
    progress.setAttribute("aria-label", `${label}: ${numberFormat.format(value)}`);
    row.append(top, progress);
    list.append(row);
  }
  return list;
}

function svg(tag, attributes) {
  const element = document.createElementNS(svgNamespace, tag);
  for (const [name, value] of Object.entries(attributes || {})) element.setAttribute(name, String(value));
  return element;
}

function trendChart(report) {
  const rows = report.rows
    .filter((row) => typeof row.date === "string" && /^\d{8}$/.test(row.date))
    .sort((a, b) => a.date.localeCompare(b.date));
  if (!rows.length) return emptyMessage();
  const width = 720;
  const height = 220;
  const pad = { left: 44, right: 12, top: 12, bottom: 28 };
  const innerWidth = width - pad.left - pad.right;
  const innerHeight = height - pad.top - pad.bottom;
  const series = [["sessions", "Sessions", "series-primary"], ["activeUsers", "Active users", "series-secondary"]];
  const peak = Math.max(...rows.flatMap((row) => series.map(([key]) => count(row[key]))), 1);
  const x = (index) => pad.left + (rows.length === 1 ? innerWidth / 2 : (index / (rows.length - 1)) * innerWidth);
  const y = (value) => pad.top + innerHeight - (count(value) / peak) * innerHeight;
  const first = valueFor(rows[0].date, "date");
  const last = valueFor(rows[rows.length - 1].date, "date");
  const wrapper = node("figure", "trend-chart");
  const chart = svg("svg", {
    viewBox: `0 0 ${width} ${height}`, role: "img", class: "trend-svg",
    "aria-label": `Daily sessions and active users from ${first} to ${last}. Peak ${numberFormat.format(peak)}.`,
  });
  for (const fraction of [0, 0.5, 1]) {
    const level = pad.top + innerHeight - fraction * innerHeight;
    chart.append(svg("line", { x1: pad.left, x2: width - pad.right, y1: level, y2: level, class: "chart-grid" }));
    const label = svg("text", { x: pad.left - 6, y: level + 4, "text-anchor": "end", class: "chart-label" });
    label.textContent = numberFormat.format(Math.round(peak * fraction));
    chart.append(label);
  }
  for (const [key, , className] of series) {
    const points = rows.map((row, index) => `${x(index).toFixed(1)},${y(row[key]).toFixed(1)}`).join(" ");
    chart.append(svg("polyline", { points, class: `chart-line ${className}`, fill: "none" }));
    if (rows.length === 1) chart.append(svg("circle", { cx: x(0), cy: y(rows[0][key]), r: 3, class: `chart-dot ${className}` }));
  }
  for (const [index, anchor] of [[0, "start"], [rows.length - 1, "end"]]) {
    const label = svg("text", { x: x(index), y: height - 8, "text-anchor": anchor, class: "chart-label" });
    label.textContent = valueFor(rows[index].date, "date");
    chart.append(label);
  }
  const legend = node("figcaption", "chart-legend");
  for (const [, label, className] of series) {
    const item = node("span", "legend-item");
    item.append(node("i", `legend-swatch ${className}`), document.createTextNode(label));
    legend.append(item);
  }
  wrapper.append(chart, legend);
  return wrapper;
}

function panel(title, subtitle, link, body, className) {
  const section = node("section", className ? `panel ${className}` : "panel");
  section.append(panelHeader(title, subtitle, link), body);
  return section;
}

function leadSummary(conversions, sessions) {
  const totals = new Map(conversions.rows.map((row) => [row.eventName, count(row.eventCount)]));
  const leads = totals.get("generate_lead") || 0;
  const wrapper = node("div", "lead-summary");
  const main = node("div", "lead-main");
  main.append(node("strong", "lead-value", numberFormat.format(leads)), node("span", "lead-caption", "Contact form submissions"));
  const rate = typeof sessions === "number" && sessions > 0
    ? `${((leads / sessions) * 100).toFixed(1)}% of sessions` : "Lead rate unavailable";
  main.append(node("span", "lead-rate", rate));
  wrapper.append(main);
  const list = node("ul", "lead-actions");
  for (const name of eventNames.slice(1)) {
    const item = node("li");
    item.append(node("span", "", valueFor(name, "eventName")), node("strong", "", numberFormat.format(totals.get(name) || 0)));
    list.append(item);
  }
  wrapper.append(list);
  return wrapper;
}

const metrics = [
  ["activeUsers", "Active users", "People who visited", "01"],
  ["sessions", "Sessions", "Visits to your website", "02"],
  ["screenPageViews", "Page views", "Pages viewed", "03"],
  ["engagedSessions", "Engaged sessions", "Meaningful visits", "04"],
  ["keyEvents", "Key events", "Actions marked as key", "05"],
];

function metricGrid(row, before) {
  const grid = node("div", "metric-grid");
  for (const [key, label, caption, index] of metrics) {
    const card = node("article", "metric-card");
    const top = node("div", "metric-top");
    top.append(node("span", "metric-label", label), node("span", "metric-index", index));
    card.append(top, node("strong", "metric-value", row ? valueFor(row[key], key) : "—"),
      row ? changeBadge(row[key], before ? before[key] : undefined) : node("span", "metric-change is-neutral", "No prior data"),
      node("p", "metric-caption", caption));
    grid.append(card);
  }
  return grid;
}

const exportSections = [
  ["traffic", "Daily traffic", "traffic"], ["sources", "Acquisition", "acquisition"],
  ["campaigns", "Campaigns", "campaigns"], ["pages", "Top pages", "pages"],
  ["geography", "Geography", "geography"], ["devices", "Devices", "devices"],
  ["conversions", "Conversions", "conversions"],
];
let lastReport;

function periodLabel(dates) {
  return `${dates.startDate} to ${dates.endDate}`;
}

function csvCell(value) {
  if (value === undefined || value === null) return "";
  let text = String(value);
  // Spreadsheet applications execute leading formula characters.
  if (typeof value !== "number" && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function csvValue(value, key) {
  return key === "date" ? valueFor(value, key) : value;
}

function buildCsv(report) {
  const lines = [];
  const add = (cells) => lines.push(cells.map(csvCell).join(","));
  add(["GULF NET analytics report"]);
  add(["Period", periodLabel(report.dates)]);
  add(["Previous period", periodLabel(report.previousDates)]);
  if (report.timeZone) add(["Reporting time zone", report.timeZone]);
  add(["Contains aggregated data only"]);
  lines.push("");
  add(["Summary"]);
  add(["Metric", "Current period", "Previous period", "Change %"]);
  for (const [key, label] of metrics) {
    const now = report.overview.rows[0]?.[key];
    const before = report.previous.rows[0]?.[key];
    const change = typeof now === "number" && typeof before === "number" && before > 0
      ? Math.round(((now - before) / before) * 1000) / 10 : "";
    add([label, now, before, change]);
  }
  for (const [name, title, key] of exportSections) {
    lines.push("");
    add([title]);
    add(columns[key].map(([, label]) => label));
    for (const row of report.sections[name].rows) add(columns[key].map(([field]) => csvValue(row[field], field)));
  }
  return `${lines.join("\r\n")}\r\n`;
}

function downloadCsv() {
  if (!lastReport) return;
  const blob = new Blob([`\ufeff${buildCsv(lastReport)}`], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `gulf-net-analytics-${lastReport.dates.startDate}-to-${lastReport.dates.endDate}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function printPdf() {
  if (!lastReport) return;
  const title = document.title;
  document.title = `GULF NET analytics ${lastReport.dates.startDate} to ${lastReport.dates.endDate}`;
  const restore = () => { document.title = title; };
  window.addEventListener("afterprint", restore, { once: true });
  window.print();
}

function renderReport(dates, overview, previous, ...parts) {
  const fragment = document.createDocumentFragment();
  const heading = node("div", "report-period");
  heading.append(node("strong", "", `Report for ${periodLabel(dates)}`),
    node("span", "", `Compared with ${periodLabel(previousRange(dates))}`));
  fragment.append(heading, metricGrid(overview.rows[0], previous.rows[0]));
  if (!overview.rows[0]) {
    fragment.append(node("p", "period-empty-note", "No standard report data is available for this period yet. GA4 processing may take 24–48 hours."));
  }
  const sections = {};
  exportSections.forEach(([name, title, key], index) => {
    sections[name] = parts[index];
    const holder = node("section", "panel report-section");
    holder.append(panelHeader(title, "Aggregated results for the selected period"), table(parts[index], columns[key]));
    fragment.append(holder);
  });
  lastReport = { dates, previousDates: previousRange(dates), timeZone: overview.timeZone, overview, previous, sections };
  return fragment;
}

function renderOverview(overview, previous, traffic, sources, landing, devices, conversions) {
  const fragment = document.createDocumentFragment();
  const row = overview.rows[0];
  const before = previous.rows[0];
  fragment.append(metricGrid(row, before));
  if (!row) {
    fragment.append(node("p", "period-empty-note", "No standard report data is available for this period yet. GA4 processing may take 24–48 hours."));
  }
  fragment.append(panel("Daily traffic", "Sessions and active users per day", "traffic", trendChart(traffic), "trend-panel"));
  const channels = [...sumBy(sources.rows, "sessionDefaultChannelGroup", "sessions")].sort((a, b) => b[1] - a[1]).slice(0, 6);
  const categories = [...sumBy(devices.rows, "deviceCategory", "sessions")]
    .map(([name, value]) => [name.charAt(0).toUpperCase() + name.slice(1), value]).sort((a, b) => b[1] - a[1]);
  const landingBody = table({ ...landing, rows: landing.rows.slice(0, 5) },
    [["landingPage", "Landing page"], ["sessions", "Sessions"], ["keyEvents", "Key events"]]);
  const gridPanels = node("div", "overview-panels");
  gridPanels.append(
    panel("Where visitors come from", "Sessions by acquisition channel", "acquisition", barList(channels)),
    panel("Top landing pages", "Where visits begin", "pages", landingBody),
    panel("Device distribution", "Sessions by device category", "devices", barList(categories)),
    panel("Lead conversions", "Contact and enquiry actions", "conversions", leadSummary(conversions, row?.sessions)),
  );
  fragment.append(gridPanels);
  const note = node("div", "report-note");
  const zone = overview.timeZone ? ` Reporting time zone: ${overview.timeZone}.` : "";
  note.append(node("span", "note-mark", "i"), node("span", "", `Standard reporting may take 24–48 hours to process.${zone}`));
  fragment.append(note);
  return fragment;
}

function detailExtras(report) {
  if (view === "traffic") return [panel("Daily trend", "Sessions and active users per day", "", trendChart(report), "trend-panel")];
  if (view === "acquisition") {
    const totals = sumBy(report.rows, "sessionDefaultChannelGroup", "sessions");
    const items = channelNames.map((name) => [name, totals.get(name) || 0]);
    return [panel("Channel breakdown", "Sessions by named acquisition channel", "", barList(items, "No channel data for this period."))];
  }
  if (view === "devices") {
    const totals = sumBy(report.rows.map((row) => ({ ...row, deviceCategory: String(row.deviceCategory || "").toLowerCase() })), "deviceCategory", "sessions");
    const items = deviceNames.map((name) => [name.charAt(0).toUpperCase() + name.slice(1), totals.get(name) || 0]);
    return [panel("Device categories", "Sessions by desktop, mobile and tablet", "", barList(items, "No device data for this period."))];
  }
  if (view === "geography") {
    const items = [...sumBy(report.rows, "country", "activeUsers")].sort((a, b) => b[1] - a[1]).slice(0, 8);
    return [panel("Top countries", "Active users by country", "", barList(items, "No location data for this period."))];
  }
  return [];
}

function renderDetail(report) {
  const fragment = document.createDocumentFragment();
  const summary = node("div", "detail-summary");
  const box = node("div", "detail-summary-copy");
  box.append(node("span", "summary-label", "REPORT OVERVIEW"),
    node("strong", "summary-value", numberFormat.format(report.rowCount)),
    node("span", "summary-caption", report.rowCount === 1 ? "result in this report" : "results in this report"));
  summary.append(box, node("span", "summary-decoration", "↗"));
  fragment.append(summary);
  fragment.append(...detailExtras(report));
  let tableReport = report;
  if (view === "conversions") {
    const byName = new Map(report.rows.map((row) => [row.eventName, row]));
    tableReport = { ...report, rows: eventNames.map((name) => byName.get(name) || { eventName: name, eventCount: 0, activeUsers: 0, keyEvents: 0 }) };
  }
  const detail = node("section", "panel detail-panel");
  detail.append(panelHeader("Report details", "Aggregated results for your selected period"));
  detail.append(table(tableReport, columns[view]));
  fragment.append(detail);
  return fragment;
}

async function fetchAnalytics(url, signal) {
  const response = await fetch(url, { signal, credentials: "same-origin", cache: "no-store" });
  if (response.status === 401) {
    window.location.assign("/admin/login");
    throw new Error("Your session has expired. Redirecting to sign in.");
  }
  if (response.status === 403) throw new Error("Your administrator access is no longer active.");
  if (response.status === 429) throw new Error("Too many requests or the GA4 quota was reached. Please try again later.");
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    const messages = {
      invalid_date: "Choose a valid date range of at most 366 days ending no later than today.",
      configuration: "Analytics reporting is not configured. Contact your administrator.",
      permission: "The reporting account does not have access to this GA4 property.",
      invalid_response: "Google Analytics returned an invalid report. Please try again later.",
    };
    throw new Error(messages[data?.error?.code] || "Analytics is temporarily unavailable. Please try again later.");
  }
  return response.json();
}

async function getReport(name, dates, signal) {
  const query = new URLSearchParams(dates);
  const data = await fetchAnalytics(`/api/admin/analytics/${name}?${query}`, signal);
  if (!data || !data.report || !Array.isArray(data.report.rows) ||
      data.report.rows.some((row) => !row || typeof row !== "object" || Array.isArray(row)) ||
      !Number.isInteger(data.report.rowCount) || data.report.rowCount < data.report.rows.length) {
    throw new Error("The analytics response could not be read. Please try again later.");
  }
  return data.report;
}

if (realtimeRoot) {
  let liveController;
  let liveSequence = 0;
  let timer;

  async function loadRealtime() {
    if (document.hidden) return;
    const current = ++liveSequence;
    clearTimeout(timer);
    liveController?.abort();
    const request = new AbortController();
    liveController = request;
    const timeout = setTimeout(() => request.abort(), 20000);
    realtimeRoot.textContent = "Loading live activity...";
    try {
      const data = await fetchAnalytics("/api/admin/analytics/realtime", request.signal);
      if (current !== liveSequence) return;
      if (!Number.isSafeInteger(data?.report?.activeUsers) || data.report.activeUsers < 0) {
        throw new Error("The live analytics response could not be read.");
      }
      realtimeRoot.replaceChildren(
        node("strong", "realtime-value", numberFormat.format(data.report.activeUsers)),
        node("span", "realtime-caption", "Updates every minute"),
      );
    } catch (error) {
      if (current !== liveSequence) return;
      const message = error.name === "AbortError" ? "Live analytics timed out."
        : error instanceof TypeError ? "Unable to connect to live analytics."
          : error instanceof Error ? error.message : "Live analytics is unavailable.";
      realtimeRoot.replaceChildren(node("span", "realtime-error", `${message} Retrying in one minute.`));
    } finally {
      clearTimeout(timeout);
      if (current === liveSequence && !document.hidden) timer = setTimeout(loadRealtime, 60000);
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      ++liveSequence;
      clearTimeout(timer);
      liveController?.abort();
    } else {
      loadRealtime();
    }
  });
  loadRealtime();
}

function isoDay(time) {
  return new Date(time).toISOString().slice(0, 10);
}

function previousRange(dates) {
  const start = Date.parse(`${dates.startDate}T00:00:00Z`);
  const end = Date.parse(`${dates.endDate}T00:00:00Z`);
  const length = Math.round((end - start) / 86400000) + 1;
  return { startDate: isoDay(start - length * 86400000), endDate: isoDay(start - 86400000) };
}

async function load(dates) {
  const current = ++sequence;
  controller?.abort();
  const requestController = new AbortController();
  controller = requestController;
  const timeout = setTimeout(() => requestController.abort(), 20000);
  status.textContent = "";
  status.className = "dashboard-status";
  const exportBar = document.getElementById("export-bar");
  if (exportBar) exportBar.hidden = true;
  lastReport = undefined;
  reportRoot.replaceChildren(node("div", "loading-panel", "Loading analytics..."));
  try {
    const signal = requestController.signal;
    const reports = view === "overview"
      ? await Promise.all([
        getReport("overview", dates, signal),
        getReport("overview", previousRange(dates), signal),
        getReport("traffic", dates, signal),
        getReport("sources", dates, signal),
        getReport("landing-pages", dates, signal),
        getReport("devices", dates, signal),
        getReport("conversions", dates, signal),
      ])
      : view === "reports"
        ? await Promise.all([
          getReport("overview", dates, signal),
          getReport("overview", previousRange(dates), signal),
          ...exportSections.map(([name]) => getReport(name, dates, signal)),
        ])
        : [await getReport(endpoints[view] || view, dates, signal)];
    if (current !== sequence) return;
    reportRoot.replaceChildren(view === "overview" ? renderOverview(...reports)
      : view === "reports" ? renderReport(dates, ...reports) : renderDetail(reports[0]));
    if (exportBar) exportBar.hidden = false;
    const note = qualityMessage(reports);
    if (note) {
      status.className = "dashboard-status is-notice";
      status.textContent = note;
    }
  } catch (error) {
    if (current !== sequence) return;
    requestController.abort();
    const message = error.name === "AbortError" ? "The request timed out. Please try again."
      : error instanceof TypeError ? "Unable to connect to analytics. Check your connection and try again."
        : error instanceof Error ? error.message : "Analytics is temporarily unavailable. Please try again later.";
    const panel = node("div", "error-panel");
    panel.append(node("strong", "", "Unable to load analytics"), node("p", "", message));
    const retry = node("button", "retry-button", "Try again");
    retry.type = "button";
    retry.addEventListener("click", () => load(dates));
    panel.append(retry);
    reportRoot.replaceChildren(panel);
  } finally {
    clearTimeout(timeout);
  }
}

if (form && reportRoot && status && (view === "overview" || view === "reports" || columns[view])) {
  const end = new Date();
  end.setUTCHours(0, 0, 0, 0);
  end.setUTCDate(end.getUTCDate() - 1);
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - 29);
  const startInput = document.getElementById("start-date");
  const endInput = document.getElementById("end-date");
  startInput.value = start.toISOString().slice(0, 10);
  endInput.value = end.toISOString().slice(0, 10);
  const today = new Date().toISOString().slice(0, 10);
  startInput.max = today;
  endInput.max = today;
  const presets = typeof form.querySelectorAll === "function" ? [...form.querySelectorAll("[data-days]")] : [];
  const markPreset = (selected) => {
    for (const button of presets) button.setAttribute("aria-pressed", button === selected ? "true" : "false");
  };
  for (const button of presets) {
    button.addEventListener("click", () => {
      const days = Number(button.dataset.days);
      const rangeEnd = new Date();
      rangeEnd.setUTCHours(0, 0, 0, 0);
      rangeEnd.setUTCDate(rangeEnd.getUTCDate() - 1);
      const rangeStart = new Date(rangeEnd);
      rangeStart.setUTCDate(rangeStart.getUTCDate() - (days - 1));
      startInput.value = isoDay(rangeStart);
      endInput.value = isoDay(rangeEnd);
      markPreset(button);
      load({ startDate: startInput.value, endDate: endInput.value });
    });
  }
  for (const input of [startInput, endInput]) input.addEventListener("input", () => markPreset(null));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    markPreset(null);
    const from = startInput.value;
    const to = endInput.value;
    const days = (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86400000 + 1;
    if (!from || !to || !Number.isFinite(days) || days < 1 || days > 366 || to > today) {
      status.className = "dashboard-status is-error";
      status.textContent = "Choose a valid date range of at most 366 days ending no later than today.";
      return;
    }
    load({ startDate: from, endDate: to });
  });
  const monthSelect = document.getElementById("month-select");
  if (monthSelect) {
    const formatter = new Intl.DateTimeFormat("en", { month: "long", year: "numeric", timeZone: "UTC" });
    const now = new Date();
    for (let offset = 1; offset <= 12; offset++) {
      const first = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - offset, 1));
      const last = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0));
      const option = document.createElement("option");
      option.value = `${isoDay(first)}|${isoDay(last)}`;
      option.textContent = formatter.format(first);
      monthSelect.append(option);
    }
    monthSelect.addEventListener("change", () => {
      const [from, to] = monthSelect.value.split("|");
      if (!from || !to) return;
      startInput.value = from;
      endInput.value = to;
      markPreset(null);
      load({ startDate: from, endDate: to });
    });
    const clearMonth = () => { monthSelect.value = ""; };
    for (const input of [startInput, endInput]) input.addEventListener("input", clearMonth);
    for (const button of presets) button.addEventListener("click", clearMonth);
  }
  document.getElementById("export-csv")?.addEventListener("click", downloadCsv);
  document.getElementById("export-pdf")?.addEventListener("click", printPdf);
  load({ startDate: startInput.value, endDate: endInput.value });
}
