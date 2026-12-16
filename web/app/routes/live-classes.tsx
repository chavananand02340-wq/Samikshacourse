import { ButtonLink, Container, Eyebrow, SectionHeading } from "~/components/ui";
import { loadCourseForPrerender, useLiveCourse } from "~/lib/course";
import { formatDate, formatTimeRange } from "~/lib/format";
import { pageMeta } from "~/lib/site";
import type { Route } from "./+types/live-classes";

export async function loader() {
  return { course: await loadCourseForPrerender() };
}

export function meta() {
  return pageMeta("How live classes work", "Watch the class inside this website on your phone or laptop. Device and internet tips for a 5-hour live class.");
}

const tips = [
  { title: "Phone or laptop", body: "Any recent Android phone, iPhone, laptop or tablet with an up-to-date Chrome, Safari or Edge browser works. No app to install." },
  { title: "Internet", body: "Home Wi-Fi is best. Mobile data works too; a 5-hour class in standard quality uses roughly 2 to 4 GB." },
  { title: "Battery", body: "Keep your charger close. Five hours of video uses most of a phone battery." },
  { title: "Sound", body: "Earphones help you hear every word, especially in a shared room." },
  { title: "Notebook", body: "Keep a notebook and pen ready. Charts are easier to learn when you draw them yourself." },
  { title: "Questions", body: "Type questions in the panel beside the video. Samiksha answers them at planned pauses." },
];

export default function LiveClasses({ loaderData }: Route.ComponentProps) {
  const course = useLiveCourse(loaderData.course);
  const s = course.liveSession;
  return (
    <>
      <section className="bg-night-900 text-ivory-100">
        <Container className="py-20">
          <Eyebrow className="text-brass-300">Live classes</Eyebrow>
          <h1 className="mt-4 max-w-3xl text-4xl sm:text-5xl">Taught live. Watched right here.</h1>
          <p className="mt-6 max-w-2xl text-lg text-ivory-200/80">
            Every class streams inside this website. Only enrolled students can watch, after signing in. You will never be sent to Zoom, YouTube or
            another app.
          </p>
          <p className="mt-8 text-sm text-ivory-200/90">
            Next class: <span className="font-semibold">{formatDate(s.scheduledStart)}</span>, {formatTimeRange(s.scheduledStart, s.durationMinutes)}
          </p>
        </Container>
      </section>
      <section>
        <Container className="py-20">
          <SectionHeading eyebrow="On the day" title="What to expect" />
          <ol className="prose-academy">
            <li>Sign in and open your dashboard. The Join button opens 30 minutes before the class.</li>
            <li>A short “Class starts soon” screen shows until Samiksha begins.</li>
            <li>The class plays inside the page. Tap full screen on your phone for the best view.</li>
            <li>If your connection drops, the player reconnects by itself. If Samiksha’s connection drops, you will see “We’ll be right back”; stay on the page.</li>
            <li>After the class, the recording appears on your dashboard.</li>
          </ol>
        </Container>
      </section>
      <section className="bg-ivory-200/50">
        <Container className="py-20">
          <SectionHeading eyebrow="Be ready" title="Device and internet tips" />
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {tips.map((t) => (
              <div key={t.title} className="rounded-2xl border border-brass-300/50 bg-ivory-50 p-6">
                <h3 className="text-xl">{t.title}</h3>
                <p className="mt-2 text-sm text-ink-600">{t.body}</p>
              </div>
            ))}
          </div>
          <ButtonLink to="/course" className="mt-12">
            View the course
          </ButtonLink>
        </Container>
      </section>
    </>
  );
}
