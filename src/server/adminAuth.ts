import { createHmac, randomUUID } from "node:crypto";
import { isIP } from "node:net";
import { Auth, type AuthConfig } from "@auth/core";
import { AuthError, CredentialsSignin } from "@auth/core/errors";
import Credentials from "@auth/core/providers/credentials";
import { getToken } from "@auth/core/jwt";
import { createClient } from "@supabase/supabase-js";

type Settings = {
  origin: string;
  secret: string;
  supabaseUrl: string;
  publishableKey: string;
  serviceKey: string;
};

class LoginThrottled extends CredentialsSignin {
  code = "rate_limited";
}

class InvalidLoginInput extends CredentialsSignin {
  code = "invalid_input";
}

function settings(): Settings {
  const { AUTH_URL, AUTH_SECRET, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, SUPABASE_SERVICE_ROLE_KEY } = process.env;
  if (!AUTH_URL || !AUTH_SECRET || AUTH_SECRET.length < 32 || !SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY || !SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error("Administrator authentication configuration is incomplete.");
  }
  const origin = new URL(AUTH_URL);
  const database = new URL(SUPABASE_URL);
  if (
    (process.env.VERCEL && origin.protocol !== "https:") ||
    (origin.protocol !== "https:" && !(origin.protocol === "http:" && ["localhost", "127.0.0.1"].includes(origin.hostname))) ||
    origin.origin !== AUTH_URL.replace(/\/$/, "") ||
    database.protocol !== "https:"
  ) {
    throw new Error("Administrator authentication URL configuration is invalid.");
  }
  return { origin: origin.origin, secret: AUTH_SECRET, supabaseUrl: database.origin, publishableKey: SUPABASE_PUBLISHABLE_KEY, serviceKey: SUPABASE_SERVICE_ROLE_KEY };
}

function client(config: Settings, key: string) {
  return createClient(config.supabaseUrl, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

async function audit(config: Settings, email: string | null, action: string) {
  const { error } = await client(config, config.serviceKey)
    .from("analytics_audit_logs")
    .insert({ admin_email: email, action });
  if (error) throw new Error("Administrator audit logging failed.");
}

function hashKey(secret: string, value: string) {
  return createHmac("sha256", secret).update(value).digest("hex");
}

function requestIp(request: Request) {
  const ip = request.headers.get("x-admin-client-ip");
  if (!ip || !isIP(ip)) throw new Error("Administrator login client IP is unavailable.");
  return ip;
}

async function sessionStatus(config: Settings, id: string, email: string): Promise<"authorized" | "unauthenticated" | "forbidden"> {
  const db = client(config, config.serviceKey);
  const { data: admin, error: adminError } = await db
    .from("analytics_admins")
    .select("id")
    .eq("email", email)
    .eq("is_active", true)
    .eq("role", "admin")
    .maybeSingle();
  if (adminError) throw new Error("Administrator authorization is unavailable.");
  if (!admin) return "forbidden";
  const { data: session, error: sessionError } = await db
    .from("analytics_admin_sessions")
    .select("id")
    .eq("id", id)
    .eq("admin_id", admin.id)
    .gt("expires_at", new Date().toISOString())
    .maybeSingle();
  if (sessionError) throw new Error("Administrator session verification is unavailable.");
  return session ? "authorized" : "unauthenticated";
}

export async function getAdminAccess(request: Request): Promise<
  { status: "authorized"; email: string } | { status: "unauthenticated" | "forbidden" }
> {
  const cookie = request.headers.get("cookie");
  if (!cookie) return { status: "unauthenticated" };
  const config = settings();
  const token = await getToken({
    req: { headers: { cookie } },
    secret: config.secret,
    secureCookie: config.origin.startsWith("https:"),
  });
  if (!token || typeof token.email !== "string" || typeof token.sessionId !== "string") return { status: "unauthenticated" };
  const status = await sessionStatus(config, token.sessionId, token.email);
  return status === "authorized" ? { status, email: token.email } : { status };
}

export async function requireAdmin(request: Request): Promise<string | null> {
  const access = await getAdminAccess(request);
  return access.status === "authorized" ? access.email : null;
}

export function adminDatabase() {
  const config = settings();
  return client(config, config.serviceKey);
}

export type AdminWorkspace = {
  admin: { fullName: string | null; role: string; lastLoginAt: string | null } | null;
  activity: { action: string; createdAt: string }[];
};

export async function getAdminWorkspace(email: string): Promise<AdminWorkspace> {
  const config = settings();
  const db = client(config, config.serviceKey);
  const [{ data: admin, error: adminError }, { data: logs, error: logError }] = await Promise.all([
    db.from("analytics_admins").select("full_name, role, last_login_at").eq("email", email).maybeSingle(),
    db.from("analytics_audit_logs").select("action, created_at").eq("admin_email", email)
      .order("created_at", { ascending: false }).limit(10),
  ]);
  if (adminError || logError) throw new Error("Administrator workspace details are unavailable.");
  return {
    admin: admin ? { fullName: admin.full_name ?? null, role: String(admin.role), lastLoginAt: admin.last_login_at ?? null } : null,
    activity: (logs ?? []).map((log) => ({ action: String(log.action), createdAt: String(log.created_at) })),
  };
}

export async function consumeAdminApiQuota(email: string): Promise<boolean> {
  const config = settings();
  const { data, error } = await client(config, config.serviceKey).rpc("analytics_api_attempt", {
    admin_key: `admin:${hashKey(config.secret, email)}`,
  });
  if (error || typeof data !== "boolean") throw new Error("Administrator API rate limiting is unavailable.");
  return data;
}

export function authConfig(onSignOutError: () => void = () => {}): AuthConfig {
  const config = settings();
  const db = client(config, config.serviceKey);
  return {
    secret: config.secret,
    basePath: "/api/auth",
    trustHost: true,
    useSecureCookies: config.origin.startsWith("https:"),
    pages: { signIn: "/admin/login", error: "/admin/login" },
    session: { strategy: "jwt", maxAge: 8 * 60 * 60 },
    providers: [
      Credentials({
        credentials: {
          email: { label: "Email", type: "email" },
          password: { label: "Password", type: "password" },
        },
        async authorize(credentials, request) {
          const email = typeof credentials.email === "string" ? credentials.email.trim().toLowerCase() : "";
          const password = typeof credentials.password === "string" ? credentials.password : "";
          const ip = requestIp(request);
          const { data: allowed, error: limitError } = await db.rpc("analytics_login_attempt", {
            account_key: `account:${hashKey(config.secret, email)}`,
            ip_key: `ip:${hashKey(config.secret, ip)}`,
          });
          if (limitError) throw new Error("Administrator login throttling is unavailable.");
          if (!allowed) {
            await audit(config, null, "login_throttled");
            throw new LoginThrottled();
          }
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || !password || password.length > 1024) {
            await audit(config, null, "login_failed");
            throw new InvalidLoginInput();
          }
          const auth = client(config, config.publishableKey);
          const { data, error } = await auth.auth.signInWithPassword({ email, password });
          if (error && !["invalid_credentials", "email_not_confirmed", "user_banned"].includes(error.code ?? "")) {
            throw new Error("Administrator identity service is unavailable.");
          }
          if (error || !data.user || !data.user.email_confirmed_at || data.user.email?.toLowerCase() !== email) {
            await audit(config, email, "login_failed");
            return null;
          }
          const id = randomUUID();
          const { data: opened, error: openError } = await db.rpc("analytics_open_session", {
            admin_email: email,
            session_id: id,
          });
          if (openError) throw new Error("Administrator session could not be created.");
          if (!opened) {
            await audit(config, email, "login_denied");
            return null;
          }
          return { id, email };
        },
      }),
    ],
    callbacks: {
      async jwt({ token, user }) {
        if (user) token.sessionId = user.id;
        if (typeof token.sessionId !== "string" || typeof token.email !== "string") return null;
        return (await sessionStatus(config, token.sessionId, token.email)) === "authorized" ? token : null;
      },
      async redirect({ url }) {
        const target = new URL(url, config.origin);
        return target.origin === config.origin && ["/admin/analytics", "/admin/login"].includes(target.pathname)
          ? `${config.origin}${target.pathname}`
          : `${config.origin}/admin/analytics`;
      },
    },
    events: {
      async signOut(message) {
        if ("token" in message && typeof message.token?.sessionId === "string") {
          try {
            const { error } = await db.rpc("analytics_close_session", { session_id: message.token.sessionId });
            if (error) throw new Error("Administrator session revocation failed.");
          } catch (error) {
            onSignOutError();
            throw error;
          }
        }
      },
    },
    logger: {
      error(error) {
        console.error("Administrator authentication error:", error instanceof AuthError ? error.type : "Unknown error");
      },
    },
  };
}

export async function handleAuth(request: Request) {
  let signOutFailed = false;
  const response = await Auth(request, authConfig(() => { signOutFailed = true; }));
  if (signOutFailed) throw new Error("Administrator sign-out could not be completed.");
  return response;
}

export function authOrigin() {
  return settings().origin;
}
