import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/inter";
import type { Route } from "./+types/root";
import "./app.css";
import { Loading } from "./components/Loading";
import { ButtonLink, Container } from "./components/ui";

export const links: Route.LinksFunction = () => [{ rel: "icon", href: "/favicon.svg", type: "image/svg+xml" }];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#faf6ee" />
        <Meta />
        <Links />
      </head>
      <body className="paper min-h-screen">
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function HydrateFallback() {
  return <Loading />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  let details = notFound ? "This page does not exist, or it has moved." : "Something went wrong on our side. Please try again.";
  let stack: string | undefined;
  if (import.meta.env.DEV && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }
  return (
    <Container className="py-32 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brass-700">{notFound ? "404" : "Error"}</p>
      <h1 className="mt-4 text-4xl">{notFound ? "Page not found" : "Something went wrong"}</h1>
      <p className="mx-auto mt-4 max-w-md text-ink-600">{details}</p>
      <ButtonLink to="/" className="mt-8">
        Back to home
      </ButtonLink>
      {stack && <pre className="mt-8 overflow-x-auto text-left text-xs">{stack}</pre>}
    </Container>
  );
}
