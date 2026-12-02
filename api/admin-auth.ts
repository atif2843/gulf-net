import type { IncomingMessage, ServerResponse } from "node:http";
import { authOrigin, handleAuth } from "../src/server/adminAuth.ts";

type AuthRequest = IncomingMessage & { body?: unknown; query?: Record<string, string | string[] | undefined> };

function formBody(body: unknown): string {
  if (typeof body === "string") return body;
  if (!body || typeof body !== "object" || Array.isArray(body)) return "";
  const form = new URLSearchParams();
  for (const [key, value] of Object.entries(body)) {
    if (typeof value !== "string") throw new Error("Invalid form data.");
    form.append(key, value);
  }
  return form.toString();
}

export default async function handler(req: AuthRequest, res: ServerResponse) {
  res.setHeader("Cache-Control", "no-store");
  try {
    const url = new URL(req.url ?? "/", authOrigin());
    const action = req.query?.auth ?? url.searchParams.get("auth");
    const path = Array.isArray(action) ? action.join("/") : action;
    if (!path || !["signin", "signout", "callback/credentials", "csrf", "session", "providers", "error"].includes(path)) {
      res.statusCode = 404;
      res.end("Not found.");
      return;
    }
    const requestUrl = new URL(`/api/auth/${path}`, authOrigin());
    for (const [key, value] of url.searchParams) {
      if (key !== "auth") requestUrl.searchParams.append(key, value);
    }
    const headers = new Headers();
    if (req.headers.cookie) headers.set("cookie", req.headers.cookie);
    if (req.headers["content-type"]) headers.set("content-type", req.headers["content-type"]);
    const forwarded = process.env.VERCEL ? req.headers["x-vercel-forwarded-for"] : req.socket.remoteAddress;
    const ip = typeof forwarded === "string" ? forwarded.split(",")[0].trim() : "";
    headers.set("x-admin-client-ip", ip);
    const method = req.method ?? "GET";
    if (!["GET", "POST"].includes(method)) {
      res.statusCode = 405;
      res.setHeader("Allow", "GET, POST");
      res.end("Method not allowed.");
      return;
    }
    if (method === "POST" && !req.headers["content-type"]?.toLowerCase().startsWith("application/x-www-form-urlencoded")) {
      res.statusCode = 415;
      res.end("Unsupported content type.");
      return;
    }
    const body = method === "POST" ? formBody(req.body) : undefined;
    if (body && Buffer.byteLength(body) > 16384) {
      res.statusCode = 413;
      res.end("Request is too large.");
      return;
    }
    const response = await handleAuth(new Request(requestUrl, { method, headers, body }));
    res.statusCode = response.status;
    response.headers.forEach((value, key) => {
      if (key !== "set-cookie") res.setHeader(key, value);
    });
    const cookies = response.headers.getSetCookie();
    if (cookies.length) res.setHeader("Set-Cookie", cookies);
    res.setHeader("Cache-Control", "no-store");
    res.end(Buffer.from(await response.arrayBuffer()));
  } catch (error) {
    console.error("Administrator authentication request failed.", error instanceof Error ? error.message : "Unknown error");
    res.statusCode = 503;
    res.end("Administrator authentication is unavailable.");
  }
}
