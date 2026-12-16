import type { ComponentProps, ReactNode } from "react";
import { Link } from "react-router";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
export { cx };

type Variant = "primary" | "secondary" | "ghost" | "quiet";
const variants: Record<Variant, string> = {
  primary:
    "bg-saffron-500 text-ink-950 hover:bg-saffron-400 shadow-[inset_0_-2px_0_rgb(0_0_0/0.12)] disabled:bg-ivory-300 disabled:text-ink-500 disabled:shadow-none",
  secondary: "border border-ink-900/80 text-ink-900 hover:bg-ink-900 hover:text-ivory-50 disabled:opacity-50",
  ghost: "text-ink-900 underline decoration-brass-400 underline-offset-4 hover:decoration-saffron-500",
  quiet: "bg-ink-900 text-ivory-50 hover:bg-ink-800 disabled:opacity-60",
};
const base =
  "inline-flex items-center justify-center gap-2 rounded-full text-[0.95rem] font-medium tracking-wide transition-colors duration-300 disabled:cursor-not-allowed";

type Size = "sm" | "md";
const sizes: Record<Size, string> = { md: "px-6 min-h-12", sm: "px-4 min-h-10 text-sm" };
const sizing = (v: Variant, s: Size) => (v === "ghost" ? "" : sizes[s]);

export function Button({ variant = "primary", size = "md", className, ...props }: ComponentProps<"button"> & { variant?: Variant; size?: Size }) {
  return <button className={cx(base, variants[variant], sizing(variant, size), className)} {...props} />;
}

export function ButtonLink({ variant = "primary", size = "md", className, ...props }: ComponentProps<typeof Link> & { variant?: Variant; size?: Size }) {
  return <Link className={cx(base, variants[variant], sizing(variant, size), className)} {...props} />;
}

export function Container({ className, ...props }: ComponentProps<"div">) {
  return <div className={cx("mx-auto w-full max-w-6xl px-5 sm:px-8", className)} {...props} />;
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cx("text-[0.75rem] font-semibold uppercase tracking-[0.2em] text-brass-700", className)}>{children}</p>
  );
}

export function SectionHeading({ eyebrow, title, intro, center }: { eyebrow?: string; title: ReactNode; intro?: ReactNode; center?: boolean }) {
  return (
    <div className={cx("mb-10 max-w-2xl", center && "mx-auto text-center")}>
      {eyebrow && <Eyebrow className="mb-3">{eyebrow}</Eyebrow>}
      <h2 className="text-3xl sm:text-4xl">{title}</h2>
      {intro && <p className="mt-4 text-ink-600">{intro}</p>}
    </div>
  );
}

// Thin brass rule with a small diamond: the site's section divider.
export function Divider({ className }: { className?: string }) {
  return (
    <div className={cx("flex items-center gap-4 text-brass-400", className)} aria-hidden="true">
      <span className="h-px flex-1 bg-current opacity-60" />
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1">
        <path d="M9 1L17 9L9 17L1 9Z" />
        <path d="M9 5L13 9L9 13L5 9Z" />
      </svg>
      <span className="h-px flex-1 bg-current opacity-60" />
    </div>
  );
}

export function Card({ className, ...props }: ComponentProps<"div">) {
  return <div className={cx("rounded-2xl border border-brass-300/60 bg-ivory-50 p-6 sm:p-8", className)} {...props} />;
}

export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-ink-800">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-ink-500">{hint}</span>}
      {error && <span className="mt-1 block text-xs font-medium text-sindoor-600">{error}</span>}
    </label>
  );
}

export const inputClass =
  "w-full rounded-xl border border-ink-300/70 bg-white/80 px-4 py-3 text-base text-ink-900 placeholder:text-ink-300 focus:border-saffron-500 focus:outline-none focus:ring-2 focus:ring-saffron-300/50";

export function Notice({ tone = "info", children }: { tone?: "info" | "error" | "success"; children: ReactNode }) {
  const tones = {
    info: "border-brass-300 bg-ivory-200/70 text-ink-800",
    error: "border-sindoor-600/30 bg-sindoor-100 text-sindoor-600",
    success: "border-peacock-600/30 bg-peacock-100 text-peacock-600",
  };
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cx("rounded-xl border px-4 py-3 text-sm", tones[tone])}>
      {children}
    </div>
  );
}
