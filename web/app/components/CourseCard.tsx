import { enrolmentState, type PublicCourse } from "~/lib/course";
import { formatDate, formatDuration, formatINR, formatTimeRange } from "~/lib/format";
import { Countdown } from "./Countdown";
import { ButtonLink, Card, cx } from "./ui";

export function EnrolButton({ course, className, size = "md" }: { course: PublicCourse; className?: string; size?: "sm" | "md" }) {
  const state = enrolmentState(course);
  if (state === "open")
    return (
      <ButtonLink to="/checkout" size={size} className={className}>
        Enrol for {formatINR(course.pricePaise)}
      </ButtonLink>
    );
  const label = state === "full" ? "This class is full" : state === "closed" ? "Enrolment has closed" : "Enrolment opens soon";
  return (
    <span className={cx("inline-flex items-center justify-center rounded-full bg-ivory-300", size === "sm" ? "min-h-10 px-4 text-sm" : "min-h-12 px-6 text-[0.95rem]", " font-medium text-ink-600", className)}>
      {label}
    </span>
  );
}

export function CourseCard({ course, id }: { course: PublicCourse; id?: string }) {
  const s = course.liveSession;
  const rows: [string, string][] = [
    ["Date", formatDate(s.scheduledStart)],
    ["Time", formatTimeRange(s.scheduledStart, s.durationMinutes)],
    ["Length", `${formatDuration(s.durationMinutes)}, one continuous live class`],
    ["Where", "Inside this website, on phone or laptop"],
    ["Questions", "Text Q&A beside the video"],
    ["Recording", course.recordingAccessDays ? `Available for ${course.recordingAccessDays} days after class` : "Not included"],
  ];
  return (
    <Card id={id} className="scroll-mt-28 shadow-[0_30px_60px_-40px_rgb(20_27_43/0.35)]">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brass-700">Next live class</p>
      <h3 className="mt-2 text-2xl">{course.title}</h3>
      <dl className="mt-6 divide-y divide-brass-300/40 text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="flex gap-4 py-2.5">
            <dt className="w-24 shrink-0 text-ink-500">{k}</dt>
            <dd className="text-ink-800">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-6 flex items-end justify-between gap-4">
        <div>
          <p className="font-serif text-4xl">{formatINR(course.pricePaise)}</p>
          <p className="text-xs text-ink-500">{course.priceIncludesGst ? "Inclusive of GST" : "Plus GST"}</p>
        </div>
        {course.batch.seatsLeft !== null && course.batch.seatsLeft <= 20 && course.batch.seatsLeft > 0 && (
          <p className="text-sm font-medium text-sindoor-600">{course.batch.seatsLeft} seats left</p>
        )}
      </div>
      <EnrolButton course={course} className="mt-6 w-full" />
      <Countdown to={s.scheduledStart} className="mt-6 flex justify-center text-ink-800" />
    </Card>
  );
}

// Mobile-only bar that keeps price and Enrol in reach on the course page.
export function StickyEnrolBar({ course }: { course: PublicCourse }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-brass-300/60 bg-ivory-50/95 px-5 py-3 backdrop-blur lg:hidden">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="font-serif text-xl leading-none">{formatINR(course.pricePaise)}</p>
          <p className="mt-1 text-xs text-ink-500">{formatDate(course.liveSession.scheduledStart)}</p>
        </div>
        <EnrolButton course={course} size="sm" />
      </div>
    </div>
  );
}
