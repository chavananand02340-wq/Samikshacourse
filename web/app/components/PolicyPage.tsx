import type { ReactNode } from "react";
import { Container, Eyebrow, Notice } from "./ui";

export function PolicyPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <Container className="py-16 lg:py-20">
      <Eyebrow>Policy</Eyebrow>
      <h1 className="mt-4 text-4xl sm:text-5xl">{title}</h1>
      <p className="mt-3 text-sm text-ink-500">Last updated {updated}</p>
      <div className="mt-8 max-w-2xl">
        <Notice>Draft for review. Bracketed details are to be completed and the text checked by the business’s legal adviser before launch.</Notice>
      </div>
      <article className="prose-academy mt-10">{children}</article>
    </Container>
  );
}
