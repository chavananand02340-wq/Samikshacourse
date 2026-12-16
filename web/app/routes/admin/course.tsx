import { useEffect, useState } from "react";
import { Button, Card, Field, Notice, cx, inputClass } from "~/components/ui";
import { api, ApiError } from "~/lib/api";
import type { PublicCourse } from "~/lib/course";
import { istInputToIso, isoToIstInput } from "~/lib/format";
import type { AdminCourseInput } from "../../../../shared/types";

type Loaded = PublicCourse & { status: "draft" | "published" };

// Form state keeps the inputs as the admin types them (rupees, IST date-times).
type FormState = {
  title: string;
  slug: string;
  subtitle: string;
  description: string;
  coverImageUrl: string;
  outcomes: string;
  syllabus: { title: string; summary: string }[];
  faqs: { q: string; a: string }[];
  priceRupees: string;
  priceIncludesGst: boolean;
  recordingAccessDays: string;
  status: "draft" | "published";
  sessionTitle: string;
  scheduledStart: string;
  durationMinutes: string;
  enrolmentClosesAt: string;
  seatLimit: string;
  batchStatus: "draft" | "open" | "closed" | "completed";
};

function toForm(c: Loaded): FormState {
  return {
    title: c.title,
    slug: c.slug,
    subtitle: c.subtitle,
    description: c.description,
    coverImageUrl: c.coverImageUrl ?? "",
    outcomes: c.outcomes.join("\n"),
    syllabus: c.syllabus,
    faqs: c.faqs,
    priceRupees: String(c.pricePaise / 100),
    priceIncludesGst: c.priceIncludesGst,
    recordingAccessDays: String(c.recordingAccessDays),
    status: c.status,
    sessionTitle: c.liveSession.title,
    scheduledStart: isoToIstInput(c.liveSession.scheduledStart),
    durationMinutes: String(c.liveSession.durationMinutes),
    enrolmentClosesAt: isoToIstInput(c.batch.enrolmentClosesAt),
    seatLimit: String(c.batch.seatLimit),
    batchStatus: c.batch.status,
  };
}

function toInput(f: FormState): AdminCourseInput {
  return {
    title: f.title,
    slug: f.slug,
    subtitle: f.subtitle,
    description: f.description,
    coverImageUrl: f.coverImageUrl.trim() || null,
    outcomes: f.outcomes.split("\n").map((s) => s.trim()).filter(Boolean),
    syllabus: f.syllabus.filter((s) => s.title.trim()),
    faqs: f.faqs.filter((q) => q.q.trim()),
    pricePaise: Math.round(Number(f.priceRupees) * 100),
    priceIncludesGst: f.priceIncludesGst,
    recordingAccessDays: Number(f.recordingAccessDays),
    status: f.status,
    batch: { enrolmentClosesAt: istInputToIso(f.enrolmentClosesAt), seatLimit: Number(f.seatLimit), status: f.batchStatus },
    liveSession: { title: f.sessionTitle, scheduledStart: istInputToIso(f.scheduledStart), durationMinutes: Number(f.durationMinutes) },
  };
}

const fieldMap: Record<string, string> = {
  pricePaise: "priceRupees",
  "batch.enrolmentClosesAt": "enrolmentClosesAt",
  "batch.seatLimit": "seatLimit",
  "liveSession.title": "sessionTitle",
  "liveSession.scheduledStart": "scheduledStart",
  "liveSession.durationMinutes": "durationMinutes",
};

export default function AdminCourse() {
  const [form, setForm] = useState<FormState | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<Loaded>("/admin/course")
      .then((c) => setForm(toForm(c)))
      .catch((e) => setStatus({ tone: "error", text: e.message }));
  }, []);

  if (!form) return status ? <Notice tone="error">{status.text}</Notice> : <p className="text-ink-500">Loading…</p>;

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm({ ...form, [k]: v });
  const text = (k: keyof FormState) => ({
    value: form[k] as string,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => set(k, e.target.value as never),
    className: inputClass,
  });

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setStatus(null);
    try {
      const saved = await api<Loaded>("/admin/course", { method: "PUT", json: toInput(form!) });
      setForm(toForm(saved));
      setStatus({ tone: "success", text: "Saved. The website shows the new details straight away." });
    } catch (err) {
      if (err instanceof ApiError) {
        const map: Record<string, string> = {};
        for (const f of err.fields) {
          const key = fieldMap[f.path] ?? f.path.split(".")[0];
          map[key] ??= f.message;
        }
        setErrors(map);
        setStatus({ tone: "error", text: err.message });
      } else setStatus({ tone: "error", text: "Could not save. Please try again." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="max-w-4xl space-y-8 pb-28">
      <div>
        <h1 className="text-3xl">Course and class</h1>
        <p className="mt-2 text-ink-600">Everything students see on the course page, and the date of the live class. Times are in IST.</p>
      </div>

      <Card className="space-y-5">
        <h2 className="text-xl">Course page</h2>
        <Field label="Title" error={errors.title}>
          <input {...text("title")} required maxLength={160} />
        </Field>
        <Field label="Subtitle" error={errors.subtitle}>
          <input {...text("subtitle")} maxLength={240} />
        </Field>
        <Field label="Description" error={errors.description}>
          <textarea {...text("description")} rows={6} maxLength={4000} />
        </Field>
        <Field label="What students will learn" hint="One outcome per line" error={errors.outcomes}>
          <textarea {...text("outcomes")} rows={6} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Web address" hint="Lowercase letters, numbers and dashes" error={errors.slug}>
            <input {...text("slug")} required maxLength={80} />
          </Field>
          <Field label="Cover image URL (optional)" hint="https link to the image" error={errors.coverImageUrl}>
            <input {...text("coverImageUrl")} type="url" maxLength={500} />
          </Field>
        </div>
      </Card>

      <Card className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-xl">Syllabus</h2>
          <Button type="button" variant="secondary" size="sm" onClick={() => set("syllabus", [...form.syllabus, { title: "", summary: "" }])}>
            Add part
          </Button>
        </div>
        {errors.syllabus && <Notice tone="error">{errors.syllabus}</Notice>}
        <RowList
          items={form.syllabus}
          onChange={(v) => set("syllabus", v)}
          render={(item, update) => (
            <>
              <input aria-label="Part title" placeholder="Part title" value={item.title} onChange={(e) => update({ ...item, title: e.target.value })} className={inputClass} maxLength={160} />
              <textarea aria-label="Part summary" placeholder="What is covered" value={item.summary} onChange={(e) => update({ ...item, summary: e.target.value })} className={inputClass} rows={2} maxLength={800} />
            </>
          )}
        />
      </Card>

      <Card className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-xl">Questions and answers</h2>
          <Button type="button" variant="secondary" size="sm" onClick={() => set("faqs", [...form.faqs, { q: "", a: "" }])}>
            Add question
          </Button>
        </div>
        {errors.faqs && <Notice tone="error">{errors.faqs}</Notice>}
        <RowList
          items={form.faqs}
          onChange={(v) => set("faqs", v)}
          render={(item, update) => (
            <>
              <input aria-label="Question" placeholder="Question" value={item.q} onChange={(e) => update({ ...item, q: e.target.value })} className={inputClass} maxLength={240} />
              <textarea aria-label="Answer" placeholder="Answer" value={item.a} onChange={(e) => update({ ...item, a: e.target.value })} className={inputClass} rows={2} maxLength={1500} />
            </>
          )}
        />
      </Card>

      <Card className="space-y-5">
        <h2 className="text-xl">Live class</h2>
        <Field label="Class title" error={errors.sessionTitle}>
          <input {...text("sessionTitle")} required maxLength={200} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Starts at (IST)" error={errors.scheduledStart}>
            <input {...text("scheduledStart")} type="datetime-local" required />
          </Field>
          <Field label="Length in minutes" hint="300 minutes is 5 hours" error={errors.durationMinutes}>
            <input {...text("durationMinutes")} type="number" min={15} max={720} required />
          </Field>
        </div>
      </Card>

      <Card className="space-y-5">
        <h2 className="text-xl">Price and enrolment</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Price (₹)" error={errors.priceRupees}>
            <input {...text("priceRupees")} type="number" min={1} step="0.01" required />
          </Field>
          <Field label="GST">
            <select value={form.priceIncludesGst ? "incl" : "excl"} onChange={(e) => set("priceIncludesGst", e.target.value === "incl")} className={inputClass}>
              <option value="incl">Price includes GST</option>
              <option value="excl">GST is added at checkout</option>
            </select>
          </Field>
          <Field label="Seat limit" error={errors.seatLimit}>
            <input {...text("seatLimit")} type="number" min={1} required />
          </Field>
          <Field label="Enrolment closes at (IST)" error={errors.enrolmentClosesAt}>
            <input {...text("enrolmentClosesAt")} type="datetime-local" required />
          </Field>
          <Field label="Recording access (days after class)" hint="0 means no recording" error={errors.recordingAccessDays}>
            <input {...text("recordingAccessDays")} type="number" min={0} max={3650} required />
          </Field>
          <Field label="Enrolment">
            <select {...text("batchStatus")}>
              <option value="draft">Not open yet</option>
              <option value="open">Open</option>
              <option value="closed">Closed</option>
              <option value="completed">Class completed</option>
            </select>
          </Field>
        </div>
      </Card>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-brass-300/60 bg-ivory-50/95 backdrop-blur lg:left-64">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-10">
          <label className="flex items-center gap-3 text-sm">
            <span className="text-ink-600">Course page</span>
            <select value={form.status} onChange={(e) => set("status", e.target.value as FormState["status"])} className="rounded-lg border border-ink-300/70 bg-white px-3 py-2">
              <option value="draft">Draft (hidden)</option>
              <option value="published">Published</option>
            </select>
          </label>
          <div className="flex items-center gap-4">
            {status && <span className={cx("text-sm", status.tone === "error" ? "text-sindoor-600" : "text-peacock-600")} role="status">{status.text}</span>}
            <Button type="submit" disabled={busy}>
              {busy ? "Saving…" : "Save changes"}
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
}

function RowList<T>({ items, onChange, render }: { items: T[]; onChange: (v: T[]) => void; render: (item: T, update: (v: T) => void) => React.ReactNode }) {
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  return (
    <ol className="space-y-4">
      {items.map((item, i) => (
        <li key={i} className="flex gap-3 rounded-xl border border-brass-300/50 p-4">
          <span className="pt-3 font-serif text-brass-700">{i + 1}</span>
          <div className="flex-1 space-y-3">{render(item, (v) => onChange(items.map((x, k) => (k === i ? v : x))))}</div>
          <div className="flex flex-col gap-1 text-sm">
            <button type="button" aria-label="Move up" onClick={() => move(i, -1)} className="rounded px-2 py-1 hover:bg-ivory-200">↑</button>
            <button type="button" aria-label="Move down" onClick={() => move(i, 1)} className="rounded px-2 py-1 hover:bg-ivory-200">↓</button>
            <button type="button" aria-label="Remove" onClick={() => onChange(items.filter((_, k) => k !== i))} className="rounded px-2 py-1 text-sindoor-600 hover:bg-sindoor-100">✕</button>
          </div>
        </li>
      ))}
    </ol>
  );
}
