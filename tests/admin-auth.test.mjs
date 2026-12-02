import assert from "node:assert/strict";
import { after, test } from "node:test";
import { getAdminAccess, handleAuth, requireAdmin, consumeAdminApiQuota } from "../src/server/adminAuth.ts";

const originalFetch = globalThis.fetch;
const originalEnv = { ...process.env };
after(() => {
  globalThis.fetch = originalFetch;
  for (const key of ["AUTH_URL", "AUTH_SECRET", "SUPABASE_URL", "SUPABASE_PUBLISHABLE_KEY", "SUPABASE_SERVICE_ROLE_KEY"]) {
    if (originalEnv[key] === undefined) delete process.env[key];
    else process.env[key] = originalEnv[key];
  }
});

test("Auth.js login enforces allowlist, expiry, logout and rate limits", async () => {
  Object.assign(process.env, {
    AUTH_URL: "https://example.test",
    AUTH_SECRET: "test-secret-with-more-than-thirty-two-characters",
    SUPABASE_URL: "https://database.example.test",
    SUPABASE_PUBLISHABLE_KEY: "test-publishable",
    SUPABASE_SERVICE_ROLE_KEY: "test-server",
  });
  let active = true;
  let limited = false;
  let failClose = false;
  let identityUnavailable = false;
  let sessionId;
  const audits = [];
  globalThis.fetch = async (input, init) => {
    const url = new URL(input instanceof Request ? input.url : input);
    const body = init?.body ? JSON.parse(init.body) : {};
    if (url.pathname === "/rest/v1/rpc/analytics_login_attempt") return Response.json(!limited);
    if (url.pathname === "/rest/v1/rpc/analytics_api_attempt") {
      assert.match(body.admin_key, /^admin:[a-f0-9]{64}$/);
      return Response.json(!limited);
    }
    if (url.pathname === "/auth/v1/token") {
      if (identityUnavailable) return Response.json({ error_code: "unexpected_failure", msg: "secret detail" }, { status: 500 });
      if (body.password !== "correct-password") return Response.json({ code: 400, error_code: "invalid_credentials", msg: "Invalid credentials" }, { status: 400 });
      return Response.json({
        access_token: "mock-access-token",
        refresh_token: "mock-refresh-token",
        expires_in: 3600,
        token_type: "bearer",
        user: { id: "supabase-user", email: body.email, email_confirmed_at: "2026-01-01T00:00:00Z" },
      });
    }
    if (url.pathname === "/rest/v1/rpc/analytics_open_session") {
      if (!active) return Response.json(false);
      sessionId = body.session_id;
      return Response.json(true);
    }
    if (url.pathname === "/rest/v1/rpc/analytics_close_session") {
      if (failClose) return Response.json({ message: "Database unavailable" }, { status: 503 });
      if (sessionId === body.session_id) sessionId = undefined;
      return new Response(null, { status: 204 });
    }
    if (url.pathname === "/rest/v1/analytics_admins") {
      return Response.json(active ? { id: "administrator-id" } : null);
    }
    if (url.pathname === "/rest/v1/analytics_admin_sessions") {
      return Response.json(sessionId && url.searchParams.get("id") === `eq.${sessionId}` ? { id: sessionId } : null);
    }
    if (url.pathname === "/rest/v1/analytics_audit_logs") {
      audits.push(body.action);
      return new Response(null, { status: 201 });
    }
    throw new Error(`Unexpected mock request: ${url.pathname}`);
  };

  async function csrf() {
    const response = await handleAuth(new Request("https://example.test/api/auth/csrf"));
    const data = await response.json();
    return { token: data.csrfToken, cookie: response.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ") };
  }
  async function login(password = "correct-password") {
    const { token, cookie } = await csrf();
    const response = await handleAuth(new Request("https://example.test/api/auth/callback/credentials", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded", cookie, "x-admin-client-ip": "127.0.0.1" },
      body: new URLSearchParams({ csrfToken: token, email: "admin@example.test", password }),
    }));
    return response;
  }
  assert.equal(await requireAdmin(new Request("https://example.test/admin/analytics")), null);
  assert.equal((await getAdminAccess(new Request("https://example.test/"))).status, "unauthenticated");
  let response = await login("wrong-password");
  assert.match(response.headers.get("location"), /error=CredentialsSignin/);
  assert.ok(audits.includes("login_failed"));
  active = false;
  response = await login();
  assert.match(response.headers.get("location"), /error=CredentialsSignin/);
  assert.ok(audits.includes("login_denied"));
  limited = true;
  response = await login();
  assert.match(response.headers.get("location"), /error=CredentialsSignin/);
  assert.match(response.headers.get("location"), /code=rate_limited/);
  assert.ok(audits.includes("login_throttled"));
  limited = false;
  active = true;
  identityUnavailable = true;
  response = await login();
  assert.match(response.headers.get("location"), /error=Configuration/);
  assert.doesNotMatch(response.headers.get("location"), /secret/);
  identityUnavailable = false;
  response = await login();
  assert.equal(response.headers.get("location"), "https://example.test/admin/analytics");
  const sessionCookie = response.headers.getSetCookie().find((c) => c.startsWith("__Secure-authjs.session-token="));
  assert.ok(sessionCookie);
  assert.match(sessionCookie, /HttpOnly/i);
  assert.match(sessionCookie, /Secure/i);
  const cookie = sessionCookie.split(";")[0];
  const request = new Request("https://example.test/admin/analytics", { headers: { cookie } });
  assert.equal(await requireAdmin(request), "admin@example.test");
  assert.equal((await getAdminAccess(request)).status, "authorized");
  assert.equal(await consumeAdminApiQuota("admin@example.test"), true);
  limited = true;
  assert.equal(await consumeAdminApiQuota("admin@example.test"), false);
  limited = false;
  const savedSession = sessionId;
  sessionId = undefined;
  assert.equal(await requireAdmin(request), null);
  assert.equal((await getAdminAccess(request)).status, "unauthenticated");
  sessionId = savedSession;
  const missingCsrf = await handleAuth(new Request("https://example.test/api/auth/signout", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded", cookie },
    body: new URLSearchParams({ callbackUrl: "/admin/login" }),
  }));
  assert.match(missingCsrf.headers.get("location"), /error=MissingCSRF/);
  assert.equal(await requireAdmin(request), "admin@example.test");
  active = false;
  assert.equal(await requireAdmin(request), null);
  assert.equal((await getAdminAccess(request)).status, "forbidden");
  active = true;
  const { token, cookie: csrfCookie } = await csrf();
  failClose = true;
  await assert.rejects(() => handleAuth(new Request("https://example.test/api/auth/signout", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded", cookie: `${cookie}; ${csrfCookie}` },
    body: new URLSearchParams({ csrfToken: token, callbackUrl: "/admin/login" }),
  })), /sign-out could not be completed/);
  assert.equal(await requireAdmin(request), "admin@example.test");
  failClose = false;
  response = await handleAuth(new Request("https://example.test/api/auth/signout", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded", cookie: `${cookie}; ${csrfCookie}` },
    body: new URLSearchParams({ csrfToken: token, callbackUrl: "/admin/login" }),
  }));
  assert.equal(response.headers.get("location"), "https://example.test/admin/login");
  assert.equal(await requireAdmin(request), null);
});
