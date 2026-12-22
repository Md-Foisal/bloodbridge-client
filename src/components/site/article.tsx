import Link from "next/link";

// a short text page: one block per heading. used by About, Privacy, Terms and the eligibility guide
export interface ArticleSection {
  id: string;
  title: string;
  body: React.ReactNode;
}

export default function Article({ sections, updated, aside }: { sections: ArticleSection[]; updated?: string; aside?: React.ReactNode }) {
  return (
    <div className="wrap grid gap-10 py-10 md:py-14 lg:grid-cols-[minmax(0,42rem)_1fr]">
      <article className="space-y-10">
        {sections.map((s) => (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="scroll-mt-24">
            <h2 id={`${s.id}-title`} className="heading-card">
              {s.title}
            </h2>
            <div className="mt-3 space-y-3 leading-relaxed text-muted-foreground [&_li]:pl-1 [&_strong]:text-foreground [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
              {s.body}
            </div>
          </section>
        ))}
        {updated && <p className="border-t pt-6 text-sm text-muted-foreground">Last updated {updated}.</p>}
      </article>
      {aside && <aside className="lg:sticky lg:top-24 lg:self-start">{aside}</aside>}
    </div>
  );
}

// the "on this page" list next to a long page
export function OnThisPage({ sections }: { sections: ArticleSection[] }) {
  return (
    <nav aria-label="On this page" className="rounded-xl border bg-card p-5">
      <p className="eyebrow text-[0.75rem]">On this page</p>
      <ul className="mt-3 space-y-2">
        {sections.map((s) => (
          <li key={s.id}>
            <Link href={`#${s.id}`} className="text-muted-foreground hover:text-foreground">
              {s.title}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
