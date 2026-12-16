import { useEffect, useState } from "react";
import { ButtonLink, Card, Notice } from "~/components/ui";
import { api } from "~/lib/api";
import type { PublicCourse } from "~/lib/course";
import { formatDate, formatINR, formatTimeRange } from "~/lib/format";

type Overview = {
  course: (PublicCourse & { status: "draft" | "published" }) | null;
  stats: { activeEnrolments: number; revenuePaise: number; students: number };
};
type Audit = { id: string; action: string; target: string; created_at: string; actor_email: string | null };

export default function AdminOverview() {
  const [data, setData] = useState<Overview | null>(null);
  const [audit, setAudit] = useState<Audit[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Overview>("/admin/overview").then(setData).catch((e) => setError(e.message));
    api<Audit[]>("/admin/audit").then(setAudit).catch(() => {});
  }, []);

  if (error) return <Notice tone="error">{error}</Notice>;
  if (!data) return <p className="text-ink-500">Loading…</p>;
  const c = data.course;

  return (
    <div className="max-w-5xl">
      <h1 className="text-3xl">Overview</h1>
      <div className="mt-8 grid gap-5 sm:grid-cols-3">
        {[
          ["Enrolled students", String(data.stats.activeEnrolments)],
          ["Revenue", formatINR(data.stats.revenuePaise)],
          ["Seats left", c?.batch.seatsLeft != null ? String(c.batch.seatsLeft) : "–"],
        ].map(([k, v]) => (
          <Card key={k} className="p-5 sm:p-6">
            <p className="text-xs uppercase tracking-[0.15em] text-ink-500">{k}</p>
            <p className="mt-2 font-serif text-3xl">{v}</p>
          </Card>
        ))}
      </div>
      {c && (
        <Card className="mt-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.15em] text-ink-500">Course</p>
              <h2 className="mt-1 text-2xl">{c.title}</h2>
              <p className="mt-2 text-sm text-ink-600">
                {formatDate(c.liveSession.scheduledStart)} · {formatTimeRange(c.liveSession.scheduledStart, c.liveSession.durationMinutes)}
              </p>
              <p className="mt-1 text-sm text-ink-600">
                {formatINR(c.pricePaise)} · Course {c.status} · Enrolment {c.batch.status}
              </p>
            </div>
            <ButtonLink to="/admin/course" variant="secondary">
              Edit course and class
            </ButtonLink>
          </div>
        </Card>
      )}
      <Card className="mt-8">
        <h2 className="text-xl">Recent changes</h2>
        {audit.length === 0 ? (
          <p className="mt-2 text-sm text-ink-500">No changes yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-brass-300/40 text-sm">
            {audit.slice(0, 10).map((a) => (
              <li key={a.id} className="flex justify-between gap-4 py-2">
                <span>
                  {a.action === "course.update" ? "Course and class updated" : a.action}
                  <span className="text-ink-500"> by {a.actor_email ?? "unknown"}</span>
                </span>
                <time className="shrink-0 text-ink-500">{new Date(a.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</time>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
