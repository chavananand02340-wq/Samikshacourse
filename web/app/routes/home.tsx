import { ChartGrid } from "~/components/ChartGrid";
import { CourseCard } from "~/components/CourseCard";
import { PortraitFrame } from "~/components/PortraitFrame";
import { ButtonLink, Container, Divider, Eyebrow, SectionHeading } from "~/components/ui";
import { loadCourseForPrerender, useLiveCourse } from "~/lib/course";
import { formatDate, formatDuration, formatTimeRange } from "~/lib/format";
import { pageMeta, site } from "~/lib/site";
import type { Route } from "./+types/home";

export async function loader() {
  return { course: await loadCourseForPrerender() };
}

export function meta({ loaderData }: Route.MetaArgs) {
  return pageMeta(
    site.name,
    `Live courses in Vedic astrology and Tarot with Samiksha Shinde. Next class: ${loaderData?.course.title ?? "Foundations of Vedic Astrology"}.`,
  );
}

const steps = [
  { title: "Enrol in minutes", body: "Pay securely with UPI, card or netbanking. Your seat and receipt arrive by email." },
  { title: "Your classroom is ready", body: "Your dashboard shows the class date, a countdown and announcements from Samiksha." },
  { title: "Join from this website", body: "Press Join on the day. The class plays right here, on your phone or laptop. Nothing to install." },
  { title: "Ask, listen, revisit", body: "Type questions beside the video. After class, watch the recording for the access period." },
];

export default function Home({ loaderData }: Route.ComponentProps) {
  const course = useLiveCourse(loaderData.course);
  const s = course.liveSession;
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <Container className="grid items-center gap-14 pb-20 pt-14 lg:grid-cols-[1.1fr_0.9fr] lg:pb-28 lg:pt-20">
          <div className="rise-in">
            <Eyebrow>Live course · Vedic astrology</Eyebrow>
            <h1 className="mt-5 text-[2.6rem] leading-[1.08] sm:text-6xl">
              Learn to read a chart <em className="text-brass-700">slowly, and well.</em>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-ink-600">
              A one-day live intensive with Samiksha Shinde. {formatDuration(s.durationMinutes)} of patient teaching, the twelve houses to the nine
              grahas, with time for your questions.
            </p>
            <p className="mt-6 text-sm text-ink-700">
              <span className="font-semibold">{formatDate(s.scheduledStart)}</span>
              <span className="mx-2 text-brass-400">·</span>
              {formatTimeRange(s.scheduledStart, s.durationMinutes)}
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <ButtonLink to="/course#enrol">Reserve your seat</ButtonLink>
              <ButtonLink to="/course" variant="secondary">
                See the syllabus
              </ButtonLink>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-sm lg:max-w-md">
            <ChartGrid className="absolute -inset-10 h-[calc(100%+5rem)] w-[calc(100%+5rem)] text-brass-400/70" />
            <PortraitFrame alt="Samiksha Shinde" className="relative mx-auto w-3/4" />
          </div>
        </Container>
      </section>

      {/* At a glance */}
      <section className="border-y border-brass-300/40 bg-ivory-50/60">
        <Container className="grid grid-cols-2 gap-6 py-8 text-center sm:grid-cols-4">
          {[
            ["One day", "a complete foundation"],
            [formatDuration(s.durationMinutes), "taught live"],
            ["Text Q&A", "beside the video"],
            [course.recordingAccessDays ? `${course.recordingAccessDays} days` : "Live only", "recording access"],
          ].map(([a, b]) => (
            <div key={a}>
              <p className="font-serif text-2xl">{a}</p>
              <p className="text-xs uppercase tracking-[0.15em] text-ink-500">{b}</p>
            </div>
          ))}
        </Container>
      </section>

      {/* Outcomes */}
      <section>
        <Container className="py-24">
          <SectionHeading eyebrow="What you will learn" title="A clear foundation you can build on for years" />
          <ol className="grid gap-x-12 gap-y-8 md:grid-cols-2">
            {course.outcomes.map((o, i) => (
              <li key={o} className="flex gap-5">
                <span className="font-serif text-3xl leading-none text-saffron-500">{String(i + 1).padStart(2, "0")}</span>
                <p className="pt-1 text-ink-700">{o}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* About teaser */}
      <section className="bg-ivory-200/50">
        <Container className="grid items-center gap-12 py-24 md:grid-cols-[0.8fr_1.2fr]">
          <PortraitFrame alt="Samiksha Shinde teaching" className="mx-auto w-2/3 max-w-xs md:w-full" />
          <div>
            <Eyebrow>Your teacher</Eyebrow>
            <h2 className="mt-3 text-3xl sm:text-4xl">Samiksha Shinde</h2>
            <blockquote className="mt-6 border-l-2 border-saffron-500 pl-6 font-serif text-xl italic text-ink-700">
              “A chart is not a verdict. It is a map, and anyone who is patient can learn to read it.”
            </blockquote>
            <p className="mt-6 text-ink-600">
              Samiksha has spent years reading charts and cards for clients across India. In her classes she teaches the method, not just the
              meanings, so students can keep learning on their own.
            </p>
            <ButtonLink to="/about" variant="ghost" className="mt-6">
              Read Samiksha’s story
            </ButtonLink>
          </div>
        </Container>
      </section>

      {/* How the live class works: the one night-sky section */}
      <section className="bg-night-900 text-ivory-100">
        <Container className="py-24">
          <Eyebrow className="text-brass-300">How the live class works</Eyebrow>
          <h2 className="mt-3 max-w-2xl text-3xl sm:text-4xl">You never leave this website. No Zoom links, no apps.</h2>
          <ol className="mt-14 grid gap-10 md:grid-cols-4">
            {steps.map((st, i) => (
              <li key={st.title}>
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-brass-400/60 font-serif text-brass-300">{i + 1}</span>
                <h3 className="mt-5 text-xl">{st.title}</h3>
                <p className="mt-2 text-sm text-ivory-200/75">{st.body}</p>
              </li>
            ))}
          </ol>
          <ButtonLink to="/live-classes" variant="ghost" className="mt-12 text-ivory-100">
            Device and internet tips
          </ButtonLink>
        </Container>
      </section>

      {/* Enrol */}
      <section>
        <Container className="grid items-start gap-12 py-24 lg:grid-cols-[1fr_26rem]">
          <div>
            <SectionHeading eyebrow="The course" title={course.title} intro={course.description} />
            <ul className="space-y-4">
              {course.syllabus.map((m) => (
                <li key={m.title} className="border-b border-brass-300/40 pb-4">
                  <p className="font-serif text-lg">{m.title}</p>
                  <p className="text-sm text-ink-600">{m.summary}</p>
                </li>
              ))}
            </ul>
          </div>
          <CourseCard course={course} />
        </Container>
      </section>

      <Container>
        <Divider />
      </Container>

      {/* FAQ teaser */}
      <section>
        <Container className="py-20">
          <SectionHeading eyebrow="Questions" title="Before you enrol" center />
          <div className="mx-auto max-w-3xl">
            {course.faqs.slice(0, 3).map((f) => (
              <details key={f.q} className="group border-b border-brass-300/50 py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-serif text-lg">
                  {f.q}
                  <span className="text-saffron-500 transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                </summary>
                <p className="mt-3 text-ink-600">{f.a}</p>
              </details>
            ))}
            <div className="mt-8 text-center">
              <ButtonLink to="/faq" variant="ghost">
                All questions
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
