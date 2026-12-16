import { AwsClient } from "aws4fetch";
import type { Env } from "../env.ts";

export type Email = {
  to: string | string[];
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
};

// Sends through Amazon SES (v2 API). Without SES keys (local development),
// the email is printed to the Worker console instead, including login codes.
export async function sendEmail(env: Env, email: Email): Promise<void> {
  const to = Array.isArray(email.to) ? email.to : [email.to];
  if (!env.SES_ACCESS_KEY_ID || !env.SES_SECRET_ACCESS_KEY) {
    console.log(`[email:dev] to=${to.join(",")} subject="${email.subject}"\n${email.text}`);
    return;
  }
  const aws = new AwsClient({
    accessKeyId: env.SES_ACCESS_KEY_ID,
    secretAccessKey: env.SES_SECRET_ACCESS_KEY,
    region: env.SES_REGION,
    service: "ses",
  });
  const res = await aws.fetch(
    `https://email.${env.SES_REGION}.amazonaws.com/v2/email/outbound-emails`,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        FromEmailAddress: env.EMAIL_FROM,
        Destination: { ToAddresses: to },
        ReplyToAddresses: email.replyTo ? [email.replyTo] : undefined,
        Content: {
          Simple: {
            Subject: { Data: email.subject, Charset: "UTF-8" },
            Body: {
              Text: { Data: email.text, Charset: "UTF-8" },
              ...(email.html ? { Html: { Data: email.html, Charset: "UTF-8" } } : {}),
            },
          },
        },
      }),
    },
  );
  if (!res.ok) {
    throw new Error(`SES send failed: ${res.status} ${await res.text()}`);
  }
}

export function loginCodeEmail(otp: string): Pick<Email, "subject" | "text" | "html"> {
  const subject = `${otp} is your Samiksha Shinde Academy code`;
  const text = `Your sign-in code is ${otp}.\n\nIt expires in 10 minutes. If you did not ask for it, you can ignore this email.\n\nSamiksha Shinde Academy`;
  const html = `<div style="font-family:Georgia,serif;background:#faf6ee;padding:32px;color:#1b2333">
  <p style="font-size:14px;letter-spacing:.08em;text-transform:uppercase;color:#8a6a2f;margin:0 0 16px">Samiksha Shinde Academy</p>
  <p style="font-size:16px;margin:0 0 12px">Your sign-in code is</p>
  <p style="font-size:32px;letter-spacing:.3em;font-weight:600;margin:0 0 16px">${otp}</p>
  <p style="font-size:14px;color:#4a5263;margin:0">It expires in 10 minutes. If you did not ask for it, you can ignore this email.</p>
</div>`;
  return { subject, text, html };
}
