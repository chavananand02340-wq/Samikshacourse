import { useCallback, useState } from "react";
import { authClient } from "~/lib/auth-client";
import { Turnstile } from "./Turnstile";
import { Button, Field, Notice, inputClass } from "./ui";

// Email one-time-code sign in. New students are created on first sign in,
// so nobody has to register before deciding to buy.
export function EmailCodeSignIn({ onSignedIn, askProfile = true }: { onSignedIn: () => void; askProfile?: boolean }) {
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [token, setToken] = useState("");
  const onToken = useCallback((t: string) => setToken(t), []);

  async function sendCode(e?: React.FormEvent) {
    e?.preventDefault();
    setError("");
    setInfo("");
    setBusy(true);
    const { error } = await authClient.emailOtp.sendVerificationOtp({
      email: email.trim().toLowerCase(),
      type: "sign-in",
      fetchOptions: token ? { headers: { "x-captcha-response": token } } : undefined,
    });
    setBusy(false);
    if (error) {
      setError(error.status === 429 ? "Too many attempts. Please wait a minute and try again." : (error.message ?? "Could not send the code."));
      return;
    }
    setStep("code");
    setInfo(`We sent a 6-digit code to ${email.trim()}. It expires in 10 minutes.`);
  }

  async function verify(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const f = new FormData(e.currentTarget);
    setBusy(true);
    const name = String(f.get("name") ?? "").trim();
    const phone = String(f.get("phone") ?? "").trim();
    const { error } = await authClient.signIn.emailOtp({
      email: email.trim().toLowerCase(),
      otp: String(f.get("otp") ?? "").trim(),
      ...(name ? { name } : {}),
      ...(phone ? { phone } : {}),
    } as { email: string; otp: string });
    setBusy(false);
    if (error) {
      setError(error.status === 429 ? "Too many attempts. Please wait a minute and try again." : "That code did not work. Check it, or ask for a new one.");
      return;
    }
    onSignedIn();
  }

  if (step === "email") {
    return (
      <form onSubmit={sendCode} className="space-y-5">
        <Field label="Email address" hint="We will email you a one-time code. No password needed.">
          <input
            type="email"
            required
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
            placeholder="you@example.com"
          />
        </Field>
        <Turnstile onToken={onToken} />
        {error && <Notice tone="error">{error}</Notice>}
        <Button type="submit" disabled={busy} className="w-full">
          {busy ? "Sending…" : "Email me a code"}
        </Button>
      </form>
    );
  }

  return (
    <form onSubmit={verify} className="space-y-5">
      {info && <Notice>{info}</Notice>}
      <Field label="6-digit code">
        <input
          name="otp"
          required
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]{6}"
          maxLength={6}
          className={`${inputClass} text-center font-serif text-2xl tracking-[0.5em]`}
          autoFocus
        />
      </Field>
      {askProfile && (
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Your name" hint="For new students">
            <input name="name" autoComplete="name" maxLength={120} className={inputClass} />
          </Field>
          <Field label="Mobile number" hint="For class updates">
            <input name="phone" type="tel" autoComplete="tel" inputMode="tel" maxLength={20} className={inputClass} />
          </Field>
        </div>
      )}
      {error && <Notice tone="error">{error}</Notice>}
      <Button type="submit" disabled={busy} className="w-full">
        {busy ? "Checking…" : "Sign in"}
      </Button>
      <div className="flex justify-between text-sm">
        <button type="button" className="text-ink-600 underline underline-offset-4" onClick={() => setStep("email")}>
          Use a different email
        </button>
        <button type="button" className="text-ink-600 underline underline-offset-4" onClick={() => sendCode()} disabled={busy}>
          Send a new code
        </button>
      </div>
    </form>
  );
}
