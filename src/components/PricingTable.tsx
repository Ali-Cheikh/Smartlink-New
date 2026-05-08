import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { ArrowRight } from "lucide-react";

const ROW_KEYS = [
  "birthCertificate", "marriageCertificate", "divorceDecree", "deathCertificate",
  "policeClearance", "diploma", "academicTranscript", "driversLicense",
  "passportOrID", "medicalRecord",
] as const;

export function PricingTable() {
  const { t } = useTranslation();

  return (
    <section className="bg-surface-low py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="max-w-3xl">
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-deep">{t("pricing.eyebrow")}</span>
          <h2 className="mt-4 font-display text-4xl font-extrabold text-primary sm:text-5xl">{t("pricing.title")}</h2>
          <p className="mt-4 text-base text-muted-foreground">{t("pricing.subtitle")}</p>
        </div>

        {/* Desktop table */}
        <div className="mt-12 hidden overflow-hidden rounded-2xl bg-surface-lowest shadow-elegant md:block">
          <table className="w-full text-start text-sm">
            <thead className="bg-gradient-primary text-primary-foreground">
              <tr>
                <th className="px-6 py-4 text-start font-display text-base font-bold">{t("pricing.document")}</th>
                <th className="px-6 py-4 text-start font-display text-base font-bold">{t("pricing.unit")}</th>
                <th className="px-6 py-4 text-start font-display text-base font-bold">{t("pricing.range")}</th>
                <th className="px-6 py-4 text-start font-display text-base font-bold">{t("pricing.notes")}</th>
              </tr>
            </thead>
            <tbody>
              {ROW_KEYS.map((k, i) => (
                <tr key={k} className={i % 2 === 0 ? "bg-surface-lowest" : "bg-surface"}>
                  <td className="px-6 py-5 font-semibold text-primary">{t(`pricing.rows.${k}.doc`)}</td>
                  <td className="px-6 py-5 text-muted-foreground">{t(`pricing.rows.${k}.unit`)}</td>
                  <td className="px-6 py-5">
                    <span className="rounded-md bg-gradient-gold px-3 py-1 font-display text-sm font-bold text-gold-foreground">
                      {t(`pricing.rows.${k}.range`)}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-muted-foreground">{t(`pricing.rows.${k}.notes`)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="mt-10 grid gap-4 md:hidden">
          {ROW_KEYS.map((k) => (
            <article key={k} className="rounded-2xl bg-surface-lowest p-6 shadow-soft">
              <div className="flex items-start justify-between gap-4">
                <h3 className="font-display text-lg font-bold text-primary">{t(`pricing.rows.${k}.doc`)}</h3>
                <span className="shrink-0 rounded-md bg-gradient-gold px-3 py-1 font-display text-xs font-bold text-gold-foreground">
                  {t(`pricing.rows.${k}.range`)}
                </span>
              </div>
              <p className="mt-2 text-xs uppercase tracking-wider text-gold-deep">{t(`pricing.rows.${k}.unit`)}</p>
              <p className="mt-3 text-sm text-muted-foreground">{t(`pricing.rows.${k}.notes`)}</p>
            </article>
          ))}
        </div>

        <div className="mt-10">
          <Link to="/quote" className="inline-flex items-center gap-2 rounded-full bg-gradient-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-elegant transition-transform hover:-translate-y-0.5">
            {t("pricing.cta")} <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}