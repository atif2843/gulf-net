import { BetaAnalyticsDataClient, type protos } from "@google-analytics/data";
import { GoogleAuth } from "google-auth-library";

type Request = protos.google.analytics.data.v1beta.IRunReportRequest;
type Response = protos.google.analytics.data.v1beta.IRunReportResponse;
type RealtimeRequest = protos.google.analytics.data.v1beta.IRunRealtimeReportRequest;
type RealtimeResponse = protos.google.analytics.data.v1beta.IRunRealtimeReportResponse;
type ReportName = keyof typeof reports;
export type AnalyticsDateRange = { startDate: string; endDate: string };
export type AnalyticsReport = {
  rows: Record<string, string | number>[];
  rowCount: number;
  truncated: boolean;
  subjectToThresholding: boolean;
  sampled: boolean;
  dataLossFromOtherRow: boolean;
  timeZone: string | null;
};

const reports = {
  overview: { dimensions: [], metrics: ["activeUsers", "sessions", "screenPageViews", "engagedSessions", "keyEvents"] },
  traffic: { dimensions: ["date"], metrics: ["sessions", "activeUsers", "screenPageViews", "engagedSessions"] },
  acquisition: { dimensions: ["sessionDefaultChannelGroup"], metrics: ["sessions", "activeUsers", "keyEvents"] },
  campaigns: { dimensions: ["sessionSource", "sessionMedium", "sessionCampaignName"], metrics: ["sessions", "activeUsers", "keyEvents"] },
  topPages: { dimensions: ["pageTitle", "pagePath"], metrics: ["screenPageViews", "activeUsers", "userEngagementDuration"] },
  landingPages: { dimensions: ["landingPage"], metrics: ["sessions", "activeUsers", "keyEvents"] },
  geography: { dimensions: ["country", "city"], metrics: ["activeUsers", "sessions"] },
  devices: { dimensions: ["deviceCategory", "browser", "operatingSystem"], metrics: ["activeUsers", "sessions"] },
  conversions: { dimensions: ["eventName"], metrics: ["eventCount", "activeUsers", "keyEvents"] },
} as const;

const conversionEvents = ["generate_lead", "click_phone", "click_email", "click_whatsapp"];
const cacheDuration = 5 * 60 * 1000;
const quotaCooldown = 60 * 1000;
const maxEntries = 100;
const maxRows = 1000;

export class AnalyticsReportError extends Error {
  readonly code: "configuration" | "invalid_date" | "quota" | "permission" | "unavailable" | "invalid_response";

  constructor(code: AnalyticsReportError["code"]) {
    super({
      configuration: "Analytics reporting is not configured.",
      invalid_date: "Choose a valid date range of at most 366 days ending no later than today.",
      quota: "Analytics reporting quota is temporarily exhausted. Try again later.",
      permission: "Analytics reporting does not have access to this property.",
      unavailable: "Analytics reporting is temporarily unavailable.",
      invalid_response: "Analytics returned an invalid report.",
    }[code]);
    this.name = "AnalyticsReportError";
    this.code = code;
  }
}

function parseDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000-")) throw new AnalyticsReportError("invalid_date");
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw new AnalyticsReportError("invalid_date");
  }
  return date.getTime();
}

export function validateAnalyticsDateRange(range: AnalyticsDateRange, now = new Date()): AnalyticsDateRange {
  const start = parseDate(range.startDate);
  const end = parseDate(range.endDate);
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  if (start > end || end > today || (end - start) / 86400000 + 1 > 366) {
    throw new AnalyticsReportError("invalid_date");
  }
  return { startDate: range.startDate, endDate: range.endDate };
}

type RunReport = (request: Request) => Promise<Response>;
type RunRealtimeReport = (request: RealtimeRequest) => Promise<RealtimeResponse>;

function reportFailure(error: unknown): AnalyticsReportError {
  const code = error && typeof error === "object" && "code" in error ? error.code : undefined;
  if (code === 8 || code === 429 || code === "RESOURCE_EXHAUSTED") return new AnalyticsReportError("quota");
  if (code === 7 || code === 16 || code === 401 || code === 403 || code === "PERMISSION_DENIED" || code === "UNAUTHENTICATED") return new AnalyticsReportError("permission");
  console.error("Analytics report request failed.", typeof code === "number" || typeof code === "string" ? code : "unknown");
  return new AnalyticsReportError("unavailable");
}

export function createAnalyticsReports(propertyId: string, runReport: RunReport) {
  if (!/^\d+$/.test(propertyId)) throw new AnalyticsReportError("configuration");
  const cache = new Map<string, { expires: number; value: AnalyticsReport }>();
  const pending = new Map<string, Promise<AnalyticsReport>>();
  let blockedUntil = 0;

  async function getReport(name: ReportName, range: AnalyticsDateRange): Promise<AnalyticsReport> {
    const dates = validateAnalyticsDateRange(range);
    const definition = reports[name];
    const key = `${name}:${dates.startDate}:${dates.endDate}`;
    const now = Date.now();
    const cached = cache.get(key);
    if (cached && cached.expires > now) return structuredClone(cached.value);
    if (cached) cache.delete(key);
    const existing = pending.get(key);
    if (existing) return structuredClone(await existing);
    if (now < blockedUntil) throw new AnalyticsReportError("quota");

    const request: Request = {
      property: `properties/${propertyId}`,
      dateRanges: [dates],
      dimensions: definition.dimensions.map((name) => ({ name })),
      metrics: definition.metrics.map((name) => ({ name })),
      limit: maxRows,
      returnPropertyQuota: true,
      ...(name === "conversions" ? {
        dimensionFilter: { filter: { fieldName: "eventName", inListFilter: { values: conversionEvents } } },
      } : {}),
      ...(name === "traffic"
        ? { orderBys: [{ dimension: { dimensionName: "date" } }] }
        : name === "overview" ? {} : { orderBys: [{ metric: { metricName: definition.metrics[0] }, desc: true }] }),
    };
    const promise = (async () => {
      let response: Response;
      try {
        response = await runReport(request);
      } catch (error) {
        const failure = reportFailure(error);
        if (failure.code === "quota") blockedUntil = Date.now() + quotaCooldown;
        throw failure;
      }
      const rows = (response.rows ?? []).map((row) => {
        if ((row.dimensionValues?.length ?? 0) !== definition.dimensions.length || (row.metricValues?.length ?? 0) !== definition.metrics.length) {
          throw new AnalyticsReportError("invalid_response");
        }
        const result: Record<string, string | number> = {};
        definition.dimensions.forEach((dimension, index) => {
          const value = row.dimensionValues?.[index]?.value;
          if (typeof value !== "string") throw new AnalyticsReportError("invalid_response");
          result[dimension] = value;
        });
        definition.metrics.forEach((metric, index) => {
          const value = row.metricValues?.[index]?.value;
          if (typeof value !== "string" || value.trim() === "" || !Number.isFinite(Number(value))) {
            throw new AnalyticsReportError("invalid_response");
          }
          if (Number.isInteger(Number(value)) && !Number.isSafeInteger(Number(value))) {
            throw new AnalyticsReportError("invalid_response");
          }
          result[metric] = Number(value);
        });
        return result;
      });
      if (typeof response.rowCount !== "number" || response.rowCount < rows.length) throw new AnalyticsReportError("invalid_response");
      const value: AnalyticsReport = {
        rows,
        rowCount: response.rowCount,
        truncated: response.rowCount > rows.length,
        subjectToThresholding: response.metadata?.subjectToThresholding === true,
        sampled: (response.metadata?.samplingMetadatas?.length ?? 0) > 0,
        dataLossFromOtherRow: response.metadata?.dataLossFromOtherRow === true,
        timeZone: response.metadata?.timeZone ?? null,
      };
      const quota = response.propertyQuota;
      if ([quota?.tokensPerDay, quota?.tokensPerHour, quota?.tokensPerProjectPerHour].some((item) => item?.remaining === 0)) {
        blockedUntil = Date.now() + quotaCooldown;
      }
      if (cache.size >= maxEntries) {
        const first = cache.keys().next().value;
        if (first) cache.delete(first);
      }
      cache.set(key, { value, expires: Date.now() + cacheDuration });
      return value;
    })();
    pending.set(key, promise);
    try {
      return structuredClone(await promise);
    } finally {
      pending.delete(key);
    }
  }

  return {
    overview: (range: AnalyticsDateRange) => getReport("overview", range),
    traffic: (range: AnalyticsDateRange) => getReport("traffic", range),
    acquisition: (range: AnalyticsDateRange) => getReport("acquisition", range),
    campaigns: (range: AnalyticsDateRange) => getReport("campaigns", range),
    topPages: (range: AnalyticsDateRange) => getReport("topPages", range),
    landingPages: (range: AnalyticsDateRange) => getReport("landingPages", range),
    geography: (range: AnalyticsDateRange) => getReport("geography", range),
    devices: (range: AnalyticsDateRange) => getReport("devices", range),
    conversions: (range: AnalyticsDateRange) => getReport("conversions", range),
  };
}

export function createRealtimeAnalytics(propertyId: string, runReport: RunRealtimeReport) {
  if (!/^\d+$/.test(propertyId)) throw new AnalyticsReportError("configuration");
  let cached: { expires: number; activeUsers: number } | undefined;
  let pending: Promise<{ activeUsers: number }> | undefined;
  let blockedUntil = 0;

  return async function realtime(): Promise<{ activeUsers: number }> {
    if (cached && cached.expires > Date.now()) return { activeUsers: cached.activeUsers };
    if (pending) return { ...await pending };
    if (Date.now() < blockedUntil) throw new AnalyticsReportError("quota");
    pending = (async () => {
      let response: RealtimeResponse;
      try {
        response = await runReport({
          property: `properties/${propertyId}`,
          metrics: [{ name: "activeUsers" }],
          minuteRanges: [{ startMinutesAgo: 29, endMinutesAgo: 0 }],
        });
      } catch (error) {
        const failure = reportFailure(error);
        if (failure.code === "quota") blockedUntil = Date.now() + quotaCooldown;
        throw failure;
      }
      const rows = response.rows ?? [];
      if (response.rowCount !== rows.length || rows.length > 1) throw new AnalyticsReportError("invalid_response");
      let activeUsers = 0;
      if (rows.length === 1) {
        const value = rows[0].metricValues?.[0]?.value;
        if (rows[0].metricValues?.length !== 1 || typeof value !== "string" || !/^\d+$/.test(value) || !Number.isSafeInteger(Number(value))) {
          throw new AnalyticsReportError("invalid_response");
        }
        activeUsers = Number(value);
      }
      cached = { activeUsers, expires: Date.now() + 30_000 };
      return { activeUsers };
    })();
    try {
      return { ...await pending };
    } finally {
      pending = undefined;
    }
  };
}

let reportsClient: (ReturnType<typeof createAnalyticsReports> & { realtime: ReturnType<typeof createRealtimeAnalytics> }) | undefined;

export function analyticsReports() {
  if (reportsClient) return reportsClient;
  const { GA4_PROPERTY_ID, GA4_CLIENT_EMAIL, GA4_PRIVATE_KEY } = process.env;
  if (!GA4_PROPERTY_ID || !/^\d+$/.test(GA4_PROPERTY_ID) || !GA4_CLIENT_EMAIL || !GA4_PRIVATE_KEY) {
    throw new AnalyticsReportError("configuration");
  }
  const client = new BetaAnalyticsDataClient({
    auth: new GoogleAuth({
      credentials: { client_email: GA4_CLIENT_EMAIL, private_key: GA4_PRIVATE_KEY.replace(/\\n/g, "\n") },
      scopes: ["https://www.googleapis.com/auth/analytics.readonly"],
    }),
  });
  reportsClient = {
    ...createAnalyticsReports(GA4_PROPERTY_ID, async (request) => (await client.runReport(request))[0]),
    realtime: createRealtimeAnalytics(GA4_PROPERTY_ID, async (request) => (await client.runRealtimeReport(request))[0]),
  };
  return reportsClient;
}
