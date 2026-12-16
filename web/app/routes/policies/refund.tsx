import { PolicyPage } from "~/components/PolicyPage";
import { pageMeta, site } from "~/lib/site";

export function meta() {
  return pageMeta("Refund and cancellation policy", `Refunds and cancellations for ${site.name} courses.`);
}

// The refund window is an open question in the blueprint. The values below are placeholders.
export default function Refund() {
  return (
    <PolicyPage title="Refund and cancellation policy" updated="[date]">
      <h2>Cancelling your enrolment</h2>
      <ul>
        <li>Cancel up to [7 days] before the class: full refund.</li>
        <li>Cancel between [7 days and 48 hours] before the class: [50%] refund.</li>
        <li>Less than [48 hours] before the class, or after the class has started: no refund.</li>
      </ul>
      <p>
        To cancel, email <a href={`mailto:${site.email}`}>{site.email}</a> from the address you enrolled with, and include your receipt number.
      </p>
      <h2>If we cancel or reschedule</h2>
      <p>
        If we cancel a class, you receive a full refund. If we reschedule it, you may attend the new date or ask for a full refund within [7 days]
        of our notice.
      </p>
      <h2>Payment issues</h2>
      <p>
        If money was debited but your enrolment was not confirmed, it is usually confirmed within a few minutes. If it is not, write to us; any
        payment that does not result in an enrolment is refunded in full.
      </p>
      <h2>How refunds are paid</h2>
      <p>
        Approved refunds are made through Razorpay to the original payment method within [5 to 7] working days. Your bank may take a few more days
        to show it. Once a refund is issued, access to the class and recording ends.
      </p>
    </PolicyPage>
  );
}
