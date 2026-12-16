import { Link } from "react-router";
import { site, whatsappLink } from "~/lib/site";
import { Wordmark } from "./Header";
import { Container, Divider } from "./ui";

export function Footer() {
  const wa = whatsappLink();
  return (
    <footer className="mt-24 border-t border-brass-300/40 bg-ivory-200/60">
      <Container className="py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Wordmark />
            <p className="mt-4 max-w-xs text-sm text-ink-600">
              Live courses in Vedic astrology and Tarot, taught with patience and care by Samiksha Shinde.
            </p>
          </div>
          <FooterCol title="Learn" links={[["/course", "The course"], ["/live-classes", "How live classes work"], ["/about", "About Samiksha"], ["/faq", "FAQ"]]} />
          <FooterCol title="Policies" links={[["/terms", "Terms of use"], ["/privacy", "Privacy policy"], ["/refund-policy", "Refunds and cancellation"], ["/shipping-policy", "Delivery policy"]]} />
          <div>
            <h3 className="mb-3 font-sans text-xs font-semibold uppercase tracking-[0.2em] text-brass-700">Contact</h3>
            <ul className="space-y-2 text-sm text-ink-700">
              <li>
                <a href={`mailto:${site.email}`} className="hover:text-ink-900">{site.email}</a>
              </li>
              {wa && (
                <li>
                  <a href={wa} target="_blank" rel="noopener noreferrer" className="hover:text-ink-900">WhatsApp us</a>
                </li>
              )}
              <li>
                <Link to="/contact" className="hover:text-ink-900">Contact form</Link>
              </li>
            </ul>
          </div>
        </div>
        <Divider className="my-10" />
        <p className="text-xs text-ink-500">
          © {new Date().getFullYear()} {site.legalName}. Astrology and Tarot are taught for learning and self-reflection; they are not a substitute for medical, legal or financial advice.
        </p>
      </Container>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <h3 className="mb-3 font-sans text-xs font-semibold uppercase tracking-[0.2em] text-brass-700">{title}</h3>
      <ul className="space-y-2 text-sm text-ink-700">
        {links.map(([to, label]) => (
          <li key={to}>
            <Link to={to} className="hover:text-ink-900">{label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
