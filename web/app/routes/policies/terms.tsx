import { PolicyPage } from "~/components/PolicyPage";
import { pageMeta, site } from "~/lib/site";

export function meta() {
  return pageMeta("Terms of use", `Terms of use for ${site.name}.`);
}

export default function Terms() {
  return (
    <PolicyPage title="Terms of use" updated="[date]">
      <p>
        This website is operated by {site.legalName}, {site.address} (“we”, “us”). By using the website or enrolling in a course you agree to these
        terms.
      </p>
      <h2>Courses and enrolment</h2>
      <p>
        A course is a live online class taught by Samiksha Shinde on the date and time shown on the course page, together with access to its
        recording for the period stated there. Your enrolment is confirmed only after your payment is verified, and you receive a confirmation
        email.
      </p>
      <h2>Your account</h2>
      <ul>
        <li>Your enrolment is personal. Do not share your account, sign-in codes or class access with anyone.</li>
        <li>The live class can be watched on one device at a time.</li>
        <li>We may suspend access if an account is shared, resold or used to record and distribute class content.</li>
      </ul>
      <h2>Class content</h2>
      <p>
        All class videos, recordings, notes and materials belong to {site.legalName} and are for your personal learning only. Recording, copying,
        sharing or publishing them, in whole or in part, is not permitted.
      </p>
      <h2>Conduct in the live Q&amp;A</h2>
      <p>Please be respectful. We may hide messages or mute participants who post spam, links, abuse or unrelated promotion.</p>
      <h2>Nature of the teaching</h2>
      <p>
        Astrology and Tarot are taught for learning and self-reflection. Nothing in a class is medical, legal, financial or psychological advice.
      </p>
      <h2>Changes to a class</h2>
      <p>
        If we must reschedule a class, we will inform you by email and you may attend the new date or ask for a refund under our refund policy.
      </p>
      <h2>Liability</h2>
      <p>
        We work hard to keep the website and live classes available, but cannot guarantee uninterrupted service, especially where a problem lies
        with your device or internet connection. Our total liability for any claim is limited to the fee you paid for the course concerned.
      </p>
      <h2>Governing law</h2>
      <p>These terms are governed by the laws of India. Courts at [city] have jurisdiction.</p>
      <h2>Contact</h2>
      <p>
        Questions about these terms: <a href={`mailto:${site.email}`}>{site.email}</a>.
      </p>
    </PolicyPage>
  );
}
