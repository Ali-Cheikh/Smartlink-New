import { createFileRoute, Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { HowWeWorkVertical } from "@/components/HowWeWorkVertical";
import { Carousel } from "@/components/carousel";
import { useState } from "react";
import { submitToAppsScript, generateOrderId } from "@/lib/appsScript";
import ClickSpark from '@/components/ClickSpark';
import {
  BadgeCheck,
  Briefcase,
  Stethoscope,
  Scale,
  Cpu,
  Mic,
  ArrowRight,
  ShieldCheck,
  FileText,
  FileCheck,
  CheckCircle2,
  X,
  UploadCloud,
  Send,
  Image as ImageIcon,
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

const FIXED_PRICE_ITEMS = [
  { key: "birthCertificate", titleKey: "services.fixedPrice.birthCertificate.title", descKey: "services.fixedPrice.birthCertificate.desc", price: "€30", turnaround: "24h", image: "https://images.unsplash.com/photo-1568602471122-7832951cc4c5?w=400&h=300&fit=crop" },
  { key: "marriageCertificate", titleKey: "services.fixedPrice.marriageCertificate.title", descKey: "services.fixedPrice.marriageCertificate.desc", price: "€30", turnaround: "24h", image: "https://images.unsplash.com/photo-1510076857177-7470076d4098?w=400&h=300&fit=crop" },
  { key: "divorceDecree", titleKey: "services.fixedPrice.divorceDecree.title", descKey: "services.fixedPrice.divorceDecree.desc", price: "€40", turnaround: "24h", image: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=400&h=300&fit=crop" },
  { key: "deathCertificate", titleKey: "services.fixedPrice.deathCertificate.title", descKey: "services.fixedPrice.deathCertificate.desc", price: "€30", turnaround: "24h", image: "https://images.unsplash.com/photo-1559757175-5700dde675bc?w=400&h=300&fit=crop" },
  { key: "policeClearance", titleKey: "services.fixedPrice.policeClearance.title", descKey: "services.fixedPrice.policeClearance.desc", price: "€35", turnaround: "24h", image: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=400&h=300&fit=crop" },
  { key: "diploma", titleKey: "services.fixedPrice.diploma.title", descKey: "services.fixedPrice.diploma.desc", price: "€40", turnaround: "24h", image: "https://images.unsplash.com/photo-1523050854058-8df90910c6d0?w=400&h=300&fit=crop" },
  { key: "academicTranscript", titleKey: "services.fixedPrice.academicTranscript.title", descKey: "services.fixedPrice.academicTranscript.desc", price: "€50", turnaround: "48h", image: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400&h=300&fit=crop" },
  { key: "driversLicense", titleKey: "services.fixedPrice.driversLicense.title", descKey: "services.fixedPrice.driversLicense.desc", price: "€25", turnaround: "24h", image: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=400&h=300&fit=crop" },
  { key: "passportOrID", titleKey: "services.fixedPrice.passportOrID.title", descKey: "services.fixedPrice.passportOrID.desc", price: "€25", turnaround: "24h", image: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=400&h=300&fit=crop" },
  { key: "medicalRecord", titleKey: "services.fixedPrice.medicalRecord.title", descKey: "services.fixedPrice.medicalRecord.desc", price: "€40+", turnaround: "48h", image: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=400&h=300&fit=crop" },
];

function ServicesPage() {
  const { t } = useTranslation();
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPriceItem, setSelectedPriceItem] = useState<typeof FIXED_PRICE_ITEMS[0] | null>(null);
  const [industryFilter, setIndustryFilter] = useState<string>("all");

  const openModal = (item: typeof FIXED_PRICE_ITEMS[0]) => {
    setSelectedPriceItem(item);
    setModalOpen(true);
  };
  const closeModal = () => {
    setModalOpen(false);
    setSelectedPriceItem(null);
  };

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

        {/* Fixed-price documents */}
        <section className="bg-surface-low py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="text-center mb-10">
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-deep">{t("services.fixedPrice.eyebrow")}</span>
              <h2 className="mt-3 font-display text-3xl font-extrabold text-primary sm:text-4xl">{t("services.fixedPrice.title")}</h2>
              <p className="mt-2 text-muted-foreground">{t("services.fixedPrice.subtitle")}</p>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {FIXED_PRICE_ITEMS.map((item) => (
                <div
                  key={item.key}
                  className="group cursor-pointer overflow-hidden rounded-3xl bg-surface-lowest shadow-soft transition-all hover:-translate-y-1 hover:shadow-elegant"
                  onClick={() => openModal(item)}
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-surface-low">
                    {item.image ? (
                      <img src={item.image} alt={t(item.titleKey)} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" loading="lazy" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-muted-foreground"><ImageIcon size={40} className="opacity-30" /></div>
                    )}
                    <div className="absolute left-3 top-3 rounded-full bg-gold-deep/90 px-2.5 py-1 text-xs font-semibold text-white shadow-sm backdrop-blur">{t("services.fixedRate")}</div>
                  </div>
                  <div className="p-5">
                    <h3 className="font-display text-lg font-bold text-primary">{t(item.titleKey)}</h3>
                    <p className="mt-2 text-sm text-muted-foreground line-clamp-3">{t(item.descKey)}</p>
                    <div className="mt-4 flex justify-between text-sm">
                      <span className="font-semibold text-gold-deep">{item.price}</span>
                      <span className="text-muted-foreground">{item.turnaround}</span>
                    </div>
                    <button className="mt-4 w-full rounded-full bg-gradient-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-soft transition-all group-hover:-translate-y-0.5">
                      {t("services.fixedPrice.cta")}
                    </button>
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

        {/* Fixed Price Modal (same as before, using modern styles) */}
        {modalOpen && selectedPriceItem && (
          <FixedPriceModal item={selectedPriceItem} onClose={closeModal} />
        )}
      </ClickSpark>
    </>
  );
}

// ===== FixedPriceModal (reuse from earlier) =====
function FixedPriceModal({ item, onClose }: { item: typeof FIXED_PRICE_ITEMS[0]; onClose: () => void }) {
  const { t } = useTranslation();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [file, setFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({ fullName: "", email: "", phone: "", notes: "" });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const canProceedStep1 = () => file !== null;
  const canProceedStep2 = () => formData.fullName.trim() !== "" && /^[^\s@]+@([^\s@.,]+\.)+[^\s@.,]{2,}$/.test(formData.email);

  const updateField = (key: string, value: string) => setFormData((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step !== 3) return;
    setSubmitting(true);
    const orderId = generateOrderId("S");
    const payload = {
      orderId,
      serviceType: `fixed-price:${item.key}`,
      sourceRoute: "/services",
      submittedAt: new Date().toISOString(),
      price: item.price,
      customer: { ...formData },
    };
    try {
      await submitToAppsScript(payload, file ? [file] : []);
      setSubmitted(true);
    } catch (err) {
      console.error(err);
      alert((err as Error).message || "Submission failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
        <div className="relative max-w-md w-full rounded-3xl bg-surface-lowest p-8 text-center shadow-elegant">
          <button onClick={onClose} className="absolute right-4 top-4 rounded-full p-1 text-muted-foreground hover:text-foreground"><X size={20} /></button>
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gold-deep/10">
            <CheckCircle2 className="h-7 w-7 text-gold-deep" />
          </div>
          <h3 className="font-display text-xl font-bold text-primary">{t("quote.confirmation.title")}</h3>
          <p className="mt-2 text-sm text-muted-foreground">{t("quote.confirmation.desc")}</p>
          <button onClick={onClose} className="mt-6 rounded-full bg-gradient-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-soft transition-all hover:scale-105">
            {t("quote.confirmation.backHome")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm p-4 flex items-center justify-center">
      <div className="relative w-full max-w-2xl rounded-3xl bg-surface-lowest shadow-elegant animate-in zoom-in-95">
        <button onClick={onClose} className="absolute right-4 top-4 z-10 rounded-full bg-surface-low p-1 text-muted-foreground hover:text-foreground"><X size={20} /></button>
        <div className="p-6 sm:p-8">
          <div className="mb-6">
            <h2 className="font-display text-2xl font-bold text-primary">{t(item.titleKey)}</h2>
            <p className="text-sm text-muted-foreground">{t("services.fixedRate")}: {item.price}</p>
          </div>
          {item.image && (
            <div className="mb-6 overflow-hidden rounded-xl border border-border/30">
              <img src={item.image} alt={t(item.titleKey)} className="h-48 w-full object-cover" loading="lazy" />
            </div>
          )}
          <form onSubmit={handleSubmit}>
            <div className="mb-6 flex items-center justify-between border-b border-border/30 pb-4">
              {[1,2,3].map((s) => (
                <div key={s} className="flex items-center gap-2">
                  <div className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold ${
                    step === s ? "bg-gradient-gold text-gold-foreground" : step > s ? "bg-primary text-white" : "bg-surface-low text-muted-foreground"
                  }`}>
                    {step > s ? <CheckCircle2 size={14} /> : s}
                  </div>
                  <span className="hidden text-xs sm:inline text-muted-foreground">
                    {s === 1 && t("quote.step1.short")}{s === 2 && t("quote.step2.short")}{s === 3 && t("quote.step3.short")}
                  </span>
                  {s < 3 && <div className="mx-2 h-px w-6 bg-border" />}
                </div>
              ))}
            </div>
            {step === 1 && (
              <div className="space-y-5">
                <div className="rounded-xl border-2 border-dashed border-gold-deep/20 bg-surface-low p-8 text-center hover:border-gold-deep/40 transition-colors">
                  <label className="cursor-pointer flex flex-col items-center">
                    <UploadCloud size={40} className="text-gold-deep" />
                    <span className="mt-3 text-sm font-medium">{file ? file.name : t("quote.step1.uploadLabel")}</span>
                    <span className="mt-1 text-xs text-muted-foreground">PDF, DOCX, TXT, JPG, PNG (max 10MB)</span>
                    <input type="file" className="hidden" accept=".pdf,.docx,.txt,.jpg,.jpeg,.png" onChange={(e) => setFile(e.target.files?.[0] || null)} />
                  </label>
                </div>
              </div>
            )}
            {step === 2 && (
              <div className="space-y-4">
                <input type="text" placeholder={t("quote.step2.fullName")} value={formData.fullName} onChange={(e) => updateField("fullName", e.target.value)} className="w-full rounded-xl border border-border/50 bg-surface-low px-4 py-3 outline-none focus:border-gold-deep/60" required />
                <input type="email" placeholder={t("quote.step2.email")} value={formData.email} onChange={(e) => updateField("email", e.target.value)} className="w-full rounded-xl border border-border/50 bg-surface-low px-4 py-3 outline-none focus:border-gold-deep/60" required />
                <input type="tel" placeholder={t("quote.step2.phone")} value={formData.phone} onChange={(e) => updateField("phone", e.target.value)} className="w-full rounded-xl border border-border/50 bg-surface-low px-4 py-3 outline-none focus:border-gold-deep/60" />
                <textarea rows={3} placeholder={t("quote.step2.notes")} value={formData.notes} onChange={(e) => updateField("notes", e.target.value)} className="w-full rounded-xl border border-border/50 bg-surface-low px-4 py-3 outline-none focus:border-gold-deep/60 resize-none" />
              </div>
            )}
            {step === 3 && (
              <div className="space-y-4">
                <div className="rounded-xl bg-surface-low p-4 text-sm">
                  <div className="flex justify-between py-1"><span className="text-muted-foreground">{t("quote.step3.file")}</span><span className="font-medium">{file?.name || "—"}</span></div>
                  <div className="flex justify-between py-1 border-t border-border/30 mt-2 pt-2"><span className="font-semibold">{t("quote.step3.price")}</span><span className="font-bold text-gold-deep">{item.price}</span></div>
                </div>
                <div className="rounded-xl bg-surface-low p-4 text-sm">
                  <p className="font-medium">{formData.fullName}</p>
                  <p className="text-muted-foreground">{formData.email} {formData.phone && `• ${formData.phone}`}</p>
                  {formData.notes && <p className="mt-2 italic text-muted-foreground">“{formData.notes}”</p>}
                </div>
                <p className="text-xs text-center text-muted-foreground">{t("quote.step3.paymentNote")}</p>
              </div>
            )}
            <div className="mt-8 flex justify-between gap-3">
              {step > 1 && (
                <button type="button" onClick={() => setStep((prev) => (prev - 1) as 1|2)} className="rounded-full border border-border bg-surface-low px-5 py-2 text-sm font-semibold text-primary hover:border-gold-deep/40">
                  {t("quote.back")}
                </button>
              )}
              {step < 3 && (
                <button type="button" onClick={() => { if (step === 1 && canProceedStep1()) setStep(2); else if (step === 2 && canProceedStep2()) setStep(3); }} disabled={(step === 1 && !canProceedStep1()) || (step === 2 && !canProceedStep2())} className="ml-auto rounded-full bg-gradient-primary px-6 py-2 text-sm font-semibold text-primary-foreground shadow-soft disabled:opacity-50 disabled:pointer-events-none">
                  {t("quote.next")}
                </button>
              )}
              {step === 3 && (
                <button type="submit" disabled={submitting} className="ml-auto rounded-full bg-gradient-gold px-6 py-2 text-sm font-semibold text-gold-foreground shadow-soft disabled:opacity-50">
                  {submitting ? t("quote.sending") : t("quote.submit")}
                  <Send size={14} className="inline ml-2" />
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}