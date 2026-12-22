// the top band of every inner page: small label, the page title and one line about it
export default function PageIntro({ eyebrow, title, description, children }: { eyebrow?: string; title: string; description?: string; children?: React.ReactNode }) {
  return (
    <section className="border-b bg-card">
      <div className="wrap py-12 md:py-14">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="heading-section mt-3">{title}</h1>
        {description && <p className="mt-3 max-w-2xl text-[1.0625rem] leading-relaxed text-muted-foreground">{description}</p>}
        {children}
      </div>
    </section>
  );
}
