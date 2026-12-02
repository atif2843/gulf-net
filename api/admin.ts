import type { IncomingMessage, ServerResponse } from "node:http";
import { authOrigin, getAdminWorkspace, requireAdmin } from "../src/server/adminAuth.ts";
import { csrfForPage } from "../src/server/adminLayout.ts";
import { dashboardPage, dashboardSection, type SettingsView } from "../src/server/adminDashboard.ts";

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Content-Security-Policy", "default-src 'none'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");
  if (req.method !== "GET") {
    res.statusCode = 405;
    res.setHeader("Allow", "GET");
    res.end("Method not allowed.");
    return;
  }
  try {
    const request = new Request(`${authOrigin()}/admin/analytics`, {
      headers: req.headers.cookie ? { cookie: req.headers.cookie } : {},
    });
    const email = await requireAdmin(request);
    if (!email) {
      res.statusCode = 302;
      res.setHeader("Location", "/admin/login");
      res.end();
      return;
    }
    const csrf = await csrfForPage(req.headers.cookie);
    if (csrf.cookies.length) res.setHeader("Set-Cookie", csrf.cookies);
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    const url = new URL(req.url ?? "/", authOrigin());
    const section = dashboardSection(url.searchParams.get("view"));
    let settings: SettingsView | undefined;
    if (section.id === "settings") {
      let workspace: SettingsView["workspace"] = null;
      try {
        workspace = await getAdminWorkspace(email);
      } catch (error) {
        console.error("Administrator workspace details failed.", error instanceof Error ? error.message : "Unknown error");
      }
      settings = { email, workspace, ga4Configured: Boolean(process.env.GA4_PROPERTY_ID && process.env.GA4_CLIENT_EMAIL && process.env.GA4_PRIVATE_KEY) };
    }
    res.end(dashboardPage(section, csrf.token, settings));
  } catch (error) {
    console.error("Administrator authorization failed.", error instanceof Error ? error.message : "Unknown error");
    res.statusCode = 503;
    res.end("Administrator authorization is unavailable.");
  }
}
