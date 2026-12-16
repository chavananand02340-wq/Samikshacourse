import { PolicyPage } from "~/components/PolicyPage";
import { pageMeta, site } from "~/lib/site";

export function meta() {
  return pageMeta("Privacy policy", `How ${site.name} collects and uses your personal data.`);
}

export default function Privacy() {
  return (
    <PolicyPage title="Privacy policy" updated="[date]">
      <p>
        {site.legalName} (“we”) respects your privacy. This policy explains what personal data we collect, why, and your rights under India’s
        Digital Personal Data Protection Act, 2023.
      </p>
      <h2>What we collect</h2>
      <ul>
        <li>Your name, email address and phone number, when you sign in or enrol.</li>
        <li>Order and payment status from Razorpay. We never receive or store your card, UPI PIN or bank details.</li>
        <li>Questions you post in the live class Q&amp;A.</li>
        <li>Technical data needed to protect paid classes: sign-in sessions, device and browser type, IP address and when you watched.</li>
      </ul>
      <h2>Why we use it</h2>
      <ul>
        <li>To create your account, confirm your enrolment and send receipts, class reminders and announcements.</li>
        <li>To let only enrolled students watch classes and recordings, and to prevent account sharing.</li>
        <li>To answer your messages and provide support.</li>
        <li>To meet legal, tax and accounting obligations.</li>
      </ul>
      <p>We do not sell your personal data, and we do not use it for third-party advertising.</p>
      <h2>Who processes it for us</h2>
      <p>
        We use trusted service providers who process data on our behalf: Razorpay (payments), Cloudflare (website hosting and security), Neon
        (database), Mux (video streaming) and Amazon Web Services (email). Some of these providers may store data outside India, with appropriate
        safeguards.
      </p>
      <h2>Cookies</h2>
      <p>We use one essential cookie to keep you signed in. We do not use advertising cookies.</p>
      <h2>How long we keep it</h2>
      <p>
        Account and enrolment records are kept while your account is active and for as long as tax and accounting law requires. Q&amp;A messages and
        viewing logs are kept for [period].
      </p>
      <h2>Your rights</h2>
      <p>
        You may ask to see, correct or delete your personal data, or withdraw consent, by writing to <a href={`mailto:${site.email}`}>{site.email}</a>.
        We will respond within a reasonable time. If you are not satisfied, you may complain to the Data Protection Board of India.
      </p>
      <h2>Contact</h2>
      <p>
        Grievance officer: [name], <a href={`mailto:${site.email}`}>{site.email}</a>, {site.address}.
      </p>
    </PolicyPage>
  );
}
