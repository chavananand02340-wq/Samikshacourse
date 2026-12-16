import { useCallback, useState } from "react";
import { Turnstile } from "~/components/Turnstile";
import { Button, Container, Eyebrow, Field, Notice, inputClass } from "~/components/ui";
import { api, ApiError } from "~/lib/api";
import { pageMeta, site, whatsappLink } from "~/lib/site";

export function meta() {
  return pageMeta("Contact", "Questions about the course or your enrolment? Write to us or message us on WhatsApp.");
}

export default function Contact() {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");
  const [token, setToken] = useState("");
  const onToken = useCallback((t: string) => setToken(t), []);
  const wa = whatsappLink();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const f = new FormData(e.currentTarget);
    setState("sending");
    try {
      await api("/public/contact", {
        method: "POST",
        json: {
          name: f.get("name"),
          email: f.get("email"),
          phone: f.get("phone"),
          message: f.get("message"),
          website: f.get("website") || undefined,
          turnstileToken: token || undefined,
        },
      });
      setState("sent");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not send. Please try again.");
      setState("idle");
    }
  }

  return (
    <Container className="grid gap-14 py-16 lg:grid-cols-[0.9fr_1.1fr] lg:py-20">
      <div>
        <Eyebrow>Contact</Eyebrow>
        <h1 className="mt-4 text-4xl sm:text-5xl">We would love to hear from you</h1>
        <p className="mt-6 text-ink-600">Questions about the course, payments or your access? Send a message and we will reply by email, usually within a day.</p>
        <ul className="mt-10 space-y-5">
          <li>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brass-700">Email</p>
            <a href={`mailto:${site.email}`} className="font-serif text-xl hover:text-brass-700">{site.email}</a>
          </li>
          {wa && (
            <li>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brass-700">WhatsApp</p>
              <a href={wa} target="_blank" rel="noopener noreferrer" className="font-serif text-xl hover:text-brass-700">Message us on WhatsApp</a>
            </li>
          )}
        </ul>
      </div>
      <div className="rounded-2xl border border-brass-300/60 bg-ivory-50 p-6 sm:p-10">
        {state === "sent" ? (
          <div className="py-10 text-center">
            <p className="font-serif text-3xl">Thank you</p>
            <p className="mt-3 text-ink-600">Your message has reached us. We will reply to your email soon.</p>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-5" noValidate={false}>
            <Field label="Your name">
              <input name="name" required minLength={2} maxLength={120} autoComplete="name" className={inputClass} />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Email">
                <input name="email" type="email" required maxLength={200} autoComplete="email" className={inputClass} />
              </Field>
              <Field label="Phone (optional)">
                <input name="phone" type="tel" maxLength={20} autoComplete="tel" inputMode="tel" className={inputClass} />
              </Field>
            </div>
            <Field label="Message">
              <textarea name="message" required minLength={10} maxLength={3000} rows={5} className={inputClass} />
            </Field>
            {/* Honeypot for bots; hidden from people and screen readers. */}
            <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
            <Turnstile onToken={onToken} />
            {error && <Notice tone="error">{error}</Notice>}
            <Button type="submit" disabled={state === "sending"} className="w-full sm:w-auto">
              {state === "sending" ? "Sending…" : "Send message"}
            </Button>
          </form>
        )}
      </div>
    </Container>
  );
}
