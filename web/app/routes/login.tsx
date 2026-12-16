import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { ChartGrid } from "~/components/ChartGrid";
import { EmailCodeSignIn } from "~/components/EmailCodeSignIn";
import { Container, Eyebrow } from "~/components/ui";
import { useSessionUser } from "~/lib/auth-client";
import { safeNext } from "~/lib/format";
import { pageMeta } from "~/lib/site";

export function meta() {
  return [...pageMeta("Sign in", "Sign in to your classroom with a one-time email code."), { name: "robots", content: "noindex" }];
}

export default function Login() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user, refetch } = useSessionUser();
  const next = params.get("next");

  useEffect(() => {
    if (user) navigate(safeNext(next, user.role === "owner" ? "/admin" : "/dashboard"), { replace: true });
  }, [user, next, navigate]);

  return (
    <Container className="grid items-center gap-16 py-16 lg:grid-cols-2 lg:py-24">
      <div className="mx-auto w-full max-w-md">
        <Eyebrow>Your classroom</Eyebrow>
        <h1 className="mt-4 text-4xl">Sign in or create your account</h1>
        <p className="mt-4 text-ink-600">Enter your email and we will send you a one-time code. New here? Your account is created when you sign in.</p>
        <div className="mt-10">
          <EmailCodeSignIn onSignedIn={() => refetch()} />
        </div>
      </div>
      <div className="hidden justify-center lg:flex">
        <ChartGrid className="h-80 w-80 text-brass-400/70" />
      </div>
    </Container>
  );
}
