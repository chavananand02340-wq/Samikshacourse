import { useEffect, useRef } from "react";
import { site } from "~/lib/site";

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: { sitekey: string; callback: (t: string) => void; "expired-callback"?: () => void; theme?: string }) => string;
      remove: (id: string) => void;
    };
  }
}

// Cloudflare Turnstile check. Renders nothing when no site key is configured (local development).
export function Turnstile({ onToken }: { onToken: (token: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!site.turnstileSiteKey || !ref.current) return;
    let id: string | undefined;
    const mount = () => {
      if (ref.current && window.turnstile) {
        id = window.turnstile.render(ref.current, {
          sitekey: site.turnstileSiteKey,
          callback: onToken,
          "expired-callback": () => onToken(""),
          theme: "light",
        });
      }
    };
    if (window.turnstile) mount();
    else {
      const s = document.createElement("script");
      s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      s.async = true;
      s.onload = mount;
      document.head.appendChild(s);
    }
    return () => {
      if (id && window.turnstile) window.turnstile.remove(id);
    };
  }, [onToken]);
  if (!site.turnstileSiteKey) return null;
  return <div ref={ref} className="min-h-16" />;
}
