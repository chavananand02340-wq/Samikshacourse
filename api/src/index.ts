import { Hono } from "hono";
import { secureHeaders } from "hono/secure-headers";
import { createAuth } from "./auth.ts";
import { createPool } from "./db.ts";
import type { AppEnv, SessionUser } from "./env.ts";
import { adminRoutes } from "./routes/admin.ts";
import { meRoutes } from "./routes/me.ts";
import { publicRoutes } from "./routes/public.ts";

const app = new Hono<AppEnv>().basePath("/api");

app.use("*", secureHeaders());

// Same-origin API: reject cross-site writes outright (CSRF defence beside SameSite=Lax cookies).
app.use("*", async (c, next) => {
  const method = c.req.method;
  if (method !== "GET" && method !== "HEAD" && method !== "OPTIONS") {
    const origin = c.req.header("origin");
    if (origin && origin !== new URL(c.env.SITE_URL).origin) {
      return c.json({ error: "Cross-site request refused." }, 403);
    }
  }
  await next();
});

// Per-request database pool and auth instance; the session user is resolved once.
app.use("*", async (c, next) => {
  const db = createPool(c.env);
  c.set("db", db);
  const auth = createAuth(c.env, db, (p) => c.executionCtx.waitUntil(p));
  c.set("auth", auth);
  c.set("user", null);
  try {
    if (!c.req.path.startsWith("/api/auth/") && c.req.header("cookie")) {
      const session = await auth.api.getSession({ headers: c.req.raw.headers });
      if (session) c.set("user", session.user as unknown as SessionUser);
    }
    await next();
  } finally {
    c.executionCtx.waitUntil(db.end());
  }
});

app.get("/health", (c) => c.json({ ok: true }));
app.on(["GET", "POST"], "/auth/*", (c) => c.get("auth").handler(c.req.raw));
app.route("/public", publicRoutes);
app.route("/me", meRoutes);
app.route("/admin", adminRoutes);

app.notFound((c) => c.json({ error: "Not found" }, 404));
app.onError((err, c) => {
  console.error(err);
  return c.json({ error: "Something went wrong. Please try again." }, 500);
});

export default app;
