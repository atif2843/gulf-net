import assert from "node:assert/strict";
import { test } from "node:test";
import { createEnquiriesHandler } from "../api/admin-enquiries.ts";
import { EnquiryError, replyToEnquiry } from "../src/server/enquiries.ts";

const id = "123e4567-e89b-42d3-a456-426614174000";
const origin = "https://example.test";
const detail = { id, name: "Visitor", company: "", email: "visitor@example.com", service: "Wi-Fi", status: "new", createdAt: "2026-01-01T00:00:00Z", phone: "", message: "Hi", replies: [] };

function makeHandler(overrides = {}) {
  const calls = { reply: [], quota: 0 };
  const store = {
    list: async () => [],
    get: async () => detail,
    reply: async (...args) => { calls.reply.push(args); return { recorded: true }; },
    ...overrides.store,
  };
  const handler = createEnquiriesHandler({
    getAccess: async () => ({ status: "authorized", email: "admin@example.com" }),
    consumeQuota: async () => { calls.quota += 1; return true; },
    store: () => store,
    origin: () => origin,
    ...overrides.deps,
  });
  return { handler, calls };
}

async function call(handler, { method = "GET", url = "/", headers = {}, body } = {}) {
  const res = {
    statusCode: 200, headers: {},
    setHeader(name, value) { this.headers[name] = value; },
    end(value) { this.body = JSON.parse(value); },
  };
  await handler({ method, url, headers, body }, res);
  return res;
}

const post = (handler, body, headers = {}) =>
  call(handler, { method: "POST", headers: { origin, "content-type": "application/json", ...headers }, body });

test("requires authorization", async () => {
  const unauth = makeHandler({ deps: { getAccess: async () => ({ status: "unauthenticated" }) } });
  assert.equal((await call(unauth.handler)).statusCode, 401);
  const forbidden = makeHandler({ deps: { getAccess: async () => ({ status: "forbidden" }) } });
  assert.equal((await call(forbidden.handler)).statusCode, 403);
});

test("lists and reads enquiries, validating ids and quota", async () => {
  const { handler } = makeHandler();
  assert.deepEqual((await call(handler)).body, { enquiries: [] });
  assert.equal((await call(handler, { url: `/?id=${id}` })).body.enquiry.id, id);
  assert.equal((await call(handler, { url: "/?id=nope" })).statusCode, 400);
  assert.equal((await call(handler, { url: "/?x=1" })).statusCode, 400);
  const limited = makeHandler({ deps: { consumeQuota: async () => false } });
  const res = await call(limited.handler);
  assert.equal(res.statusCode, 429);
  assert.equal(res.headers["Retry-After"], "60");
});

test("validates reply requests before sending", async () => {
  const { handler, calls } = makeHandler();
  assert.equal((await post(handler, { id, message: "Hello" }, { origin: "https://evil.test" })).statusCode, 403);
  assert.equal((await post(handler, { id, message: "Hello" }, { "content-type": "text/plain" })).statusCode, 415);
  assert.equal((await post(handler, { id: "bad", message: "Hello" })).statusCode, 400);
  assert.equal((await post(handler, { id, message: "   " })).statusCode, 400);
  assert.equal((await post(handler, { id, message: "x".repeat(5001) })).statusCode, 400);
  assert.equal(calls.reply.length, 0);
});

test("sends a reply, and reports unrecorded or failed delivery", async () => {
  const { handler, calls } = makeHandler();
  const ok = await post(handler, { id, message: " Thanks \r\nBye " });
  assert.equal(ok.statusCode, 200);
  assert.deepEqual(ok.body, { sent: true, recorded: true });
  assert.equal(calls.reply[0][1], "admin@example.com");
  assert.equal(calls.reply[0][2], "Thanks \nBye");

  const unrecorded = makeHandler({ store: { reply: async () => ({ recorded: false }) } });
  assert.equal((await post(unrecorded.handler, { id, message: "Hi" })).body.recorded, false);

  const failing = makeHandler({ store: { reply: async () => { throw new EnquiryError("send_failed"); } } });
  assert.equal((await post(failing.handler, { id, message: "Hi" })).statusCode, 502);

  const missing = makeHandler({ store: { get: async () => { throw new EnquiryError("not_found"); } } });
  assert.equal((await post(missing.handler, { id, message: "Hi" })).statusCode, 404);
});

test("replies are sent with the support reply-to and recorded", async () => {
  const sent = [];
  const writes = [];
  const db = {
    from: (table) => ({
      insert: async (row) => { writes.push([table, row]); return { error: null }; },
      update: (row) => ({ eq: async () => { writes.push([table, row]); return { error: null }; } }),
    }),
  };
  const result = await replyToEnquiry(db, async (m) => { sent.push(m); }, detail, "admin@example.com", "Hello");
  assert.deepEqual(result, { recorded: true });
  assert.equal(sent[0].to, "visitor@example.com");
  assert.equal(sent[0].replyTo, "info@gulf-net.com");
  assert.equal(sent[0].bcc, "info@gulf-net.com");
  assert.match(sent[0].subject, /^Re: GULF NET enquiry: Wi-Fi$/);
  assert.match(sent[0].text, /^Hello\n\n--\nGULF NET/);
  assert.equal(writes[0][0], "analytics_enquiry_replies");
  assert.equal(writes[1][1].status, "replied");
});
