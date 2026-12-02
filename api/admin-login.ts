import type { IncomingMessage, ServerResponse } from "node:http";
import { adminPage, csrfForPage } from "../src/server/adminLayout.ts";

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");
  if (req.method !== "GET") {
    res.statusCode = 405;
    res.setHeader("Allow", "GET");
    res.end("Method not allowed.");
    return;
  }
  const params = new URL(req.url ?? "/", "http://localhost").searchParams;
  const error = params.get("error");
  const code = params.get("code");
  let message = "";
  if (error === "CredentialsSignin") {
    message = code === "rate_limited"
      ? "Too many sign-in attempts. Please wait 15 minutes before trying again."
      : code === "invalid_input"
        ? "Enter a valid email address and password."
        : "Sign-in failed. Check your credentials or contact your administrator.";
  } else if (error === "MissingCSRF") {
    message = "Your sign-in form expired. Please try again and make sure cookies are enabled.";
  } else if (error) {
    message = "Sign-in is temporarily unavailable. Please try again later or contact your administrator.";
  }
  try {
    const csrf = await csrfForPage(req.headers.cookie);
    if (csrf.cookies.length) res.setHeader("Set-Cookie", csrf.cookies);
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.end(adminPage("Administrator login", `<h1>Welcome back.</h1><p>Sign in to access your analytics administration.</p><div class="card"><h2>Administrator sign in</h2>${message ? `<p class="message" role="alert">${message}</p>` : ""}<form method="post" action="/api/auth/callback/credentials"><input type="hidden" name="csrfToken" value="${csrf.token}"><input type="hidden" name="callbackUrl" value="/admin/analytics"><label for="email">Email address</label><input id="email" name="email" type="email" autocomplete="username" required maxlength="254"><label for="password">Password</label><input id="password" name="password" type="password" autocomplete="current-password" required maxlength="1024"><button type="submit">Sign in &rarr;</button></form><p class="help">Need help accessing your account? Contact your administrator.</p></div><a class="back" href="/">&larr; Back to GULF NET</a>`));
  } catch (failure) {
    console.error("Administrator login page unavailable.", failure instanceof Error ? failure.message : "Unknown error");
    res.statusCode = 503;
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.end(adminPage("Administrator login", `<h1>Sign-in unavailable.</h1><p>We couldn't initialize secure sign-in. Please try again later or contact your administrator.</p><a class="back" href="/">&larr; Back to GULF NET</a>`));
  }
}
