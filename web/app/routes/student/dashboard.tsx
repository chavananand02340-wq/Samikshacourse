import { useEffect, useState } from "react";
import { Countdown } from "~/components/Countdown";
import { ButtonLink, Card, Notice } from "~/components/ui";
import { api } from "~/lib/api";
import type { PublicCourse } from "~/lib/course";
import { formatDate, formatTimeRange } from "~/lib/format";

type Me = {
  enrolments: { id: string; status: string; batchId: string; startsAt: string; courseTitle: string; accessUntil: string | null }[];
};

export default function Dashboard() {
  const [me, setMe] = useState<Me | null>(null);
  const [course, setCourse] = useState<PublicCourse | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api<Me>("/me"), api<PublicCourse>("/public/course").catch(() => null)])
      .then(([m, c]) => {
        setMe(m);
        setCourse(c);
      })
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <Notice tone="error">{error}</Notice>;
  if (!me) return <p className="text-ink-500">Loading your classroom…</p>;

  const active = me.enrolments.find((e) => e.status === "active" && (!course || e.batchId === course.batch.id));

  return (
    <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
      <Card className="bg-night-900 text-ivory-100 border-night-800">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brass-300">Your next class</p>
        {course ? (
          <>
            <h2 className="mt-3 text-3xl">{course.title}</h2>
            <p className="mt-3 text-ivory-200/80">
              {formatDate(course.liveSession.scheduledStart)}
              <br />
              {formatTimeRange(course.liveSession.scheduledStart, course.liveSession.durationMinutes)}
            </p>
            <Countdown to={course.liveSession.scheduledStart} className="mt-8 text-ivory-50" />
            {active ? (
              <div className="mt-8">
                <span className="inline-flex min-h-12 items-center rounded-full bg-ivory-50/10 px-6 text-sm text-ivory-100">
                  Join opens 30 minutes before class
                </span>
              </div>
            ) : (
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <ButtonLink to="/course#enrol">Enrol in this class</ButtonLink>
                <span className="text-sm text-ivory-200/70">You are not enrolled yet.</span>
              </div>
            )}
          </>
        ) : (
          <p className="mt-3 text-ivory-200/80">No class is scheduled right now. We will email you when the next one opens.</p>
        )}
      </Card>
      <div className="space-y-8">
        <Card>
          <h3 className="text-xl">Announcements</h3>
          <p className="mt-2 text-sm text-ink-600">Notes from Samiksha about the class will appear here.</p>
        </Card>
        <Card>
          <h3 className="text-xl">Before the class</h3>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-ink-600">
            <li>Keep your phone or laptop charged, or plugged in.</li>
            <li>Use home Wi-Fi if you can.</li>
            <li>Keep a notebook and pen ready.</li>
          </ul>
          <ButtonLink to="/live-classes" variant="ghost" className="mt-3">
            More tips
          </ButtonLink>
        </Card>
      </div>
    </div>
  );
}
