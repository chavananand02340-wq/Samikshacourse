import { Hono } from "hono";
import type { AppEnv } from "../env.ts";
import { requireUser } from "../lib/access.ts";

export const meRoutes = new Hono<AppEnv>();
meRoutes.use("*", requireUser);

// The signed-in student's profile and enrolments. Scoped to the session user only.
meRoutes.get("/", async (c) => {
  const user = c.get("user")!;
  const { rows } = await c.get("db").query(
    `select e.id, e.status, e.source, e.access_until, e.created_at,
            b.id as batch_id, b.starts_at, c.title as course_title, c.slug as course_slug
       from enrolments e
       join batches b on b.id = e.batch_id
       join courses c on c.id = b.course_id
      where e.user_id = $1
      order by b.starts_at desc`,
    [user.id],
  );
  return c.json({
    user,
    enrolments: rows.map((r) => ({
      id: r.id,
      status: r.status,
      source: r.source,
      accessUntil: r.access_until,
      enrolledAt: r.created_at,
      batchId: r.batch_id,
      startsAt: r.starts_at,
      courseTitle: r.course_title,
      courseSlug: r.course_slug,
    })),
  });
});
