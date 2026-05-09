import { createFileRoute, Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { HowWeWorkVertical } from "@/components/HowWeWorkVertical";
import { Carousel } from "@/components/carousel";
import { useState } from "react";
import ClickSpark from '@/components/ClickSpark';
import {
  BadgeCheck,
  Briefcase,
  Stethoscope,
  Mic,
  ArrowRight,
  FileText,
  FileCheck,
  CheckCircle2,
  Gavel,
  Banknote,
  Building2,
  Globe,
  Factory,
  Microscope,
  Landmark,
  BookOpen,
} from "lucide-react";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "Services – Smartlink Enterprise Translation" },
      { name: "description", content: "Certified translation, DTP, localization, and interpreting for 10+ industries." },
    ],
  }),
  component: ServicesPage,
});

const SERVICE_ICONS = {
  sworn: BadgeCheck,
  dtp: FileText,
  certification: FileCheck,
  quality: CheckCircle2,
  localization: Globe,
  interpreting: Mic,
} as const;


function ServicesPage() {
  const { t } = useTranslation();
  const [industryFilter, setIndustryFilter] = useState<string>("all");
  // Service items for bento grid
  const serviceBentoItems = Object.entries(SERVICE_ICONS).map(([key, Icon]) => ({
    key,
    Icon,
    title: t(`services.${key}.title`),
    desc: t(`services.${key}.desc`),
  }));

  // Industry items
  const allIndustries = [
    { key: "legal", Icon: Gavel, title: t("home.explore.industries.legal.title"), desc: t("home.explore.industries.legal.desc") },
    { key: "financial", Icon: Banknote, title: t("home.explore.industries.financial.title"), desc: t("home.explore.industries.financial.desc") },
    { key: "medical", Icon: Stethoscope, title: t("home.explore.industries.medical.title"), desc: t("home.explore.industries.medical.desc") },
    { key: "government", Icon: Building2, title: t("home.explore.industries.government.title"), desc: t("home.explore.industries.government.desc") },
    { key: "ngo", Icon: Globe, title: t("home.explore.industries.ngo.title"), desc: t("home.explore.industries.ngo.desc") },
    { key: "corporate", Icon: Briefcase, title: t("home.explore.industries.corporate.title"), desc: t("home.explore.industries.corporate.desc") },
    { key: "energy", Icon: Factory, title: t("home.explore.industries.energy.title"), desc: t("home.explore.industries.energy.desc") },
    { key: "technical", Icon: Microscope, title: t("home.explore.industries.technical.title"), desc: t("home.explore.industries.technical.desc") },
    { key: "realEstate", Icon: Landmark, title: t("home.explore.industries.realEstate.title"), desc: t("home.explore.industries.realEstate.desc") },
    { key: "academic", Icon: BookOpen, title: t("home.explore.industries.academic.title"), desc: t("home.explore.industries.academic.desc") },
  ];

  const filteredIndustries = industryFilter === "all"
    ? allIndustries
    : allIndustries.filter(i => i.key === industryFilter);

  return (
    <>
      <ClickSpark sparkColor="#B832B8" sparkSize={17} sparkRadius={20} sparkCount={8} duration={400}>
        {/* Hero with icon grid right */}
        <section className="relative overflow-hidden bg-surface py-16 lg:py-24">
          <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-gradient-gold/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-gradient-primary/10 blur-3xl" />
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 lg:grid-cols-2 lg:gap-16 lg:px-10">
            <div className="text-center lg:text-left">
              <span className="text-sm font-semibold uppercase tracking-[0.22em] text-gold-deep">{t("services.title")}</span>
              <h1 className="mt-4 font-display text-5xl font-extrabold text-primary sm:text-6xl">{t("services.subtitle")}</h1>
              <p className="mt-6 max-w-xl text-lg text-muted-foreground">{t("services.message")}</p>
              <div className="mt-8 flex flex-wrap justify-center gap-4 lg:justify-start">
                <Link to="/quote" className="inline-flex items-center gap-2 rounded-full bg-gradient-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-elegant transition-all hover:scale-105">
                  {t("nav.quote")} <ArrowRight size={16} />
                </Link>
                <Link to="/contact" className="inline-flex items-center gap-2 rounded-full bg-surface-lowest px-6 py-3 text-sm font-semibold text-primary shadow-soft transition-all hover:bg-white">
                  {t("cta.secondary")}
                </Link>
              </div>
            </div>
            {/* Service icon grid on the right */}
            <div className="grid grid-cols-3 gap-4 lg:gap-6">
              {serviceBentoItems.slice(0, 6).map((item) => (
                <div key={item.key} className="flex flex-col items-center justify-center rounded-2xl bg-surface-lowest p-5 shadow-soft transition-all hover:-translate-y-1 hover:shadow-elegant">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gold-deep/10 text-gold-deep">
                    <item.Icon size={28} />
                  </div>
                  <p className="mt-3 text-xs font-semibold text-primary text-center">{item.title}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-12 border-t border-border/30 pt-10">
            <Carousel />
          </div>
        </section>

        {/* Service types bento grid */}
        <section className="bg-surface-low py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <h2 className="font-display text-3xl font-bold text-primary text-center">{t("home.explore.servicesTitle")}</h2>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {serviceBentoItems.map((item, idx) => {
                // Make first item span 2 cols on lg screens for visual interest
                const isLarge = idx === 0 || idx === 5;
                return (
                  <div
                    key={item.key}
                    className={`group relative overflow-hidden rounded-3xl bg-surface-lowest p-6 shadow-soft transition-all hover:-translate-y-1 hover:shadow-elegant ${
                      isLarge ? "lg:col-span-2" : ""
                    }`}
                  >
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gold-deep/10 text-gold-deep">
                      <item.Icon size={28} strokeWidth={2} />
                    </div>
                    <h3 className="mt-6 text-xl font-bold text-primary">{item.title}</h3>
                    <p className="mt-2 text-sm text-muted-foreground">{item.desc}</p>
                    <Link to="/quote" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-gold-deep hover:text-primary">
                      Learn more <ArrowRight size={14} />
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Industries filter + grid */}
        <section className="bg-surface py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <h2 className="font-display text-3xl font-bold text-primary text-center">{t("home.explore.industriesTitle")}</h2>
            {/* Filter pills */}
            <div className="mt-8 flex flex-wrap justify-center gap-2">
              <button
                onClick={() => setIndustryFilter("all")}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${industryFilter === "all" ? "bg-gradient-primary text-primary-foreground" : "bg-surface-lowest text-muted-foreground hover:text-primary"}`}
              >
                All
              </button>
              {allIndustries.map((ind) => (
                <button
                  key={ind.key}
                  onClick={() => setIndustryFilter(ind.key)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${industryFilter === ind.key ? "bg-gradient-primary text-primary-foreground" : "bg-surface-lowest text-muted-foreground hover:text-primary"}`}
                >
                  {ind.title}
                </button>
              ))}
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredIndustries.map((item) => (
                <div key={item.key} className="group flex items-start gap-3 rounded-2xl bg-surface-lowest p-4 shadow-soft transition-all hover:-translate-y-1 hover:shadow-elegant">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold-deep/10 text-gold-deep">
                    <item.Icon size={20} />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-primary">{item.title}</h4>
                    <p className="mt-1 text-xs text-muted-foreground">{item.desc}</p>
                    <Link to="/quote" className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-gold-deep hover:text-primary">
                      Quote <ArrowRight size={12} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How We Work Vertical Timeline */}
        <HowWeWorkVertical />

        {/* CTA */}
        <section className="bg-surface-low pb-20 pt-6 lg:py-12">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-primary p-10 text-center sm:p-16 shadow-elegant">
              <div className="pointer-events-none absolute -bottom-20 -left-20 h-80 w-80 rounded-full bg-gradient-gold/20 blur-3xl" />
              <h2 className="mx-auto max-w-2xl font-display text-3xl font-extrabold text-primary-foreground sm:text-5xl">{t("cta.title")}</h2>
              <div className="mt-8 flex flex-wrap justify-center gap-4">
                <Link to="/quote" className="inline-flex items-center gap-2 rounded-full bg-gradient-gold px-6 py-3 text-sm font-semibold text-gold-foreground shadow-soft transition-all hover:scale-105">
                  {t("cta.primary")} <ArrowRight size={16} />
                </Link>
                <Link to="/contact" className="inline-flex items-center rounded-full bg-white/10 px-6 py-3 text-sm font-semibold text-primary-foreground backdrop-blur transition-all hover:bg-white/15">
                  {t("cta.secondary")}
                </Link>
              </div>
            </div>
          </div>
        </section>
      </ClickSpark>
    </>
  );
}
