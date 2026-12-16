import { useEffect, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router";
import { useSessionUser, type SessionUser } from "~/lib/auth-client";
import { Loading } from "./Loading";
import { ButtonLink, Container } from "./ui";

// Client-side gate for the student and admin areas. The API enforces the same
// rules on every request; this only decides what to show.
export function RequireRole({ roles, children }: { roles?: string[]; children: (user: SessionUser) => ReactNode }) {
  const { user, isPending } = useSessionUser();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!isPending && !user) navigate(`/login?next=${encodeURIComponent(location.pathname + location.search)}`, { replace: true });
  }, [isPending, user, navigate, location]);

  if (isPending || !user) return <Loading />;
  if (roles && !roles.includes(user.role ?? "student")) {
    return (
      <Container className="py-32 text-center">
        <h1 className="text-3xl">This area is for the academy team</h1>
        <p className="mt-3 text-ink-600">Your account does not have access to it.</p>
        <ButtonLink to="/dashboard" className="mt-8">
          Go to my classroom
        </ButtonLink>
      </Container>
    );
  }
  return <>{children(user)}</>;
}
