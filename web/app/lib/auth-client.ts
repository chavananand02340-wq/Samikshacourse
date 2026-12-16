import { createAuthClient } from "better-auth/react";
import { emailOTPClient, inferAdditionalFields } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  basePath: "/api/auth",
  plugins: [
    emailOTPClient(),
    inferAdditionalFields({
      user: {
        phone: { type: "string", required: false },
        role: { type: "string", required: false, input: false },
      },
    }),
  ],
});

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role?: string | null;
};

export function useSessionUser() {
  const { data, isPending, refetch } = authClient.useSession();
  return { user: (data?.user ?? null) as SessionUser | null, isPending, refetch };
}
