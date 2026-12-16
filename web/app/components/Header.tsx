import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { useSessionUser } from "~/lib/auth-client";
import { YantraMark } from "./ChartGrid";
import { ButtonLink, Container, cx } from "./ui";

const nav = [
  { to: "/course", label: "The course" },
  { to: "/about", label: "About Samiksha" },
  { to: "/live-classes", label: "Live classes" },
  { to: "/faq", label: "FAQ" },
  { to: "/contact", label: "Contact" },
];

export function Wordmark({ className }: { className?: string }) {
  return (
    <Link to="/" className={cx("flex items-center gap-3", className)} aria-label="Samiksha Shinde Academy, home">
      <YantraMark className="h-8 w-8 text-saffron-500" />
      <span className="leading-tight">
        <span className="block font-serif text-lg tracking-tight">Samiksha Shinde</span>
        <span className="block text-[0.65rem] font-semibold uppercase tracking-[0.28em] text-brass-700">Academy</span>
      </span>
    </Link>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  const { user } = useSessionUser();
  const location = useLocation();
  useEffect(() => setOpen(false), [location.pathname]);

  const account = user ? (
    <ButtonLink to={user.role === "owner" ? "/admin" : "/dashboard"} variant="secondary" size="sm">
      {user.role === "owner" ? "Admin" : "My classroom"}
    </ButtonLink>
  ) : (
    <Link to="/login" className="text-sm font-medium text-ink-700 hover:text-ink-900">
      Sign in
    </Link>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-brass-300/40 bg-ivory-100/90 backdrop-blur">
      <Container className="flex h-18 items-center justify-between gap-6 py-3">
        <Wordmark />
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main">
          {nav.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              className={({ isActive }) =>
                cx("text-sm text-ink-700 transition-colors hover:text-ink-900", isActive && "text-ink-900 underline decoration-saffron-500 underline-offset-8")
              }
            >
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="hidden items-center gap-5 lg:flex">
          {account}
          <ButtonLink to="/course#enrol" size="sm">
            Enrol
          </ButtonLink>
        </div>
        <button
          type="button"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-ink-900/15 lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            {open ? <path d="M4 4L16 16M16 4L4 16" /> : <path d="M3 6H17M3 10H17M3 14H17" />}
          </svg>
        </button>
      </Container>
      {open && (
        <nav id="mobile-nav" className="border-t border-brass-300/40 bg-ivory-100 lg:hidden" aria-label="Main">
          <Container className="flex flex-col py-4">
            {nav.map((n) => (
              <NavLink key={n.to} to={n.to} className="border-b border-brass-300/30 py-3 font-serif text-xl">
                {n.label}
              </NavLink>
            ))}
            <div className="mt-5 flex items-center justify-between">
              {account}
              <ButtonLink to="/course#enrol">Enrol</ButtonLink>
            </div>
          </Container>
        </nav>
      )}
    </header>
  );
}
