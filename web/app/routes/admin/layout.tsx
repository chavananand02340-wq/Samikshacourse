import { Link, NavLink, Outlet, useNavigate } from "react-router";
import { YantraMark } from "~/components/ChartGrid";
import { RequireRole } from "~/components/RequireRole";
import { cx } from "~/components/ui";
import { authClient } from "~/lib/auth-client";

export function meta() {
  return [{ title: "Admin · Samiksha Shinde Academy" }, { name: "robots", content: "noindex" }];
}

const nav: { to: string; label: string; soon?: string }[] = [
  { to: "/admin", label: "Overview" },
  { to: "/admin/course", label: "Course and class" },
  { to: "#", label: "Students", soon: "Phase 2" },
  { to: "#", label: "Orders and refunds", soon: "Phase 2" },
  { to: "#", label: "Live Control Room", soon: "Phase 4" },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  return (
    <RequireRole roles={["owner"]}>
      {(user) => (
        <div className="min-h-screen lg:grid lg:grid-cols-[16rem_1fr]">
          <aside className="border-b border-brass-300/40 bg-ivory-50 lg:min-h-screen lg:border-b-0 lg:border-r">
            <div className="flex items-center justify-between px-6 py-5 lg:block">
              <Link to="/" className="flex items-center gap-3">
                <YantraMark className="h-7 w-7 text-saffron-500" />
                <span className="font-serif text-lg">Academy admin</span>
              </Link>
            </div>
            <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:pb-0" aria-label="Admin">
              {nav.map((n) =>
                n.soon ? (
                  <span key={n.label} className="flex items-center justify-between whitespace-nowrap rounded-lg px-3 py-2 text-sm text-ink-300">
                    {n.label}
                    <span className="ml-2 text-[0.65rem] uppercase tracking-wider">{n.soon}</span>
                  </span>
                ) : (
                  <NavLink
                    key={n.to}
                    to={n.to}
                    end
                    className={({ isActive }) => cx("whitespace-nowrap rounded-lg px-3 py-2 text-sm text-ink-700 hover:bg-ivory-200", isActive && "bg-ivory-200 font-semibold text-ink-900")}
                  >
                    {n.label}
                  </NavLink>
                ),
              )}
            </nav>
            <div className="hidden px-6 py-8 text-xs text-ink-500 lg:block">
              <p className="truncate">{user.email}</p>
              <button
                type="button"
                className="mt-2 underline underline-offset-4"
                onClick={async () => {
                  await authClient.signOut();
                  navigate("/");
                }}
              >
                Sign out
              </button>
            </div>
          </aside>
          <main className="px-5 py-8 sm:px-10 lg:py-12">
            <Outlet />
          </main>
        </div>
      )}
    </RequireRole>
  );
}
