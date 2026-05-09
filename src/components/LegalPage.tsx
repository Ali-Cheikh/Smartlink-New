// LegalPage.tsx
import { Link } from "@tanstack/react-router";

export type LegalSection = { title: string; paragraphs: string[] };
export type LegalSiblingLink = { to: "/privacy" | "/terms" | "/cookies"; label: string };

type LegalPageProps = {
  eyebrow: string;
  title: string;
  description: string;
  updated: string;
  relatedPagesLabel: string;
  contactOfficeTitle: string;
  contactOfficeText: string;
  contactPageLabel: string;
  requestQuoteLabel: string;
  sections: LegalSection[];
  siblings: LegalSiblingLink[];
};

export function LegalPage({
  eyebrow, title, description, updated, relatedPagesLabel,
  contactOfficeTitle, contactOfficeText, contactPageLabel, requestQuoteLabel,
  sections, siblings,
}: LegalPageProps) {
  return (
    <>
      <section className="bg-surface border-b border-border/40">
        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-20">
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">{eyebrow}</span>
          <h1 className="mt-4 max-w-3xl font-display text-5xl font-extrabold text-primary sm:text-6xl">{title}</h1>
          <p className="mt-5 max-w-3xl text-base leading-relaxed text-muted-foreground sm:text-lg">{description}</p>
          <p className="mt-4 text-sm font-medium text-foreground/60">{updated}</p>
        </div>
      </section>
      <section className="bg-surface py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 lg:grid-cols-[minmax(0,1fr)_280px] lg:px-10">
          <div className="space-y-8">
            {sections.map((section) => (
              <article key={section.title} className="rounded-2xl bg-surface-lowest p-6 shadow-soft sm:p-8">
                <h2 className="font-display text-2xl font-bold text-primary">{section.title}</h2>
                <div className="mt-4 space-y-4 text-sm leading-7 text-foreground/80 sm:text-base">
                  {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                </div>
              </article>
            ))}
          </div>
          <aside className="space-y-6">
            <div className="rounded-2xl bg-surface-lowest p-6 shadow-soft">
              <h2 className="text-xs font-bold uppercase tracking-widest text-accent">{relatedPagesLabel}</h2>
              <div className="mt-4 flex flex-col gap-3">
                {siblings.map((link) => (
                  <Link key={link.to} to={link.to} className="rounded-lg border border-border/60 bg-surface px-4 py-3 text-sm font-medium text-primary transition-colors hover:bg-surface-low">
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
            <div className="rounded-2xl bg-gradient-primary p-6 text-primary-foreground shadow-elegant">
              <h2 className="font-display text-xl font-bold">{contactOfficeTitle}</h2>
              <p className="mt-3 text-sm leading-6 text-primary-foreground/80">{contactOfficeText}</p>
              <div className="mt-5 flex flex-col gap-3">
                <Link to="/contact" className="inline-flex items-center justify-center rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-primary transition-transform hover:-translate-y-0.5">
                  {contactPageLabel}
                </Link>
                <Link to="/quote" className="inline-flex items-center justify-center rounded-lg bg-white/10 px-4 py-2.5 text-sm font-semibold text-primary-foreground backdrop-blur transition-colors hover:bg-white/15">
                  {requestQuoteLabel}
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}