import type { Config } from "@react-router/dev/config";

// Public pages are prerendered to static HTML at build time (fast on 4G, indexable).
// Student and admin areas are a single-page app served from the SPA fallback
// (see public/_redirects). There is no runtime server: the API is a Cloudflare Worker.
export const PRERENDERED_PATHS = [
  "/",
  "/about",
  "/course",
  "/live-classes",
  "/faq",
  "/contact",
  "/terms",
  "/privacy",
  "/refund-policy",
  "/shipping-policy",
];

export default {
  ssr: false,
  prerender: PRERENDERED_PATHS,
} satisfies Config;
