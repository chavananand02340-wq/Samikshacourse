import { Hono } from "hono";
import { z } from "zod";
import type { AppEnv } from "../env.ts";
import { getCurrentCourse } from "../lib/course.ts";
import { sendEmail } from "../lib/email.ts";
import { verifyTurnstile } from "../lib/turnstile.ts";

export const publicRoutes = new Hono<AppEnv>();

// Published course, batch and class date. Cached briefly at the edge.
publicRoutes.get("/course", async (c) => {
  const current = await getCurrentCourse(c.get("db"), { publishedOnly: true });
  if (!current) return c.json({ error: "No course is published yet." }, 404);
  c.header("Cache-Control", "public, max-age=30, s-maxage=60");
  return c.json(current.course);
});

const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.email().max(200),
  phone: z.string().trim().max(20).optional().default(""),
  message: z.string().trim().min(10).max(3000),
  turnstileToken: z.string().max(4096).optional(),
  // Honeypot: real visitors never fill this hidden field.
  website: z.string().max(0).optional(),
});

publicRoutes.post("/contact", async (c) => {
  const parsed = contactSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: "Please check the form and try again." }, 400);
  const ok = await verifyTurnstile(c.env, parsed.data.turnstileToken, c.req.header("cf-connecting-ip"));
  if (!ok) return c.json({ error: "Please complete the security check." }, 400);
  const { name, email, phone, message } = parsed.data;
  await sendEmail(c.env, {
    to: c.env.CONTACT_TO_EMAIL,
    replyTo: email,
    subject: `Academy enquiry from ${name}`,
    text: `Name: ${name}\nEmail: ${email}\nPhone: ${phone || "-"}\n\n${message}`,
  });
  return c.json({ ok: true });
});
