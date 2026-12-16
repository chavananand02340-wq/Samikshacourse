import { Faqs } from "~/components/Faqs";
import { ButtonLink, Container, Eyebrow } from "~/components/ui";
import { loadCourseForPrerender, useLiveCourse } from "~/lib/course";
import { pageMeta } from "~/lib/site";
import type { Route } from "./+types/faq";

export async function loader() {
  return { course: await loadCourseForPrerender() };
}

export function meta() {
  return pageMeta("Frequently asked questions", "Answers about the live course, payments, recordings and how to join the class.");
}

const general = [
  { q: "How do I pay?", a: "Payments are handled securely by Razorpay. You can pay with UPI, debit or credit card, netbanking or wallets. We never see or store your card details." },
  { q: "How do I sign in?", a: "Enter your email address and we send you a 6-digit code. There is no password to remember." },
  { q: "Can I share my account?", a: "Each enrolment is for one person. The class can be watched on one device at a time, and access is personal to the enrolled student." },
  { q: "Will I get a receipt?", a: "Yes. A receipt is emailed to you as soon as your payment is confirmed, and it is also available in your dashboard." },
];

export default function FaqPage({ loaderData }: Route.ComponentProps) {
  const course = useLiveCourse(loaderData.course);
  return (
    <Container className="py-16 lg:py-20">
      <Eyebrow>FAQ</Eyebrow>
      <h1 className="mt-4 text-4xl sm:text-5xl">Frequently asked questions</h1>
      <div className="mt-12 grid gap-14 lg:grid-cols-2">
        <section>
          <h2 className="mb-2 text-2xl">About the course</h2>
          <Faqs items={course.faqs} />
        </section>
        <section>
          <h2 className="mb-2 text-2xl">Payments and access</h2>
          <Faqs items={general} />
        </section>
      </div>
      <div className="mt-14 rounded-2xl bg-ivory-200/60 p-8 text-center">
        <p className="font-serif text-2xl">Still have a question?</p>
        <ButtonLink to="/contact" variant="secondary" className="mt-5">
          Contact us
        </ButtonLink>
      </div>
    </Container>
  );
}
