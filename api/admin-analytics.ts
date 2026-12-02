import type { IncomingMessage, ServerResponse } from "node:http";
import { getAdminAccess, consumeAdminApiQuota } from "../src/server/adminAuth.ts";
import { analyticsReports, AnalyticsReportError, validateAnalyticsDateRange, type AnalyticsReport } from "../src/server/analyticsReports.ts";

type AnalyticsRequest = IncomingMessage & { query?: Record<string, string | string[] | undefined> };
type Dependencies = {
  getAccess: typeof getAdminAccess;
  consumeQuota: typeof consumeAdminApiQuota;
  reports: typeof analyticsReports;
};

const reportNames = {
  overview: "overview",
  traffic: "traffic",
  sources: "acquisition",
  campaigns: "campaigns",
  pages: "topPages",
  "landing-pages": "landingPages",
  geography: "geography",
  devices: "devices",
  conversions: "conversions",
} as const;

function isReportName(value: string): value is keyof typeof reportNames {
  return Object.prototype.hasOwnProperty.call(reportNames, value);
}

function sanitizeReport(report: AnalyticsReport) {
  let redactionsApplied = false;
  const rows = report.rows.map((row) => Object.fromEntries(Object.entries(row).map(([name, value]) => {
    if (typeof value !== "string") return [name, value];
    let clean = value.replace(/[\x00-\x1f\x7f]/g, " ");
    if (name === "pagePath" || name === "landingPage") {
      try {
        clean = decodeURIComponent(clean.split(/[?#]/, 1)[0]).split(/[?#]/, 1)[0];
      } catch {
        throw new AnalyticsReportError("invalid_response");
      }
    }
    if (name !== "date" && name !== "eventName") {
      clean = clean.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[redacted]");
      clean = clean.replace(/\+?\d[\d ().-]{7,}\d/g, "[redacted]");
    }
    if (clean.length > 512) clean = `${clean.slice(0, 512)}...`;
    if (clean !== value) redactionsApplied = true;
    return [name, clean];
  })));
  return { ...report, rows, redactionsApplied };
}

function send(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(body).replace(/[<>&\u2028\u2029]/g, (char) =>
    `\\u${char.charCodeAt(0).toString(16).padStart(4, "0")}`));
}

export function createAnalyticsHandler(dependencies: Dependencies) {
  return async function handler(req: AnalyticsRequest, res: ServerResponse) {
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Robots-Tag", "noindex, nofollow");
    if (req.method !== "GET") {
      res.setHeader("Allow", "GET");
      send(res, 405, { error: { code: "method_not_allowed", message: "Only GET is supported." } });
      return;
    }
    try {
      const request = new Request("https://admin.invalid/", {
        headers: req.headers.cookie ? { cookie: req.headers.cookie } : {},
      });
      const access = await dependencies.getAccess(request);
      if (access.status !== "authorized") {
        const status = access.status === "unauthenticated" ? 401 : 403;
        send(res, status, { error: { code: access.status, message: status === 401 ? "Sign in to access analytics." : "Administrator access is required." } });
        return;
      }

      const url = new URL(req.url ?? "/", "https://admin.invalid");
      const queryReport = req.query?.report;
      const pathReport = url.pathname.startsWith("/api/admin/analytics/")
        ? url.pathname.slice("/api/admin/analytics/".length)
        : url.searchParams.get("report");
      const name = queryReport ?? pathReport;
      const params = url.searchParams;
      if (name === "realtime") {
        if ([...params.keys()].some((key) => key !== "report") ||
            params.getAll("report").length > 1 ||
            (params.has("report") && params.get("report") !== "realtime")) {
          send(res, 400, { error: { code: "invalid_parameters", message: "Realtime reporting does not accept date parameters." } });
          return;
        }
        if (!(await dependencies.consumeQuota(access.email))) {
          res.setHeader("Retry-After", "60");
          send(res, 429, { error: { code: "rate_limited", message: "Too many analytics requests. Try again in one minute." } });
          return;
        }
        send(res, 200, { report: await dependencies.reports().realtime() });
        return;
      }
      if (typeof name !== "string" || !isReportName(name)) {
        send(res, 404, { error: { code: "not_found", message: "Analytics report not found." } });
        return;
      }
      if ([...params.keys()].some((key) => !["startDate", "endDate", "report"].includes(key)) ||
          params.getAll("startDate").length !== 1 || params.getAll("endDate").length !== 1 ||
          params.getAll("report").length > 1) {
        send(res, 400, { error: { code: "invalid_parameters", message: "Provide one startDate and one endDate in YYYY-MM-DD format." } });
        return;
      }
      const startDate = params.get("startDate");
      const endDate = params.get("endDate");
      if (startDate === null || endDate === null) {
        send(res, 400, { error: { code: "invalid_parameters", message: "Provide one startDate and one endDate in YYYY-MM-DD format." } });
        return;
      }
      const dateRange = validateAnalyticsDateRange({ startDate, endDate });
      if (!(await dependencies.consumeQuota(access.email))) {
        res.setHeader("Retry-After", "60");
        send(res, 429, { error: { code: "rate_limited", message: "Too many analytics requests. Try again in one minute." } });
        return;
      }
      const report = await dependencies.reports()[reportNames[name]](dateRange);
      send(res, 200, { dateRange, report: sanitizeReport(report) });
    } catch (error) {
      if (error instanceof AnalyticsReportError) {
        const status = error.code === "invalid_date" ? 400 : error.code === "quota" ? 429 : error.code === "invalid_response" ? 502 : 503;
        if (error.code === "quota") res.setHeader("Retry-After", "60");
        send(res, status, { error: { code: error.code, message: error.message } });
        return;
      }
      console.error("Analytics endpoint failed.");
      send(res, 503, { error: { code: "unavailable", message: "Analytics is temporarily unavailable." } });
    }
  };
}

export default createAnalyticsHandler({
  getAccess: getAdminAccess,
  consumeQuota: consumeAdminApiQuota,
  reports: analyticsReports,
});
