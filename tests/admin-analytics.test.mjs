import assert from "node:assert/strict";
import { test } from "node:test";
import { createAnalyticsHandler } from "../api/admin-analytics.ts";
import { AnalyticsReportError } from "../src/server/analyticsReports.ts";

const range = "startDate=2025-01-01&endDate=2025-01-31";
const report = {
  rows: [{ pagePath: "/contact/person%40example.test?token=secret", pageTitle: "<Contact person@example.test>", screenPageViews: 5 }],
  rowCount: 1,
  truncated: false,
  subjectToThresholding: false,
  sampled: false,
  dataLossFromOtherRow: false,
  timeZone: "Asia/Riyadh",
};

function fixture(overrides = {}) {
  let quotaCalls = 0;
  let reportCalls = 0;
  const dependencies = {
    getAccess: async () => ({ status: "authorized", email: "admin@example.test" }),
    consumeQuota: async () => { quotaCalls++; return true; },
    reports: () => Object.fromEntries(
      ["overview", "traffic", "acquisition", "campaigns", "topPages", "landingPages", "geography", "devices", "conversions"].map((name) =>
        [name, async () => { reportCalls++; return report; }]),
    ),
    ...overrides,
  };
  const handler = createAnalyticsHandler(dependencies);
  return {
    async request(url = `/api/admin/analytics/pages?${range}`, method = "GET") {
      const res = {
        statusCode: 200,
        headers: {},
        setHeader(name, value) { this.headers[name] = value; },
        end(value) { this.raw = value; this.body = JSON.parse(value); },
      };
      await handler({ method, url, headers: { cookie: "session=test" } }, res);
      return res;
    },
    counts: () => ({ quotaCalls, reportCalls }),
  };
}

test("requires a valid and active admin before querying or rate limiting", async () => {
  for (const [status, code] of [["unauthenticated", 401], ["forbidden", 403]]) {
    const f = fixture({ getAccess: async () => ({ status }) });
    const res = await f.request();
    assert.equal(res.statusCode, code);
    assert.equal(res.body.error.code, status);
    assert.deepEqual(f.counts(), { quotaCalls: 0, reportCalls: 0 });
    assert.equal(res.headers["Cache-Control"], "private, no-store");
  }
  const f = fixture({ getAccess: async () => { throw new Error("sensitive database failure"); } });
  const res = await f.request();
  assert.equal(res.statusCode, 503);
  assert.doesNotMatch(res.raw, /sensitive/);
});

test("validates method, report name and exact date parameters before consuming quota", async () => {
  const f = fixture();
  assert.equal((await f.request(undefined, "POST")).statusCode, 405);
  assert.equal((await f.request(`/api/admin/analytics/unknown?${range}`)).statusCode, 404);
  for (const query of [
    "startDate=2025-02-29&endDate=2025-03-01",
    "startDate=2025-01-01",
    `${range}&startDate=2025-01-02`,
    `${range}&unexpected=1`,
    "startDate=2024-01-01&endDate=2025-01-02",
  ]) {
    assert.equal((await f.request(`/api/admin/analytics/pages?${query}`)).statusCode, 400);
  }
  assert.deepEqual(f.counts(), { quotaCalls: 0, reportCalls: 0 });
});

test("returns sanitized aggregated rows from each allowed endpoint", async () => {
  const f = fixture();
  for (const name of ["overview", "traffic", "sources", "campaigns", "pages", "landing-pages", "geography", "devices", "conversions"]) {
    const res = await f.request(`/api/admin/analytics/${name}?${range}`);
    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body.dateRange, { startDate: "2025-01-01", endDate: "2025-01-31" });
    assert.equal(res.body.report.rows[0].pagePath, "/contact/[redacted]");
    assert.equal(res.body.report.rows[0].pageTitle, "<Contact [redacted]>");
    assert.equal(res.body.report.rows[0].screenPageViews, 5);
    assert.equal(res.body.report.redactionsApplied, true);
    assert.doesNotMatch(res.raw, /person|secret|<Contact/);
    assert.equal(res.headers["X-Content-Type-Options"], "nosniff");
  }
  assert.deepEqual(f.counts(), { quotaCalls: 9, reportCalls: 9 });
});

test("fails closed on rate limits, quota exhaustion and malformed upstream reports", async () => {
  const blocked = fixture({ consumeQuota: async () => false });
  let res = await blocked.request();
  assert.equal(res.statusCode, 429);
  assert.equal(res.headers["Retry-After"], "60");
  assert.equal(blocked.counts().reportCalls, 0);
  const exhausted = fixture({ reports: () => ({ topPages: async () => { throw new AnalyticsReportError("quota"); } }) });
  res = await exhausted.request();
  assert.equal(res.statusCode, 429);
  assert.equal(res.body.error.code, "quota");
  const malformed = fixture({ reports: () => ({ topPages: async () => ({ ...report, rows: [{ pagePath: "/bad%ZZ" }] }) }) });
  res = await malformed.request();
  assert.equal(res.statusCode, 502);
  assert.equal(res.body.error.code, "invalid_response");
});

test("realtime requires an authorized administrator, quota and no date parameters", async () => {
  const anonymous = fixture({ getAccess: async () => ({ status: "unauthenticated" }) });
  assert.equal((await anonymous.request("/api/admin/analytics/realtime")).statusCode, 401);
  assert.deepEqual(anonymous.counts(), { quotaCalls: 0, reportCalls: 0 });
  const f = fixture({ reports: () => ({ realtime: async () => ({ activeUsers: 2 }) }) });
  assert.equal((await f.request(`/api/admin/analytics/realtime?${range}`)).statusCode, 400);
  assert.equal(f.counts().quotaCalls, 0);
  const res = await f.request("/api/admin/analytics/realtime");
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { report: { activeUsers: 2 } });
  assert.equal(f.counts().quotaCalls, 1);
  const limited = fixture({ consumeQuota: async () => false });
  assert.equal((await limited.request("/api/admin/analytics/realtime")).statusCode, 429);
});
