import { type RouteConfig, index, layout, prefix, route } from "@react-router/dev/routes";

export default [
  // Public site: prerendered at build time (see react-router.config.ts).
  layout("routes/site-layout.tsx", [
    index("routes/home.tsx"),
    route("about", "routes/about.tsx"),
    route("course", "routes/course.tsx"),
    route("live-classes", "routes/live-classes.tsx"),
    route("faq", "routes/faq.tsx"),
    route("contact", "routes/contact.tsx"),
    route("terms", "routes/policies/terms.tsx"),
    route("privacy", "routes/policies/privacy.tsx"),
    route("refund-policy", "routes/policies/refund.tsx"),
    route("shipping-policy", "routes/policies/shipping.tsx"),
    // App-only pages (single-page app, not prerendered).
    route("login", "routes/login.tsx"),
    route("checkout", "routes/checkout.tsx"),
    // Student area (login required).
    ...prefix("dashboard", [
      layout("routes/student/layout.tsx", [
        index("routes/student/dashboard.tsx"),
        route("profile", "routes/student/profile.tsx"),
      ]),
    ]),
  ]),
  // Admin area (Owner role).
  ...prefix("admin", [
    layout("routes/admin/layout.tsx", [
      index("routes/admin/overview.tsx"),
      route("course", "routes/admin/course.tsx"),
    ]),
  ]),
  route("*", "routes/not-found.tsx"),
] satisfies RouteConfig;
