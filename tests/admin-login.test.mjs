import assert from "node:assert/strict";
import { after, test } from "node:test";
import handler from "../api/admin-login.ts";

const keys = ["AUTH_URL", "AUTH_SECRET", "SUPABASE_URL", "SUPABASE_PUBLISHABLE_KEY", "SUPABASE_SERVICE_ROLE_KEY"];
const original = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
after(() => {
  for (const key of keys) {
    if (original[key] === undefined) delete process.env[key];
    else process.env[key] = original[key];
  }
});

function response() {
  return {
    statusCode: 200,
    headers: {},
    setHeader(name, value) { this.headers[name] = value; },
    end(value) { this.body = value; },
  };
}

test("login page renders CSRF-protected form and clear, safe error messages", async () => {
  Object.assign(process.env, {
    AUTH_URL: "https://example.test",
    AUTH_SECRET: "test-secret-with-more-than-thirty-two-characters",
    SUPABASE_URL: "https://database.example.test",
    SUPABASE_PUBLISHABLE_KEY: "test-publishable",
    SUPABASE_SERVICE_ROLE_KEY: "test-server",
  });
  for (const [query, expected] of [
    ["error=CredentialsSignin&code=rate_limited", "Too many sign-in attempts"],
    ["error=CredentialsSignin&code=credentials", "Check your credentials"],
    ["error=MissingCSRF", "form expired"],
    ["error=Configuration", "temporarily unavailable"],
    ["error=%3Cscript%3E", "temporarily unavailable"],
  ]) {
    const res = response();
    await handler({ method: "GET", headers: {}, url: `/admin/login?${query}` }, res);
    assert.equal(res.statusCode, 200);
    assert.match(res.body, new RegExp(expected));
    assert.match(res.body, /name="csrfToken" value="[a-f0-9]{64}"/);
    assert.match(res.body, /action="\/api\/auth\/callback\/credentials"/);
    assert.doesNotMatch(res.body, /<script>/);
    assert.ok(res.headers["Set-Cookie"].some((cookie) => /HttpOnly/i.test(cookie)));
  }
  delete process.env.AUTH_SECRET;
  const res = response();
  await handler({ method: "GET", headers: {}, url: "/admin/login" }, res);
  assert.equal(res.statusCode, 503);
  assert.match(res.body, /Sign-in unavailable/);
  assert.doesNotMatch(res.body, /AUTH_SECRET/);
});
