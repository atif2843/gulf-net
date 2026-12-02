import assert from "node:assert/strict";
import { test } from "node:test";
import { analyticsReports, AnalyticsReportError, createAnalyticsReports, createRealtimeAnalytics, validateAnalyticsDateRange } from "../src/server/analyticsReports.ts";

const range = { startDate: "2025-01-01", endDate: "2025-01-31" };

test("validates real calendar dates and inclusive range boundaries", () => {
  const now = new Date("2025-12-31T12:00:00Z");
  assert.deepEqual(validateAnalyticsDateRange(range, now), range);
  assert.doesNotThrow(() => validateAnalyticsDateRange({ startDate: "2025-01-01", endDate: "2025-12-31" }, now));
  for (const invalid of [
    { startDate: "2025-02-29", endDate: "2025-03-01" },
    { startDate: "2025-02-01", endDate: "2025-01-01" },
    { startDate: "2024-01-01", endDate: "2025-01-02" },
    { startDate: "2025-01-01", endDate: "2026-01-01" },
  ]) {
    assert.throws(() => validateAnalyticsDateRange(invalid, now), (error) => error.code === "invalid_date");
  }
});

test("builds each report, filters conversions and caches independent copies", async () => {
  const calls = [];
  const client = createAnalyticsReports("123", async (request) => {
    calls.push(request);
    await new Promise((resolve) => setTimeout(resolve, 5));
    return {
      rows: [{
        dimensionValues: request.dimensions.map((dimension) => ({ value: dimension.name === "eventName" ? "generate_lead" : "test" })),
        metricValues: request.metrics.map(() => ({ value: "12" })),
      }],
      rowCount: 2,
      metadata: { subjectToThresholding: true, samplingMetadatas: [{}], dataLossFromOtherRow: true, timeZone: "Asia/Riyadh" },
    };
  });
  const [first, second] = await Promise.all([client.overview(range), client.overview(range)]);
  assert.equal(calls.length, 1);
  assert.equal(first.rows[0].activeUsers, 12);
  assert.equal(first.rowCount, 2);
  assert.equal(first.truncated, true);
  assert.equal(first.sampled, true);
  assert.equal(first.subjectToThresholding, true);
  assert.equal(first.dataLossFromOtherRow, true);
  assert.equal(first.timeZone, "Asia/Riyadh");
  first.rows[0].activeUsers = 99;
  assert.equal(second.rows[0].activeUsers, 12);
  assert.equal((await client.overview(range)).rows[0].activeUsers, 12);
  for (const name of ["traffic", "acquisition", "campaigns", "topPages", "geography", "devices", "conversions"]) {
    await client[name](range);
  }
  assert.equal(calls.length, 8);
  assert.equal(calls[0].property, "properties/123");
  assert.equal(calls[0].returnPropertyQuota, true);
  assert.equal(calls[1].orderBys[0].dimension.dimensionName, "date");
  assert.equal(calls[4].orderBys[0].metric.metricName, "screenPageViews");
  assert.deepEqual(calls.at(-1).dimensionFilter.filter.inListFilter.values,
    ["generate_lead", "click_phone", "click_email", "click_whatsapp"]);
});

test("surfaces quota, permission and malformed responses without caching failures", async () => {
  assert.throws(() => createAnalyticsReports("G-123", async () => ({})), (e) => e.code === "configuration");
  const quota = createAnalyticsReports("123", async () => { throw Object.assign(new Error("secret"), { code: 8 }); });
  await assert.rejects(() => quota.overview(range), (e) => e instanceof AnalyticsReportError && e.code === "quota" && !e.message.includes("secret"));
  await assert.rejects(() => quota.traffic(range), (e) => e.code === "quota");
  const denied = createAnalyticsReports("123", async () => { throw Object.assign(new Error("secret"), { code: 7 }); });
  await assert.rejects(() => denied.overview(range), (e) => e.code === "permission");
  let calls = 0;
  const bad = createAnalyticsReports("123", async () => {
    calls++;
    return calls === 1 ? { rows: [{ metricValues: [{ value: "NaN" }] }], rowCount: 1 } : { rows: [], rowCount: 0 };
  });
  await assert.rejects(() => bad.overview(range), (e) => e.code === "invalid_response");
  assert.deepEqual((await bad.overview(range)).rows, []);
  assert.equal(calls, 2);
});

test("requires configuration before constructing a reporting client", () => {
  const before = process.env.GA4_PROPERTY_ID;
  delete process.env.GA4_PROPERTY_ID;
  try {
    assert.throws(() => analyticsReports(), (e) => e.code === "configuration");
  } finally {
    if (before !== undefined) process.env.GA4_PROPERTY_ID = before;
  }
});

test("realtime reports request the last 30 minutes and share cached calls", async () => {
  const calls = [];
  const getRealtime = createRealtimeAnalytics("123", async (request) => {
    calls.push(request);
    await new Promise((resolve) => setTimeout(resolve, 5));
    return { rowCount: 1, rows: [{ metricValues: [{ value: "2" }] }] };
  });
  const [first, second] = await Promise.all([getRealtime(), getRealtime()]);
  assert.deepEqual(first, { activeUsers: 2 });
  assert.deepEqual(second, first);
  assert.deepEqual(await getRealtime(), first);
  assert.equal(calls.length, 1);
  assert.deepEqual(calls[0].minuteRanges, [{ startMinutesAgo: 29, endMinutesAgo: 0 }]);
  assert.equal(calls[0].metrics[0].name, "activeUsers");
});

test("realtime handles zero, malformed data and quota errors", async () => {
  assert.deepEqual(await createRealtimeAnalytics("123", async () => ({ rowCount: 0 }))(), { activeUsers: 0 });
  let calls = 0;
  const invalid = createRealtimeAnalytics("123", async () => {
    calls++;
    return calls === 1 ? { rowCount: 1, rows: [{ metricValues: [{ value: "-1" }] }] } : { rowCount: 0 };
  });
  await assert.rejects(invalid, (e) => e.code === "invalid_response");
  assert.deepEqual(await invalid(), { activeUsers: 0 });
  const quota = createRealtimeAnalytics("123", async () => { throw Object.assign(new Error("secret"), { code: 8 }); });
  await assert.rejects(quota, (e) => e.code === "quota");
  await assert.rejects(quota, (e) => e.code === "quota");
});
