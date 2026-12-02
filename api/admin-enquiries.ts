import type { IncomingMessage, ServerResponse } from "node:http";
import { adminDatabase, authOrigin, consumeAdminApiQuota, getAdminAccess } from "../src/server/adminAuth.ts";
import {
  EnquiryError, getEnquiry, listEnquiries, replyLimit, replyToEnquiry, resendMailer,
  type EnquiryDetail, type EnquirySummary, type ReplyMailer,
} from "../src/server/enquiries.ts";

type EnquiryRequest = IncomingMessage & { body?: unknown; query?: Record<string, string | string[] | undefined> };
type Store = {
  list: () => Promise<EnquirySummary[]>;
  get: (id: string) => Promise<EnquiryDetail>;
  reply: (enquiry: EnquiryDetail, adminEmail: string, body: string) => Promise<{ recorded: boolean }>;
};
type Dependencies = {
  getAccess: typeof getAdminAccess;
  consumeQuota: typeof consumeAdminApiQuota;
  store: () => Store;
  origin: () => string;
};

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function send(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(body).replace(/[<>&\u2028\u2029]/g, (char) =>
    `\\u${char.charCodeAt(0).toString(16).padStart(4, "0")}`));
}

function fail(res: ServerResponse, status: number, code: string, message: string) {
  send(res, status, { error: { code, message } });
}

async function readJson(req: EnquiryRequest): Promise<unknown> {
  if (req.body !== undefined) return typeof req.body === "string" ? JSON.parse(req.body) : req.body;
  const chunks: Buffer[] = [];
  let length = 0;
  for await (const chunk of req) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    length += buffer.length;
    if (length > 32768) throw new RangeError("too_large");
    chunks.push(buffer);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

export function createEnquiriesHandler(dependencies: Dependencies) {
  return async function handler(req: EnquiryRequest, res: ServerResponse) {
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Robots-Tag", "noindex, nofollow");
    if (req.method !== "GET" && req.method !== "POST") {
      res.setHeader("Allow", "GET, POST");
      fail(res, 405, "method_not_allowed", "Only GET and POST are supported.");
      return;
    }
    try {
      const access = await dependencies.getAccess(new Request("https://admin.invalid/", {
        headers: req.headers.cookie ? { cookie: req.headers.cookie } : {},
      }));
      if (access.status !== "authorized") {
        const status = access.status === "unauthenticated" ? 401 : 403;
        fail(res, status, access.status, status === 401 ? "Sign in to access enquiries." : "Administrator access is required.");
        return;
      }
      const url = new URL(req.url ?? "/", "https://admin.invalid");
      const store = dependencies.store();

      if (req.method === "GET") {
        const id = url.searchParams.get("id");
        if ([...url.searchParams.keys()].some((key) => key !== "id") || url.searchParams.getAll("id").length > 1) {
          fail(res, 400, "invalid_parameters", "Unsupported parameters.");
          return;
        }
        if (id !== null && !uuid.test(id)) {
          fail(res, 400, "invalid_parameters", "Enquiry not found.");
          return;
        }
        if (!(await dependencies.consumeQuota(access.email))) {
          res.setHeader("Retry-After", "60");
          fail(res, 429, "rate_limited", "Too many requests. Try again in one minute.");
          return;
        }
        send(res, 200, id === null ? { enquiries: await store.list() } : { enquiry: await store.get(id) });
        return;
      }

      if (req.headers.origin !== dependencies.origin()) {
        fail(res, 403, "invalid_origin", "Request origin is not allowed.");
        return;
      }
      if (!req.headers["content-type"]?.toLowerCase().startsWith("application/json")) {
        fail(res, 415, "unsupported_media_type", "Content type must be application/json.");
        return;
      }
      let body: unknown;
      try {
        body = await readJson(req);
      } catch {
        fail(res, 400, "invalid_body", "The request could not be read.");
        return;
      }
      const data = body as Record<string, unknown> | null;
      const message = typeof data?.message === "string" ? data.message.replace(/\r\n/g, "\n").replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, "").trim() : "";
      if (!data || typeof data.id !== "string" || !uuid.test(data.id) || !message || message.length > replyLimit) {
        fail(res, 400, "invalid_reply", `Write a reply of up to ${replyLimit} characters.`);
        return;
      }
      if (!(await dependencies.consumeQuota(access.email))) {
        res.setHeader("Retry-After", "60");
        fail(res, 429, "rate_limited", "Too many requests. Try again in one minute.");
        return;
      }
      const result = await store.reply(await store.get(data.id), access.email, message);
      send(res, 200, { sent: true, recorded: result.recorded });
    } catch (error) {
      if (error instanceof EnquiryError && error.code === "not_found") {
        fail(res, 404, "not_found", "Enquiry not found.");
      } else if (error instanceof EnquiryError && error.code === "send_failed") {
        fail(res, 502, "send_failed", "The reply could not be confirmed as sent. Check the sent mailbox before trying again.");
      } else {
        console.error("Enquiries endpoint failed.");
        fail(res, 503, "unavailable", "Enquiries are temporarily unavailable.");
      }
    }
  };
}

export function productionStore(mailer: ReplyMailer = resendMailer()): Store {
  const db = adminDatabase();
  return {
    list: () => listEnquiries(db),
    get: (id) => getEnquiry(db, id),
    reply: (enquiry, adminEmail, body) => replyToEnquiry(db, mailer, enquiry, adminEmail, body),
  };
}

export default createEnquiriesHandler({
  getAccess: getAdminAccess,
  consumeQuota: consumeAdminApiQuota,
  store: () => productionStore(),
  origin: authOrigin,
});
