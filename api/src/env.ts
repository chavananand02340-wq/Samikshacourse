import type { Pool } from "pg";
import type { Auth } from "./auth.ts";

export type Env = {
  HYPERDRIVE: Hyperdrive;
  SITE_URL: string;
  EMAIL_FROM: string;
  CONTACT_TO_EMAIL: string;
  SES_REGION: string;
  OWNER_EMAILS: string;
  BETTER_AUTH_SECRET: string;
  SES_ACCESS_KEY_ID?: string;
  SES_SECRET_ACCESS_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
};

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: "student" | "moderator" | "owner";
};

export type AppEnv = {
  Bindings: Env;
  Variables: {
    db: Pool;
    auth: Auth;
    user: SessionUser | null;
  };
};
