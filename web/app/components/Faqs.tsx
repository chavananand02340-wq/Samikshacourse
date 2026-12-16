import type { Faq } from "~/lib/course";

export function Faqs({ items }: { items: Faq[] }) {
  return (
    <div>
      {items.map((f) => (
        <details key={f.q} className="group border-b border-brass-300/50 py-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-serif text-lg">
            {f.q}
            <span className="text-xl text-saffron-500 transition-transform group-open:rotate-45" aria-hidden="true">+</span>
          </summary>
          <p className="mt-3 whitespace-pre-line text-ink-600">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
