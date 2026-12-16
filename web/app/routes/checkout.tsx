import { useEffect, useState } from "react";
import { EmailCodeSignIn } from "~/components/EmailCodeSignIn";
import { ButtonLink, Card, Container, Eyebrow, Notice } from "~/components/ui";
import { useSessionUser } from "~/lib/auth-client";
import { enrolmentState, type PublicCourse } from "~/lib/course";
import { api } from "~/lib/api";
import { formatDate, formatINR, formatTimeRange } from "~/lib/format";
import { pageMeta } from "~/lib/site";

export function meta() {
  return [...pageMeta("Checkout", "Enrol in the live course."), { name: "robots", content: "noindex" }];
}

// Phase 1: identity step and order summary. Razorpay payment is added in Phase 2
// (server-created orders, signature and webhook verification, enrolment).
export default function Checkout() {
  const { user, isPending, refetch } = useSessionUser();
  const [course, setCourse] = useState<PublicCourse | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<PublicCourse>("/public/course").then(setCourse).catch((e) => setError(e.message));
  }, []);

  return (
    <Container className="grid items-start gap-12 py-14 lg:grid-cols-[1fr_24rem] lg:py-20">
      <div className="max-w-xl">
        <Eyebrow>Checkout</Eyebrow>
        <h1 className="mt-4 text-4xl">Reserve your seat</h1>
        <ol className="mt-8 flex gap-6 text-sm">
          <li className={user ? "text-ink-500 line-through" : "font-semibold"}>1. Your details</li>
          <li className={user ? "font-semibold" : "text-ink-500"}>2. Payment</li>
        </ol>
        <div className="mt-10">
          {isPending ? null : !user ? (
            <EmailCodeSignIn onSignedIn={() => refetch()} />
          ) : (
            <div className="space-y-6">
              <Notice tone="success">
                Signed in as <strong>{user.email}</strong>.
              </Notice>
              <Notice>
                Online payment opens shortly. We are completing payment setup with Razorpay. You will be able to pay by UPI, card, netbanking or wallet
                right here.
              </Notice>
              <ButtonLink to="/dashboard" variant="secondary">
                Go to my classroom
              </ButtonLink>
            </div>
          )}
        </div>
      </div>
      <aside>
        {error && <Notice tone="error">{error}</Notice>}
        {course && (
          <Card>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brass-700">Order summary</p>
            <h2 className="mt-2 text-2xl">{course.title}</h2>
            <p className="mt-3 text-sm text-ink-600">
              {formatDate(course.liveSession.scheduledStart)}
              <br />
              {formatTimeRange(course.liveSession.scheduledStart, course.liveSession.durationMinutes)}
            </p>
            <div className="mt-6 flex items-baseline justify-between border-t border-brass-300/50 pt-4">
              <span className="text-ink-600">Total</span>
              <span className="font-serif text-3xl">{formatINR(course.pricePaise)}</span>
            </div>
            <p className="text-right text-xs text-ink-500">{course.priceIncludesGst ? "Inclusive of GST" : "Plus GST"}</p>
            {enrolmentState(course) !== "open" && (
              <div className="mt-4">
                <Notice tone="error">Enrolment for this class is not open.</Notice>
              </div>
            )}
          </Card>
        )}
      </aside>
    </Container>
  );
}
