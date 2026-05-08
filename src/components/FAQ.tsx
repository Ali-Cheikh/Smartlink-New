import { useTranslation } from "react-i18next";
import { ChevronDown } from "lucide-react";

const KEYS = ["q1", "q2", "q3", "q4", "q5"] as const;
const RTL_LANGS = ["ar"];

export function FAQ() {
  const { t, i18n } = useTranslation();
  const isRTL = RTL_LANGS.includes(i18n.language);

  return (
    <section className="bg-surface py-20 lg:py-28">
      <div className="mx-auto max-w-4xl px-6 lg:px-10">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-deep">
            {t("faq.eyebrow")}
          </span>
          <h2 className="mt-4 font-display text-4xl font-extrabold text-primary sm:text-5xl">
            {t("faq.title")}
          </h2>
          <div className="mt-3 h-1 w-20 rounded-full bg-gradient-gold" />
        </div>

        <div className="mt-12">
          {KEYS.map((k, idx) => (
            <details
              key={k}
              className={`
                group overflow-hidden rounded-2xl transition-all duration-300
                ${idx !== KEYS.length - 1 ? "mb-4" : ""}
                bg-surface-lowest shadow-soft hover:shadow-elegant
              `}
            >
              <summary
                className={`
                  flex cursor-pointer items-center justify-between px-6 py-5 lg:px-8 lg:py-6
                  font-display text-base font-bold text-primary transition-colors
                  hover:text-gold-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-deep/50
                  [&::-webkit-details-marker]:hidden
                `}
              >
                <span>{t(`faq.items.${k}.q`)}</span>
                <ChevronDown
                  size={20}
                  className={`
                    text-gold-deep transition-transform duration-300
                    group-open:rotate-180
                    ${isRTL ? "rtl-flip" : ""}
                  `}
                />
              </summary>
              <div className="px-6 pb-6 lg:px-8 lg:pb-8">
                <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {t(`faq.items.${k}.a`)}
                </p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}