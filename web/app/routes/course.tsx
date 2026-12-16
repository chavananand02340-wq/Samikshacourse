import { CourseCard, StickyEnrolBar } from "~/components/CourseCard";
import { Faqs } from "~/components/Faqs";
import { PortraitFrame } from "~/components/PortraitFrame";
import { ButtonLink, Container, Divider, Eyebrow, SectionHeading } from "~/components/ui";
import { loadCourseForPrerender, useLiveCourse } from "~/lib/course";
import { formatDate, formatDuration, formatTimeRange } from "~/lib/format";
import { pageMeta } from "~/lib/site";
import type { Route } from "./+types/course";

export async function loader() {
  return { course: await loadCourseForPrerender() };
}

export function meta({ loaderData }: Route.MetaArgs) {
  const c = loaderData?.course;
  return pageMeta(c?.title ?? "The course", c ? `${c.subtitle}. ${formatDate(c.liveSession.scheduledStart)}, live online.` : "");
}

export default function CoursePage({ loaderData }: Route.ComponentProps) {
  const course = useLiveCourse(loaderData.course);
  const s = course.liveSession;
  return (
    <div className="pb-24 lg:pb-0">
      <section className="border-b border-brass-300/40">
        <Container className="py-16 lg:py-20">
          <Eyebrow>Live course · One day</Eyebrow>
          <h1 className="mt-4 max-w-3xl text-4xl sm:text-5xl">{course.title}</h1>
          <p className="mt-4 max-w-2xl text-lg text-ink-600">{course.subtitle}</p>
          <p className="mt-6 text-sm text-ink-700">
            <span className="font-semibold">{formatDate(s.scheduledStart)}</span>
            <span className="mx-2 text-brass-400">·</span>
            {formatTimeRange(s.scheduledStart, s.durationMinutes)}
            <span className="mx-2 text-brass-400">·</span>
            {formatDuration(s.durationMinutes)} live
          </p>
        </Container>
      </section>

      <Container className="grid items-start gap-14 py-16 lg:grid-cols-[1fr_26rem]">
        <div className="min-w-0">
          <section>
            <SectionHeading eyebrow="About this course" title="What this day is for" />
            <p className="prose-academy whitespace-pre-line text-ink-700">{course.description}</p>
          </section>

          <section className="mt-16">
            <SectionHeading eyebrow="Outcomes" title="By the end of the class you will" />
            <ul className="space-y-4">
              {course.outcomes.map((o) => (
                <li key={o} className="flex gap-4">
                  <svg className="mt-1.5 h-4 w-4 shrink-0 text-saffron-500" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                    <path d="M8 1L15 8L8 15L1 8Z" />
                  </svg>
                  <span className="text-ink-700">{o}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-16">
            <SectionHeading eyebrow="Syllabus" title="How the day unfolds" intro="The class runs as one continuous live session with short planned breaks. Samiksha answers questions at the end of each part." />
            <ol className="relative space-y-8 border-l border-brass-300/70 pl-8">
              {course.syllabus.map((m, i) => (
                <li key={m.title} className="relative">
                  <span className="absolute -left-[2.6rem] top-0 flex h-5 w-5 items-center justify-center rounded-full border border-brass-400 bg-ivory-100 text-[0.65rem] font-semibold text-brass-700">
                    {i + 1}
                  </span>
                  <h3 className="text-xl">{m.title}</h3>
                  <p className="mt-1 text-ink-600">{m.summary}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="mt-16 grid items-center gap-10 rounded-2xl bg-ivory-200/60 p-8 sm:grid-cols-[10rem_1fr]">
            <PortraitFrame alt="Samiksha Shinde" className="mx-auto w-32 sm:w-full" />
            <div>
              <Eyebrow>Your teacher</Eyebrow>
              <h3 className="mt-2 text-2xl">Samiksha Shinde</h3>
              <p className="mt-3 text-ink-600">Astrologer and Tarot reader. She teaches the method behind a reading, so you can keep learning long after the class.</p>
              <ButtonLink to="/about" variant="ghost" className="mt-3">
                About Samiksha
              </ButtonLink>
            </div>
          </section>

          <section className="mt-16">
            <SectionHeading eyebrow="Watching the class" title="Live, inside this website" />
            <p className="prose-academy text-ink-700">
              On the day, open your dashboard and press Join. The class plays right here, full screen on your phone or laptop, with a question
              panel beside the video. You will not be sent to Zoom, YouTube or any other app. If your internet drops, the player reconnects by
              itself.
            </p>
            <ButtonLink to="/live-classes" variant="ghost" className="mt-2">
              Device and internet tips
            </ButtonLink>
          </section>

          <section className="mt-16">
            <SectionHeading eyebrow="Questions" title="Frequently asked" />
            <Faqs items={course.faqs} />
            <p className="mt-6 text-sm text-ink-500">
              Refunds follow our <a className="underline" href="/refund-policy">refund and cancellation policy</a>.
            </p>
          </section>
        </div>

        <aside className="lg:sticky lg:top-28">
          <CourseCard course={course} id="enrol" />
        </aside>
      </Container>

      <Container>
        <Divider />
      </Container>
      <StickyEnrolBar course={course} />
    </div>
  );
}
