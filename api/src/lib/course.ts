import type { Pool, PoolClient } from "pg";
import { z } from "zod";
import type { AdminCourseInput, PublicCourse } from "../../../shared/types.ts";

const iso = z.iso.datetime({ offset: true });
const text = (max: number) => z.string().trim().max(max);

export const adminCourseSchema = z
  .object({
    slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes").max(80),
    title: text(160).min(3),
    subtitle: text(240),
    description: text(4000),
    outcomes: z.array(text(240).min(1)).max(20),
    syllabus: z.array(z.object({ title: text(160).min(1), summary: text(800) })).max(40),
    faqs: z.array(z.object({ q: text(240).min(1), a: text(1500).min(1) })).max(40),
    coverImageUrl: z.url({ protocol: /^https$/ }).max(500).nullable(),
    pricePaise: z.number().int().min(100).max(100_000_000),
    priceIncludesGst: z.boolean(),
    recordingAccessDays: z.number().int().min(0).max(3650),
    status: z.enum(["draft", "published"]),
    batch: z.object({
      enrolmentClosesAt: iso,
      seatLimit: z.number().int().min(1).max(10_000),
      status: z.enum(["draft", "open", "closed", "completed"]),
    }),
    liveSession: z.object({
      title: text(200).min(3),
      scheduledStart: iso,
      durationMinutes: z.number().int().min(15).max(720),
    }),
  })
  .refine((v) => new Date(v.batch.enrolmentClosesAt) <= new Date(v.liveSession.scheduledStart), {
    message: "Enrolment must close before the class starts",
    path: ["batch", "enrolmentClosesAt"],
  }) satisfies z.ZodType<AdminCourseInput>;

type Row = Record<string, any>;

function toPublic(r: Row, seatsTaken: number | null): PublicCourse {
  return {
    slug: r.slug,
    title: r.title,
    subtitle: r.subtitle,
    description: r.description,
    outcomes: r.outcomes,
    syllabus: r.syllabus,
    faqs: r.faqs,
    coverImageUrl: r.cover_image_url,
    pricePaise: r.price_paise,
    priceIncludesGst: r.price_includes_gst,
    recordingAccessDays: r.recording_access_days,
    batch: {
      id: r.batch_id,
      startsAt: new Date(r.starts_at).toISOString(),
      enrolmentClosesAt: new Date(r.enrolment_closes_at).toISOString(),
      seatLimit: r.seat_limit,
      seatsLeft: seatsTaken === null ? null : Math.max(0, r.seat_limit - seatsTaken),
      status: r.batch_status,
    },
    liveSession: {
      title: r.session_title,
      scheduledStart: new Date(r.scheduled_start).toISOString(),
      durationMinutes: r.duration_minutes,
    },
  };
}

// The launch has one course, one batch and one live session. This reads the
// current one; Phase 2 generalises it to many.
const CURRENT_SQL = `
  select c.*, b.id as batch_id, b.starts_at, b.enrolment_closes_at, b.seat_limit, b.status as batch_status,
         s.id as session_id, s.title as session_title, s.scheduled_start, s.duration_minutes,
         (select count(*)::int from enrolments e where e.batch_id = b.id and e.status = 'active') as seats_taken
    from courses c
    join batches b on b.course_id = c.id
    join live_sessions s on s.batch_id = b.id
   where ($1::boolean is false or c.status = 'published')
   order by b.starts_at desc, s.scheduled_start asc
   limit 1`;

export async function getCurrentCourse(db: Pool | PoolClient, opts: { publishedOnly: boolean }) {
  const { rows } = await db.query(CURRENT_SQL, [opts.publishedOnly]);
  if (!rows[0]) return null;
  const r = rows[0];
  return { course: toPublic(r, r.seats_taken), ids: { course: r.id as string, batch: r.batch_id as string, session: r.session_id as string }, status: r.status as "draft" | "published" };
}

export async function updateCurrentCourse(db: Pool, input: AdminCourseInput, actorId: string) {
  const client = await db.connect();
  try {
    await client.query("begin");
    const current = await getCurrentCourse(client, { publishedOnly: false });
    if (!current) throw new Error("No course exists yet. Run the database migration to seed it.");
    await client.query(
      `update courses set slug=$2, title=$3, subtitle=$4, description=$5, outcomes=$6, syllabus=$7, faqs=$8,
              cover_image_url=$9, price_paise=$10, price_includes_gst=$11, recording_access_days=$12,
              status=$13, updated_at=now()
        where id=$1`,
      [current.ids.course, input.slug, input.title, input.subtitle, input.description,
        JSON.stringify(input.outcomes), JSON.stringify(input.syllabus), JSON.stringify(input.faqs),
        input.coverImageUrl, input.pricePaise, input.priceIncludesGst, input.recordingAccessDays, input.status],
    );
    await client.query(
      `update batches set starts_at=$2, enrolment_closes_at=$3, seat_limit=$4, status=$5, updated_at=now() where id=$1`,
      [current.ids.batch, input.liveSession.scheduledStart, input.batch.enrolmentClosesAt, input.batch.seatLimit, input.batch.status],
    );
    await client.query(
      `update live_sessions set title=$2, scheduled_start=$3, duration_minutes=$4, updated_at=now() where id=$1`,
      [current.ids.session, input.liveSession.title, input.liveSession.scheduledStart, input.liveSession.durationMinutes],
    );
    await client.query(
      `insert into audit_log (actor_id, action, target, before, after) values ($1, 'course.update', $2, $3, $4)`,
      [actorId, `course:${current.ids.course}`, JSON.stringify({ ...current.course, status: current.status }), JSON.stringify(input)],
    );
    await client.query("commit");
  } catch (err) {
    await client.query("rollback");
    throw err;
  } finally {
    client.release();
  }
  return getCurrentCourse(db, { publishedOnly: false });
}
