import { useState } from "react";
import { Button, Card, Field, Notice, inputClass } from "~/components/ui";
import { authClient, useSessionUser } from "~/lib/auth-client";

export default function Profile() {
  const { user, refetch } = useSessionUser();
  const [status, setStatus] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  if (!user) return null;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const phone = String(f.get("phone") ?? "").trim();
    if (phone && !/^[+0-9 ()-]{7,20}$/.test(phone)) {
      setStatus({ tone: "error", text: "Please enter a valid mobile number." });
      return;
    }
    setBusy(true);
    const { error } = await authClient.updateUser({ name: String(f.get("name") ?? "").trim(), phone } as { name: string });
    setBusy(false);
    setStatus(error ? { tone: "error", text: "Could not save. Please try again." } : { tone: "success", text: "Saved." });
    if (!error) refetch();
  }

  return (
    <Card className="max-w-xl">
      <h2 className="text-2xl">Your details</h2>
      <form onSubmit={onSubmit} className="mt-6 space-y-5">
        <Field label="Email" hint="Your sign-in email. Write to us to change it.">
          <input value={user.email} readOnly className={`${inputClass} bg-ivory-200/60`} />
        </Field>
        <Field label="Name">
          <input name="name" defaultValue={user.name} required maxLength={120} autoComplete="name" className={inputClass} />
        </Field>
        <Field label="Mobile number">
          <input name="phone" type="tel" defaultValue={user.phone ?? ""} maxLength={20} autoComplete="tel" className={inputClass} />
        </Field>
        {status && <Notice tone={status.tone}>{status.text}</Notice>}
        <Button type="submit" disabled={busy}>
          {busy ? "Saving…" : "Save"}
        </Button>
      </form>
    </Card>
  );
}
