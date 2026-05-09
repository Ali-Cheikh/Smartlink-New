// Testimonials.tsx
import { useTranslation } from "react-i18next";
import { Quote, Star } from "lucide-react";

const ITEMS = ["one", "two", "three"] as const;

export function Testimonials() {
  const { t } = useTranslation();
  return (
    <section className="bg-surface py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">{t("testimonials.eyebrow")}</span>
          <h2 className="mt-4 font-display text-4xl font-extrabold text-primary sm:text-5xl">{t("testimonials.title")}</h2>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {ITEMS.map((k) => (
            <article key={k} className="relative flex flex-col rounded-3xl bg-surface-lowest p-8 shadow-soft transition-all hover:-translate-y-1 hover:shadow-elegant">
              <Quote className="absolute right-6 top-6 text-accent/15" size={48} strokeWidth={1.5} />
              <p className="mt-6 text-base leading-relaxed text-foreground/85">
                “{t(`testimonials.items.${k}.quote`)}”
              </p>
              <div className="mt-8 border-t border-surface-low pt-6">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full bg-gradient-primary flex items-center justify-center text-white font-display font-bold text-lg">
                    {t(`testimonials.items.${k}.name`).charAt(0)}
                  </div>
                  <div>
                    <p className="font-display font-bold text-primary">{t(`testimonials.items.${k}.name`)}</p>
                    <div className="flex gap-0.5 text-accent">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} size={14} fill="currentColor" strokeWidth={0} />
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground">{t(`testimonials.items.${k}.role`)}</p>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}