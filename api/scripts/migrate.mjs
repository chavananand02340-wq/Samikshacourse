// Applies SQL migrations in api/migrations in order, once each, then seeds
// the launch course if the database has none.
//
//   DATABASE_URL=postgres://... npm run db:migrate -w api
//   DATABASE_URL=... OWNER_EMAIL=samiksha@example.com npm run db:migrate -w api
//
// Use Neon's direct (non-pooled) connection string for migrations.
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const here = dirname(fileURLToPath(import.meta.url));
const migrationsDir = join(here, "..", "migrations");
const seedPath = join(here, "..", "..", "shared", "course-seed.json");

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set.");
  process.exit(1);
}

const client = new pg.Client({ connectionString: url });
await client.connect();

try {
  await client.query(`create table if not exists schema_migrations (
    name text primary key, applied_at timestamptz not null default now())`);
  const { rows } = await client.query("select name from schema_migrations");
  const applied = new Set(rows.map((r) => r.name));

  const files = readdirSync(migrationsDir).filter((f) => f.endsWith(".sql")).sort();
  for (const file of files) {
    if (applied.has(file)) continue;
    const sql = readFileSync(join(migrationsDir, file), "utf8");
    await client.query("begin");
    try {
      await client.query(sql);
      await client.query("insert into schema_migrations(name) values ($1)", [file]);
      await client.query("commit");
      console.log(`applied ${file}`);
    } catch (err) {
      await client.query("rollback");
      throw err;
    }
  }

  const { rows: courses } = await client.query("select count(*)::int as n from courses");
  if (courses[0].n === 0) {
    const seed = JSON.parse(readFileSync(seedPath, "utf8"));
    const c = seed.course;
    await client.query("begin");
    const { rows: [course] } = await client.query(
      `insert into courses (slug, title, subtitle, description, outcomes, syllabus, faqs,
         price_paise, price_includes_gst, recording_access_days, status)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) returning id`,
      [c.slug, c.title, c.subtitle, c.description, JSON.stringify(c.outcomes),
       JSON.stringify(c.syllabus), JSON.stringify(c.faqs), c.pricePaise,
       c.priceIncludesGst, c.recordingAccessDays, c.status],
    );
    const b = seed.batch;
    const { rows: [batch] } = await client.query(
      `insert into batches (course_id, name, starts_at, seat_limit, enrolment_closes_at, status)
       values ($1,$2,$3,$4,$5,$6) returning id`,
      [course.id, b.name, b.startsAt, b.seatLimit, b.enrolmentClosesAt, b.status],
    );
    const s = seed.liveSession;
    await client.query(
      `insert into live_sessions (batch_id, title, scheduled_start, duration_minutes)
       values ($1,$2,$3,$4)`,
      [batch.id, s.title, s.scheduledStart, s.durationMinutes],
    );
    await client.query("commit");
    console.log("seeded launch course");
  }

  if (process.env.OWNER_EMAIL) {
    const email = process.env.OWNER_EMAIL.trim().toLowerCase();
    const res = await client.query("update users set role = 'owner' where email = $1", [email]);
    console.log(res.rowCount ? `promoted ${email} to owner` :
      `${email} has not signed in yet; they become owner on first sign-in if listed in OWNER_EMAILS`);
  }
} finally {
  await client.end();
}
