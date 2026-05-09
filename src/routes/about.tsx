import { createFileRoute, Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { HowWeWork } from "@/components/HowWeWork";
import { Testimonials } from "@/components/Testimonials";
import { FAQ } from "@/components/FAQ";
import ClickSpark from '@/components/ClickSpark';
import { useEffect, useState, useRef } from "react";
import { ShieldCheck, Target, Users, Lock, Zap ,
  ArrowRight,
  FileCheck,
  CheckCircle2,
} from "lucide-react";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About – Smartlink Enterprise Translation" },
      { name: "description", content: "Smartlink is a B2B language service provider with ISO 17100 certification." },
    ],
  }),
  component: AboutPage,
});

function AnimatedCounter({ value, suffix = "" }: { value: string; suffix?: string }) {
  const numeric = parseInt(value.replace(/[^0-9]/g, ''), 10);
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    observerRef.current = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          let start = 0;
          const end = numeric;
          const duration = 1500;
          const startTime = Date.now();
          const tick = () => {
            const now = Date.now();
            const progress = Math.min((now - startTime) / duration, 1);
            setCount(Math.floor(progress * end));
            if (progress < 1) requestAnimationFrame(tick);
          };
          tick();
          observerRef.current?.unobserve(el);
        }
      },
      { threshold: 0.3 }
    );
    observerRef.current.observe(el);
    return () => observerRef.current?.disconnect();
  }, [numeric]);

  return <span ref={ref}>{count}{suffix}</span>;
}

function AboutPage() {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === "ar";

  const heroImage = "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1400&q=80"; // team collaboration

  return (
    <>
      <ClickSpark sparkColor="#B832B8" sparkSize={17} sparkRadius={20} sparkCount={8} duration={400}>
        {/* Hero with full-width background image overlay */}
        <section className="relative flex items-center min-h-[60vh] lg:min-h-[70vh] overflow-hidden">
          <div className="absolute inset-0 z-0">
            <img src={heroImage} alt="" className="h-full w-full object-cover" loading="lazy" />
            <div className="absolute inset-0 bg-linear-to-r from-black/70 to-black/30" />
          </div>
          <div className="relative z-10 mx-auto max-w-7xl px-6 py-24 lg:px-10 text-white">
            <span className="text-sm font-semibold uppercase tracking-[0.22em] text-gold-deep">{t("about.title")}</span>
            <h1 className="mt-4 font-display text-5xl font-extrabold sm:text-6xl text-white lg:text-7xl">{t("about.subtitle")}</h1>
            <p className="mt-6 max-w-2xl text-lg text-white/80">{t("about.heroDescription")}</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/quote" className="inline-flex items-center gap-2 rounded-full bg-gradient-primary px-8 py-3.5 text-base font-semibold text-white shadow-elegant transition-all hover:scale-105">
                {t("about.ctaGetQuote")} <ArrowRight size={18} />
              </Link>
              <Link to="/contact" className="inline-flex items-center gap-2 rounded-full bg-white/10 px-8 py-3.5 text-base font-semibold text-white border border-white/20 backdrop-blur transition-all hover:bg-white/20">
                {t("about.ctaContact")}
              </Link>
            </div>
          </div>
        </section>

        {/* Stats counters */}
        <section className="bg-surface-low py-12">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
              {[
                { value: "20+", label: t("about.statYears"), icon: Users },
                { value: "1,200+", label: t("about.statClients"), icon: FileCheck },
                { value: "99.8%", label: t("about.statAccuracy"), icon: Target },
              ].map((stat, idx) => (
                <div key={idx} className="group rounded-3xl bg-surface-lowest p-8 text-center shadow-soft transition-all hover:-translate-y-1 hover:shadow-elegant">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gold-deep/10 text-gold-deep">
                    <stat.icon size={28} />
                  </div>
                  <p className="mt-6 font-display text-4xl font-bold text-primary">
                    <AnimatedCounter value={stat.value} suffix="" />
                  </p>
                  <p className="mt-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Mission & Approach side-by-side */}
        <section className="bg-surface py-16 lg:py-24">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="grid gap-8 lg:grid-cols-2">
              <div className="rounded-3xl bg-surface-lowest p-8 shadow-soft">
                <h2 className="font-display text-2xl font-bold text-primary">{t("about.missionTitle")}</h2>
                <p className="mt-4 text-base leading-relaxed text-foreground/85">{t("about.missionText")}</p>
              </div>
              <div className="rounded-3xl bg-surface-lowest p-8 shadow-soft">
                <h2 className="font-display text-2xl font-bold text-primary">{t("about.approachTitle")}</h2>
                <p className="mt-4 text-base leading-relaxed text-foreground/85">{t("about.approachText")}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Values */}
        <section className="bg-surface-low py-12 lg:py-16">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="grid gap-6 sm:grid-cols-3">
              {[
                { icon: Target, title: t("about.valuePrecision"), text: t("about.valuePrecisionText") },
                { icon: Lock, title: t("about.valueConfidential"), text: t("about.valueConfidentialText") },
                { icon: Zap, title: t("about.valueSpeed"), text: t("about.valueSpeedText") },
              ].map((val, idx) => (
                <div key={idx} className="group rounded-3xl bg-surface-lowest p-6 shadow-soft transition-all hover:-translate-y-1 hover:shadow-elegant">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold-deep/10 text-gold-deep">
                    <val.icon size={24} />
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-primary">{val.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{val.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Certifications & Sidebar */}
        <section className="bg-surface py-16 lg:py-24">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="grid gap-10 lg:grid-cols-3">
              <div className="lg:col-span-2 space-y-8">
                <div className="rounded-3xl bg-surface-lowest p-8 shadow-soft">
                  <h2 className="font-display text-2xl font-bold text-primary">{t("about.credentials")}</h2>
                  <ul className="mt-6 space-y-4">
                    {[t("about.cred1"), t("about.cred2"), t("about.cred3")].map((cred, i) => (
                      <li key={i} className="flex items-center gap-3 text-foreground/80">
                        <CheckCircle2 className="h-5 w-5 text-gold-deep shrink-0" />
                        {cred}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <aside className="rounded-3xl bg-gradient-primary p-8 text-primary-foreground shadow-elegant">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-gold text-gold-foreground">
                  <ShieldCheck size={28} />
                </div>
                <h3 className="mt-6 font-display text-xl font-bold">Our Office</h3>
                <p className="mt-3 text-sm text-primary-foreground/80">{t("about.portraitCaption")}</p>
                <img
                  src="https://images.unsplash.com/photo-1560250097-0b93528c311a?w=300&h=300&fit=crop"
                  alt="Smartlink team"
                  className="mt-6 w-full rounded-2xl object-cover border-2 border-white/20"
                />
              </aside>
            </div>
          </div>
        </section>

        <HowWeWork />
        <Testimonials />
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