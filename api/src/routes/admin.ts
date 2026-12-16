import { Hono } from "hono";
import type { AppEnv } from "../env.ts";
import { requireRole } from "../lib/access.ts";
import { adminCourseSchema, getCurrentCourse, updateCurrentCourse } from "../lib/course.ts";

export const adminRoutes = new Hono<AppEnv>();
adminRoutes.use("*", requireRole("owner"));

adminRoutes.get("/overview", async (c) => {
  const db = c.get("db");
  const current = await getCurrentCourse(db, { publishedOnly: false });
  const { rows } = await db.query(
    `select
       (select count(*)::int from enrolments where status = 'active') as active_enrolments,
       (select coalesce(sum(amount_paise), 0)::bigint from orders where status in ('paid', 'partially_refunded')) as revenue_paise,
       (select count(*)::int from users where role = 'student') as students`,
  );
  return c.json({
    course: current ? { ...current.course, status: current.status } : null,
    stats: {
      activeEnrolments: rows[0].active_enrolments,
      revenuePaise: Number(rows[0].revenue_paise),
      students: rows[0].students,
    },
  });
});

adminRoutes.get("/course", async (c) => {
  const current = await getCurrentCourse(c.get("db"), { publishedOnly: false });
  if (!current) return c.json({ error: "No course exists yet." }, 404);
  return c.json({ ...current.course, status: current.status });
});

adminRoutes.put("/course", async (c) => {
  const parsed = adminCourseSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) {
    return c.json(
      {
        error: "Some fields need attention.",
        fields: parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
      },
      400,
    );
  }
  try {
    const updated = await updateCurrentCourse(c.get("db"), parsed.data, c.get("user")!.id);
    return c.json({ ...updated!.course, status: updated!.status });
  } catch (err: any) {
    if (err?.code === "23505") return c.json({ error: "That web address (slug) is already used." }, 409);
    throw err;
  }
});

adminRoutes.get("/audit", async (c) => {
  const { rows } = await c.get("db").query(
    `select a.id, a.action, a.target, a.created_at, u.email as actor_email
       from audit_log a left join users u on u.id = a.actor_id
      order by a.created_at desc limit 50`,
  );
  return c.json(rows);
});
