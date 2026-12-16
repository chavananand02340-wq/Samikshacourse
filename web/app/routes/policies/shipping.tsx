import { PolicyPage } from "~/components/PolicyPage";
import { pageMeta, site } from "~/lib/site";

export function meta() {
  return pageMeta("Delivery policy", `How ${site.name} delivers its online courses.`);
}

export default function Shipping() {
  return (
    <PolicyPage title="Shipping and delivery policy" updated="[date]">
      <p>{site.legalName} sells online courses only. Nothing is shipped physically.</p>
      <h2>How the course is delivered</h2>
      <ul>
        <li>As soon as your payment is confirmed, your enrolment is active and a confirmation email is sent to you.</li>
        <li>The live class is delivered online, inside this website, on the date and time shown on the course page.</li>
        <li>The recording is made available in your dashboard after the class, for the access period shown on the course page.</li>
      </ul>
      <h2>If you do not receive access</h2>
      <p>
        If you have paid but cannot see the course in your dashboard within 30 minutes, email <a href={`mailto:${site.email}`}>{site.email}</a> with
        your receipt number and we will help you.
      </p>
    </PolicyPage>
  );
}
