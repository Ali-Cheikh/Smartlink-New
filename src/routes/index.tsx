import { createFileRoute, Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { QuoteCalculator } from "@/components/QuoteCalculator";
import { PricingTable } from "@/components/PricingTable";
import { HowWeWork } from "@/components/HowWeWork";
import { Testimonials } from "@/components/Testimonials";
import { FAQ } from "@/components/FAQ";
import ClickSpark from "@/components/ClickSpark";
import { useState } from "react";
import { Carousel } from "@/components/carousel";
import {
  BadgeCheck,
  Briefcase,
  Stethoscope,
  Scale,
  Mic,
  ArrowRight,
  PenTool,
  FileCheck,
  CheckCircle2,
  Globe,
  BookOpen,
  Landmark,
  Gavel,
  Banknote,
  Building2,
  Factory,
  Microscope,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Smartlink – Enterprise Translation & Localization" },
      {
        name: "description",
        content: "Certified translation, localization, and interpreting for multinational organizations.",
      },
    ],
  }),
  component: HomePage,
});

const IMAGE_SOURCES = {
  hero: "https://images.unsplash.com/photo-1551434678-e076c223a692?auto=format&fit=crop&w=1200&q=80", // modern office
  caseMedical: "https://images.unsplash.com/photo-1551434678-e076c223a692?auto=format&fit=crop&w=1200&q=80",
  caseImmigration: "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=600&q=80",
  caseBusiness: "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=600&q=80",
};

function HomePage() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<"services" | "industries">("services");

  const heroBadges = [t("hero.badges.certified"), t("hero.badges.confidential"), t("hero.badges.fast")];
  const heroStats = [
    { value: t("hero.stats.languages.value"), label: t("hero.stats.languages.label") },
    { value: t("hero.stats.industries.value"), label: t("hero.stats.industries.label") },
    { value: t("hero.stats.serviceTypes.value"), label: t("hero.stats.serviceTypes.label") },
    { value: t("hero.stats.turnaround.value"), label: t("hero.stats.turnaround.label") },
  ];

  const serviceItems = [
    { key: "sworn", Icon: BadgeCheck, title: t("home.explore.services.sworn.title"), desc: t("home.explore.services.sworn.desc"), size: "lg" },
    { key: "dtp", Icon: PenTool, title: t("home.explore.services.dtp.title"), desc: t("home.explore.services.dtp.desc"), size: "sm" },
    { key: "certification", Icon: FileCheck, title: t("home.explore.services.certification.title"), desc: t("home.explore.services.certification.desc"), size: "sm" },
    { key: "quality", Icon: CheckCircle2, title: t("home.explore.services.quality.title"), desc: t("home.explore.services.quality.desc"), size: "sm" },
    { key: "localization", Icon: Globe, title: t("home.explore.services.localization.title"), desc: t("home.explore.services.localization.desc"), size: "sm" },
    { key: "interpreting", Icon: Mic, title: t("home.explore.services.interpreting.title"), desc: t("home.explore.services.interpreting.desc"), size: "lg" },
  ];

  const industryItems = [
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

  const useCases = [
    { key: "medical", image: IMAGE_SOURCES.caseMedical, tag: t("home.useCases.items.medical.tag"), title: t("home.useCases.items.medical.title"), desc: t("home.useCases.items.medical.desc") },
    { key: "immigration", image: IMAGE_SOURCES.caseImmigration, tag: t("home.useCases.items.immigration.tag"), title: t("home.useCases.items.immigration.title"), desc: t("home.useCases.items.immigration.desc") },
    { key: "business", image: IMAGE_SOURCES.caseBusiness, tag: t("home.useCases.items.business.tag"), title: t("home.useCases.items.business.title"), desc: t("home.useCases.items.business.desc") },
  ];

  return (
    <>
      <ClickSpark sparkColor="#B832B8" sparkSize={17} sparkRadius={20} sparkCount={8} duration={400}>
        {/* Hero – split layout, large image right */}
        <section className="relative overflow-hidden bg-surface">
          <div className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-gradient-gold/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -right-20 h-72 w-72 rounded-full bg-gradient-primary/10 blur-3xl" />
          <div className="mx-auto grid max-w-7xl gap-10 px-6 py-16 lg:grid-cols-2 lg:gap-16 lg:px-10 lg:py-24">
            <div className="flex flex-col justify-center">
              <span className="text-sm font-semibold uppercase tracking-[0.22em] text-gold-deep">{t("hero.eyebrow")}</span>
              <h1 className="mt-4 font-display text-4xl font-extrabold leading-[1.05] text-primary sm:text-5xl lg:text-4xl">
                {t("hero.headline")}
              </h1>
              <p className="mt-6 max-w-xl text-lg text-muted-foreground sm:text-xl">{t("hero.subhead")}</p>
              <div className="mt-8 flex flex-wrap gap-2">
                {heroBadges.map((badge) => (
                  <span key={badge} className="rounded-full border border-border/60 bg-white/80 px-4 py-1 text-xs font-medium text-foreground/80 shadow-sm">
                    {badge}
                  </span>
                ))}
              </div>
              <div className="mt-10 flex flex-wrap gap-4">
                <Link to="/quote" className="inline-flex items-center gap-2 rounded-full bg-gradient-primary px-8 py-3.5 text-base font-semibold text-primary-foreground shadow-elegant transition-all hover:scale-105 hover:shadow-elegant-lg">
                  {t("hero.cta")} <ArrowRight size={18} />
                </Link>
                <Link to="/services" className="inline-flex items-center gap-2 rounded-full bg-surface-lowest px-8 py-3.5 text-base font-semibold text-primary shadow-soft transition-all hover:bg-white hover:shadow-soft-lg">
                  {t("hero.secondary")}
                </Link>
              </div>
            </div>
            <div className="relative hidden lg:block">
              <div className="overflow-hidden rounded-3xl border border-border/30 shadow-elegant">
                <img src={IMAGE_SOURCES.hero} alt="Smartlink enterprise translation" className="h-full w-full object-cover" loading="lazy" />
              </div>
              {/* Decorative floating badge */}
              <div className="absolute -bottom-6 -left-6 rounded-2xl bg-white p-4 shadow-elegant rotate-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-gold">
                    <Globe className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <div className="text-lg font-bold text-primary">99.8%</div>
                    <div className="text-xs text-muted-foreground">Client satisfaction</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Trust bar – carousel of certifications (unchanged but restyled) */}
        <section className="bg-surface-low py-8 border-y border-border/20">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            {/* ... Carousel component imported ... */}
            <Carousel /> {/* We'll import it */}
          </div>
        </section>

        {/* Explore: Tabbed bento grid */}
        <section className="bg-surface py-20 lg:py-28">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="text-center">
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-deep">{t("home.explore.eyebrow")}</span>
              <h2 className="mt-4 font-display text-4xl font-extrabold text-primary sm:text-5xl">{t("home.explore.title")}</h2>
              <p className="mt-4 text-base text-muted-foreground">{t("home.explore.subtitle")}</p>
            </div>
            <div className="mt-10 flex justify-center gap-3">
              <button
                onClick={() => setActiveTab("services")}
                className={`rounded-full px-6 py-2.5 text-sm font-semibold transition-all ${
                  activeTab === "services" ? "bg-gradient-primary text-primary-foreground shadow-elegant" : "bg-surface-lowest text-muted-foreground hover:text-primary"
                }`}
              >
                {t("home.explore.tabService")}
              </button>
              <button
                onClick={() => setActiveTab("industries")}
                className={`rounded-full px-6 py-2.5 text-sm font-semibold transition-all ${
                  activeTab === "industries" ? "bg-gradient-primary text-primary-foreground shadow-elegant" : "bg-surface-lowest text-muted-foreground hover:text-primary"
                }`}
              >
                {t("home.explore.tabIndustry")}
              </button>
            </div>

            {/* Bento grid for services */}
            {activeTab === "services" && (
              <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {serviceItems.map((item, idx) => {
                  const isLarge = item.size === "lg";
                  return (
                    <div
                      key={item.key}
                      className={`group relative overflow-hidden rounded-3xl bg-surface-lowest p-6 shadow-soft transition-all hover:-translate-y-1 hover:shadow-elegant ${
                        isLarge ? "lg:col-span-2 lg:row-span-1" : ""
                      }`}
                    >
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gold-deep/10 text-gold-deep">
                        <item.Icon size={28} strokeWidth={2} />
                      </div>
                      <h3 className="mt-6 text-xl font-bold text-primary">{item.title}</h3>
                      <p className="mt-2 text-sm text-muted-foreground">{item.desc}</p>
                      <Link to="/services" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-gold-deep hover:text-primary">
                        {t("home.explore.serviceCardCta")} <ArrowRight size={16} />
                      </Link>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Dense grid for industries */}
            {activeTab === "industries" && (
              <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {industryItems.map((item) => (
                  <div key={item.key} className="group flex flex-col items-start rounded-2xl bg-surface-lowest p-5 shadow-soft transition-all hover:-translate-y-1 hover:shadow-elegant">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-deep/10 text-gold-deep">
                      <item.Icon size={20} strokeWidth={2} />
                    </div>
                    <h4 className="mt-4 text-base font-semibold text-primary">{item.title}</h4>
                    <p className="mt-1 text-xs text-muted-foreground">{item.desc}</p>
                    <Link to="/quote" className="mt-3 text-xs font-semibold text-gold-deep hover:text-primary">
                      {t("home.explore.industryCardCta")}
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Use Cases – horizontal scroll on mobile */}
        <section className="bg-surface-low py-16 lg:py-24">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="flex items-end justify-between">
              <div>
                <span className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-deep">{t("home.useCases.eyebrow")}</span>
                <h2 className="mt-4 font-display text-4xl font-extrabold text-primary sm:text-5xl">{t("home.useCases.title")}</h2>
                <p className="mt-4 text-base text-muted-foreground">{t("home.useCases.subtitle")}</p>
              </div>
              <div className="hidden gap-3 sm:flex">
                <Link to="/quote" className="inline-flex items-center gap-2 rounded-full bg-gradient-primary px-5 py-2 text-sm font-semibold text-primary-foreground shadow-elegant">
                  {t("home.useCases.ctaPrimary")} <ArrowRight size={16} />
                </Link>
              </div>
            </div>
            <div className="mt-10 flex gap-6 overflow-x-auto pb-4 snap-x snap-mandatory lg:grid lg:grid-cols-3 lg:overflow-visible">
              {useCases.map((item) => (
                <div key={item.key} className="min-w-[280px] snap-center lg:min-w-0 rounded-3xl bg-surface-lowest shadow-soft overflow-hidden transition-all hover:-translate-y-1 hover:shadow-elegant">
                  <div className="relative h-48 overflow-hidden">
                    <img src={item.image} alt={item.title} className="h-full w-full object-cover" loading="lazy" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-primary">{item.tag}</span>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-primary">{item.title}</h3>
                    <p className="mt-2 text-sm text-muted-foreground">{item.desc}</p>
                    <Link to="/quote" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-gold-deep hover:text-primary">
                      {t("home.useCases.cardCta")} <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How We Work – timeline with connecting lines */}
        <HowWeWork />

        {/* Pricing Table + Calculator */}
        <PricingTable />

        {/* Testimonials */}
        <Testimonials />

        {/* FAQ */}
        <FAQ />

        {/* CTA */}
        <section className="bg-surface-low py-20">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-primary p-12 text-center sm:p-16 shadow-elegant">
              <div className="pointer-events-none absolute -bottom-20 -left-20 h-80 w-80 rounded-full bg-gradient-gold/20 blur-3xl" />
              <h2 className="mx-auto max-w-2xl font-display text-4xl font-extrabold text-primary-foreground sm:text-5xl">{t("cta.title")}</h2>
              <div className="mt-10 flex flex-wrap justify-center gap-4">
                <Link to="/quote" className="inline-flex items-center gap-2 rounded-full bg-gradient-gold px-8 py-3.5 text-base font-semibold text-gold-foreground shadow-soft transition-all hover:scale-105">
                  {t("cta.primary")} <ArrowRight size={18} />
                </Link>
                <Link to="/contact" className="inline-flex items-center rounded-full bg-white/10 px-8 py-3.5 text-base font-semibold text-primary-foreground backdrop-blur transition-all hover:bg-white/15">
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