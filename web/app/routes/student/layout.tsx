import { NavLink, Outlet, useNavigate } from "react-router";
import { RequireRole } from "~/components/RequireRole";
import { Container, cx } from "~/components/ui";
import { authClient } from "~/lib/auth-client";

export function meta() {
  return [{ title: "My classroom · Samiksha Shinde Academy" }, { name: "robots", content: "noindex" }];
}

export default function StudentLayout() {
  const navigate = useNavigate();
  return (
    <RequireRole>
      {(user) => (
        <Container className="py-10 lg:py-14">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-brass-300/50 pb-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brass-700">My classroom</p>
              <h1 className="mt-2 text-3xl sm:text-4xl">Namaste{user.name ? `, ${user.name.split(" ")[0]}` : ""}</h1>
            </div>
            <nav className="flex items-center gap-5 text-sm" aria-label="Classroom">
              {[
                ["/dashboard", "Overview"],
                ["/dashboard/profile", "Profile"],
              ].map(([to, label]) => (
                <NavLink key={to} to={to} end className={({ isActive }) => cx("text-ink-600 hover:text-ink-900", isActive && "font-semibold text-ink-900")}>
                  {label}
                </NavLink>
              ))}
              <button
                type="button"
                className="text-ink-600 underline underline-offset-4 hover:text-ink-900"
                onClick={async () => {
                  await authClient.signOut();
                  navigate("/");
                }}
              >
                Sign out
              </button>
            </nav>
          </div>
          <div className="pt-10">
            <Outlet />
          </div>
        </Container>
      )}
    </RequireRole>
  );
}
