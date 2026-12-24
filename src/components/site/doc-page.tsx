import PageIntro from "./page-intro";

// the plain text pages (about, privacy, terms, eligibility): the usual page top, the date, then one readable column
export const DOC_UPDATED = { iso: "2026-12-23", text: "23 December 2026" };

export const docLink = "font-medium text-foreground underline underline-offset-4 hover:text-primary";

export default function DocPage({ eyebrow, title, lead, children }: { eyebrow?: string; title: string; lead: string; children: React.ReactNode }) {
  return (
    <>
      <PageIntro eyebrow={eyebrow} title={title} description={lead}>
        <p className="mt-5 text-sm text-muted-foreground">
          Last updated <time dateTime={DOC_UPDATED.iso}>{DOC_UPDATED.text}</time>
        </p>
      </PageIntro>
      <article className="wrap py-12 md:py-16">
        <div className="max-w-[42rem] space-y-12">{children}</div>
      </article>
    </>
  );
}

export function DocSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="heading-card">{title}</h2>
      <div className="mt-3 space-y-4 leading-relaxed">{children}</div>
    </section>
  );
}

export function DocList({ children, ordered }: { children: React.ReactNode; ordered?: boolean }) {
  const List = ordered ? "ol" : "ul";
  return <List className={`space-y-2 pl-5 marker:text-muted-foreground ${ordered ? "list-decimal" : "list-disc"}`}>{children}</List>;
}

// a quiet framed note, for the one thing a page must not let the reader miss
export function DocNote({ children }: { children: React.ReactNode }) {
  return <p className="rounded-lg border bg-card px-5 py-4 leading-relaxed">{children}</p>;
}
