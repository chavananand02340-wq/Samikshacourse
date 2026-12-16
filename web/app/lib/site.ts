// Public site settings. Values come from Vite env vars at build time (see web/.env.example).
const env = import.meta.env;

export const site = {
  name: "Samiksha Shinde Academy",
  shortName: "Samiksha Shinde",
  url: (env.VITE_SITE_URL as string | undefined) ?? "http://localhost:5173",
  email: (env.VITE_CONTACT_EMAIL as string | undefined) ?? "hello@example.com",
  whatsapp: (env.VITE_WHATSAPP_NUMBER as string | undefined) ?? "",
  turnstileSiteKey: (env.VITE_TURNSTILE_SITE_KEY as string | undefined) ?? "",
  // Shown on policy pages; fill in before applying for Razorpay activation.
  legalName: (env.VITE_LEGAL_NAME as string | undefined) ?? "[Legal business name]",
  address: (env.VITE_BUSINESS_ADDRESS as string | undefined) ?? "[Registered business address]",
};

export function whatsappLink(text = "Namaste, I have a question about the academy course."): string | null {
  if (!site.whatsapp) return null;
  return `https://wa.me/${site.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}

export function pageMeta(title: string, description: string) {
  const full = title === site.name ? title : `${title} · ${site.name}`;
  return [
    { title: full },
    { name: "description", content: description },
    { property: "og:title", content: full },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
  ];
}
