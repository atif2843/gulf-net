import assert from "node:assert/strict";
import { after, test } from "node:test";
import handler, { handleContact } from "../api/contact.ts";
import { solutions } from "../src/data/solutions.ts";

const originalFetch = globalThis.fetch;
const originalKey = process.env.RESEND_API_KEY;
after(() => {
  globalThis.fetch = originalFetch;
  if (originalKey === undefined) delete process.env.RESEND_API_KEY;
  else process.env.RESEND_API_KEY = originalKey;
});

const enquiry = {
  name: "Test Visitor",
  company: "",
  email: "visitor@example.com",
  phone: "",
  service: solutions[0].title,
  message: "Please contact me.",
};

async function request(body, method = "POST", contentType = "application/json") {
  const res = {
    statusCode: 200,
    headers: {},
    setHeader(name, value) {
      this.headers[name] = value;
    },
    end(value) {
      this.body = JSON.parse(value);
    },
  };
  await handler({ method, headers: { "content-type": contentType }, body }, res);
  return res;
}

test("a failing admin inbox save never fails the visitor's submission", async () => {
  globalThis.fetch = async () => Response.json({ id: "test-message" });
  const originalError = console.error;
  const logs = [];
  console.error = (...parts) => logs.push(parts.join(" "));
  const stored = [];
  const res = {
    statusCode: 200,
    setHeader() {},
    end(value) { this.body = JSON.parse(value); },
  };
  try {
    await handleContact({ method: "POST", headers: { "content-type": "application/json" }, body: enquiry }, res, "test-key", async (row) => {
      stored.push(row);
      throw new Error("database down with visitor@example.com");
    });
  } finally {
    console.error = originalError;
  }
  assert.equal(res.statusCode, 200);
  assert.equal(stored[0].email, enquiry.email);
  assert.equal(logs.length, 1);
  assert.doesNotMatch(logs[0], /visitor@example\.com/);
});

test("sends the enquiry and a safely rendered confirmation to the visitor", async () => {
  process.env.RESEND_API_KEY = "test-key";
  const sent = [];
  globalThis.fetch = async (_url, options) => {
    sent.push(JSON.parse(options.body));
    return Response.json({ id: "test-message" });
  };
  const res = await request({
    ...enquiry,
    name: "Test <Visitor>",
    message: "Hello <script>alert('x')</script>\nNext line",
  });
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.message, "Enquiry submitted.");
  assert.equal(res.body.confirmationAccepted, true);
  assert.equal(sent.length, 2);
  assert.equal(sent[0].from, "GULF NET <info@send.gulf-net.com>");
  assert.equal(sent[0].to, "info@gulf-net.com");
  assert.equal(sent[0].reply_to, enquiry.email);
  assert.match(sent[0].text, /Hello <script>/);
  assert.equal(sent[1].to, enquiry.email);
  assert.equal(sent[1].reply_to, "info@gulf-net.com");
  assert.match(sent[1].text, /enterprise networking/);
  assert.match(sent[1].text, /Hello <script>alert\('x'\)<\/script>\nNext line/);
  assert.match(sent[1].html, /Test &lt;Visitor&gt;/);
  assert.match(sent[1].html, /&lt;script&gt;alert\(&#39;x&#39;\)&lt;\/script&gt;<br>Next line/);
  assert.doesNotMatch(sent[1].html, /<script>/);
});

test("reports a confirmation failure without resending or failing the accepted enquiry", async () => {
  process.env.RESEND_API_KEY = "test-key";
  let sends = 0;
  globalThis.fetch = async () => {
    sends++;
    return sends === 1
      ? Response.json({ id: "test-message" })
      : Response.json({ name: "rate_limit_exceeded", message: "Rejected" }, { status: 429 });
  };
  const res = await request(enquiry);
  assert.equal(sends, 2);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.confirmationAccepted, false);
});

test("rejects malformed or invalid enquiries without sending", async () => {
  globalThis.fetch = () => {
    throw new Error("Unexpected send");
  };
  assert.equal((await request(enquiry, "GET")).statusCode, 405);
  assert.equal((await request(enquiry, "POST", "text/plain")).statusCode, 415);
  assert.equal((await request(null)).statusCode, 400);
  assert.equal((await request({ ...enquiry, email: "bad\n@example.com" })).statusCode, 400);
  assert.equal((await request({ ...enquiry, service: "Unknown" })).statusCode, 400);
  assert.equal((await request({ ...enquiry, message: "x".repeat(3001) })).statusCode, 400);
});

test("reports provider rejection and missing configuration as failures", async () => {
  process.env.RESEND_API_KEY = "test-key";
  globalThis.fetch = async () =>
    Response.json({ name: "validation_error", message: "Rejected" }, { status: 422 });
  assert.equal((await request(enquiry)).statusCode, 502);
  delete process.env.RESEND_API_KEY;
  assert.equal((await request(enquiry)).statusCode, 500);
});

test("redacts credentials and enquiry details from provider error logs", async () => {
  process.env.RESEND_API_KEY = "test-key";
  globalThis.fetch = async () =>
    Response.json(
      {
        name: "validation_error",
        message: "Invalid test-key for visitor@example.com",
        statusCode: 400,
      },
      { status: 400 },
    );
  const originalError = console.error;
  let log = "";
  console.error = (...parts) => {
    log = parts.join(" ");
  };
  try {
    assert.equal((await request(enquiry)).statusCode, 502);
    assert.match(log, /validation_error/);
    assert.match(log, /HTTP 400/);
    assert.doesNotMatch(log, /test-key|visitor@example\.com/);
  } finally {
    console.error = originalError;
  }
});
