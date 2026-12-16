import { ChartGrid } from "~/components/ChartGrid";
import { PortraitFrame } from "~/components/PortraitFrame";
import { ButtonLink, Container, Divider, Eyebrow } from "~/components/ui";
import { pageMeta } from "~/lib/site";

export function meta() {
  return pageMeta("About Samiksha Shinde", "Astrologer and Tarot reader Samiksha Shinde, and how she teaches.");
}

// Copy below is a first draft for Samiksha to revise in her own words (content checklist, phase 0).
const values = [
  { title: "Method before meanings", body: "Students learn how a reading is built, step by step, so they can reason through any chart rather than memorise lists." },
  { title: "Patience over prediction", body: "Astrology is taught as a language for reflection, never as fear. Ethics of reading come first." },
  { title: "Tradition, made clear", body: "Classical Jyotish and Tarot, explained in plain words, with real charts and real spreads." },
];

export default function About() {
  return (
    <>
      <section className="relative overflow-hidden">
        <Container className="grid items-center gap-14 py-16 lg:grid-cols-[0.9fr_1.1fr] lg:py-24">
          <div className="relative mx-auto w-full max-w-xs">
            <ChartGrid className="absolute -inset-8 h-[calc(100%+4rem)] w-[calc(100%+4rem)] text-brass-400/50" animate={false} />
            <PortraitFrame alt="Samiksha Shinde" className="relative" />
          </div>
          <div>
            <Eyebrow>About</Eyebrow>
            <h1 className="mt-4 text-4xl sm:text-5xl">Samiksha Shinde</h1>
            <p className="mt-2 font-serif text-xl italic text-brass-700">Astrologer · Tarot reader · Teacher</p>
            <div className="prose-academy mt-8">
              <p>
                Samiksha Shinde has read charts and cards for people from all walks of life. Over the years, many of them asked the same question:
                “Can you teach me how you do this?”
              </p>
              <p>
                The academy is her answer. It brings the way she works, careful, structured and kind, into live classes that anyone can join from
                home. Each course is taught by Samiksha herself, live, with time for real questions.
              </p>
            </div>
          </div>
        </Container>
      </section>
      <Container>
        <Divider />
      </Container>
      <section>
        <Container className="py-20">
          <Eyebrow>How she teaches</Eyebrow>
          <div className="mt-8 grid gap-10 md:grid-cols-3">
            {values.map((v) => (
              <div key={v.title}>
                <h2 className="text-2xl">{v.title}</h2>
                <p className="mt-3 text-ink-600">{v.body}</p>
              </div>
            ))}
          </div>
          <div className="mt-14">
            <ButtonLink to="/course">See the upcoming course</ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}
