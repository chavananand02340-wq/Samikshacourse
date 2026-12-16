import { betterAuth } from "better-auth";
import { captcha, emailOTP } from "better-auth/plugins";
import type { Pool } from "pg";
import type { Env } from "./env.ts";
import { loginCodeEmail, sendEmail } from "./lib/email.ts";

const ts = { createdAt: "created_at", updatedAt: "updated_at" } as const;

function ownerEmails(env: Env): Set<string> {
  return new Set(
    (env.OWNER_EMAILS ?? "")
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean),
  );
}

// Email one-time-code login with HTTP-only session cookies.
// Tables live in Neon (see migrations/0001_init.sql); columns are snake_case.
export function createAuth(env: Env, db: Pool, waitUntil: (p: Promise<unknown>) => void) {
  const owners = ownerEmails(env);
  const plugins = [
    emailOTP({
      otpLength: 6,
      expiresIn: 600,
      allowedAttempts: 5,
      storeOTP: "hashed",
      async sendVerificationOTP({ email, otp }) {
        // Not awaited, so response time does not reveal whether the email exists.
        waitUntil(
          sendEmail(env, { to: email, ...loginCodeEmail(otp) }).catch((err) =>
            console.error("login code email failed", err),
          ),
        );
      },
    }),
  ];
  if (env.TURNSTILE_SECRET_KEY) {
    plugins.push(
      captcha({
        provider: "cloudflare-turnstile",
        secretKey: env.TURNSTILE_SECRET_KEY,
        endpoints: ["/email-otp/send-verification-otp"],
      }) as never,
    );
  }

  return betterAuth({
    appName: "Samiksha Shinde Academy",
    baseURL: env.SITE_URL,
    basePath: "/api/auth",
    secret: env.BETTER_AUTH_SECRET,
    trustedOrigins: [env.SITE_URL],
    database: db,
    user: {
      modelName: "users",
      fields: { emailVerified: "email_verified", ...ts },
      additionalFields: {
        phone: { type: "string", required: false, input: true },
        role: { type: "string", required: false, defaultValue: "student", input: false },
      },
    },
    session: {
      modelName: "sessions",
      fields: { userId: "user_id", expiresAt: "expires_at", ipAddress: "ip_address", userAgent: "user_agent", ...ts },
      expiresIn: 60 * 60 * 24 * 30,
      updateAge: 60 * 60 * 24,
    },
    account: {
      modelName: "accounts",
      fields: {
        userId: "user_id",
        accountId: "account_id",
        providerId: "provider_id",
        accessToken: "access_token",
        refreshToken: "refresh_token",
        idToken: "id_token",
        accessTokenExpiresAt: "access_token_expires_at",
        refreshTokenExpiresAt: "refresh_token_expires_at",
        ...ts,
      },
    },
    verification: {
      modelName: "verifications",
      fields: { expiresAt: "expires_at", ...ts },
    },
    rateLimit: {
      enabled: true,
      storage: "database",
      modelName: "rate_limits",
      fields: { lastRequest: "last_request" },
      window: 60,
      max: 60,
      customRules: {
        "/email-otp/send-verification-otp": { window: 60, max: 3 },
        "/sign-in/email-otp": { window: 60, max: 6 },
      },
    },
    advanced: {
      ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] },
      defaultCookieAttributes: { sameSite: "lax", httpOnly: true },
    },
    databaseHooks: {
      user: {
        create: {
          async before(user) {
            const email = String(user.email).toLowerCase();
            return { data: { ...user, role: owners.has(email) ? "owner" : "student" } };
          },
        },
      },
    },
    plugins,
  });
}

export type Auth = ReturnType<typeof createAuth>;
