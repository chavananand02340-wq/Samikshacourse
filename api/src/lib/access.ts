import { createMiddleware } from "hono/factory";
import type { AppEnv, SessionUser } from "../env.ts";

// Every protected route derives the user from the session cookie on the server.
// Ids sent by the browser are never trusted for authorisation.
export const requireUser = createMiddleware<AppEnv>(async (c, next) => {
  if (!c.get("user")) return c.json({ error: "Please sign in." }, 401);
  await next();
});

export function requireRole(...roles: SessionUser["role"][]) {
  return createMiddleware<AppEnv>(async (c, next) => {
    const user = c.get("user");
    if (!user) return c.json({ error: "Please sign in." }, 401);
    if (!roles.includes(user.role)) return c.json({ error: "You do not have access to this page." }, 403);
    await next();
  });
}
