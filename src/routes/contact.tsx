// contact.tsx
import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { useState, useRef } from "react";
import { MapPin, Phone, Mail, Send, CheckCircle2, Navigation } from "lucide-react";
import ClickSpark from '@/components/ClickSpark';

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact – Smartlink Language Services" },
      {
        name: "description",
        content: "Contact Smartlink Language Services for international translation and interpreting in English, French, and Arabic.",
      },
    ],
  }),
  component: ContactPage,
});

const OFFICE_COORDS = {
  lat: 36.799841,
  lon: 10.18012,
  label: "Smartlink%20Office",
};

function ContactPage() {
  const { t } = useTranslation();
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [errors, setErrors] = useState({ name: "", email: "", message: "" });
  const formRef = useRef<HTMLFormElement>(null);

  const validateEmail = (email: string) => /^[^\s@]+@([^\s@.,]+\.)+[^\s@.,]{2,}$/.test(email);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors = {
      name: formData.name.trim() ? "" : t("contact.errorName"),
      email: validateEmail(formData.email) ? "" : t("contact.errorEmail"),
      message: formData.message.trim() ? "" : t("contact.errorMessage"),
    };
    setErrors(newErrors);
    if (Object.values(newErrors).some((err) => err)) return;

    setStatus("sending");
    await new Promise((resolve) => setTimeout(resolve, 1500));
    console.log("Contact form submitted:", formData);
    setStatus("success");
    setFormData({ name: "", email: "", message: "" });
    setTimeout(() => setStatus("idle"), 5000);
  };

  const openDirections = () => {
    const { lat, lon, label } = OFFICE_COORDS;
    const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent);
    const isAndroid = /Android/.test(navigator.userAgent);

    if (isIOS) {
      window.open(`https://maps.apple.com/?daddr=${lat},${lon}&q=${label}`, "_blank");
    } else if (isAndroid) {
      window.open(`geo:${lat},${lon}?q=${lat},${lon}(${label})`, "_blank");
    } else {
      window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}`, "_blank");
    }
  };

  return (
    <>
      <ClickSpark
        sparkColor="#D25A38"
        sparkSize={17}
        sparkRadius={20}
        sparkCount={8}
        duration={400}
      >
        <section className="bg-surface py-16 lg:py-24">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
              {t("contact.title")}
            </span>
            <h1 className="mt-4 max-w-3xl font-display text-5xl font-extrabold text-primary sm:text-6xl">
              {t("contact.subtitle")}
            </h1>
          </div>
        </section>
      </ClickSpark>

      <section className="bg-surface-low pb-24 overflow-hidden py-6 lg:pb-16 lg:py-10">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="space-y-8">
              <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
                <InfoCard Icon={MapPin} label={t("contact.address")} value="Smartlink Office, Tunis, Tunisia" />
                <InfoCard Icon={Phone} label={t("contact.phone")} value="+216 71 000 000" />
                <InfoCard Icon={Mail} label={t("contact.email")} value="office@smartlinklanguageservices.com" />
              </div>

              <div className="rounded-2xl bg-surface-lowest p-1 shadow-soft overflow-hidden space-y-3">
                <div className="rounded-xl overflow-hidden">
                  <iframe
                    title={t("contact.mapTitle")}
                    className="h-64 w-full"
                    frameBorder="0"
                    style={{ border: 0 }}
                    src="https://www.openstreetmap.org/export/embed.html?bbox=10.178,36.798,10.182,36.802&layer=mapnik&marker=36.799841,10.18012"
                    allowFullScreen
                  />
                </div>
                <div className="px-4 pb-4">
                  <button
                    onClick={openDirections}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-elegant"
                  >
                    <Navigation size={16} />
                    {t("footer.get_directions")}
                  </button>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-surface-lowest p-6 shadow-elegant sm:p-8">
              {status === "success" ? (
                <div className="flex flex-col items-center justify-center space-y-4 py-8 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent/10">
                    <CheckCircle2 className="h-6 w-6 text-accent" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-primary">
                    {t("contact.successTitle")}
                  </h3>
                  <p className="text-muted-foreground">{t("contact.successDesc")}</p>
                  <button
                    onClick={() => setStatus("idle")}
                    className="mt-4 rounded-full bg-gradient-primary px-6 py-2 text-sm font-semibold text-primary-foreground shadow-soft transition hover:-translate-y-0.5"
                  >
                    {t("contact.sendAnother")}
                  </button>
                </div>
              ) : (
                <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
                  <h2 className="font-display text-2xl font-bold text-primary">
                    {t("contact.formTitle")}
                  </h2>
                  <Field label={t("contact.name")} error={errors.name}>
                    <input
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className="w-full rounded-xl bg-surface-low px-4 py-3 outline-none transition focus:bg-white focus:ring-2 focus:ring-accent/50"
                      placeholder={t("contact.namePlaceholder")}
                    />
                  </Field>
                  <Field label={t("contact.email")} error={errors.email}>
                    <input
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full rounded-xl bg-surface-low px-4 py-3 outline-none transition focus:bg-white focus:ring-2 focus:ring-accent/50"
                      placeholder={t("contact.emailPlaceholder")}
                    />
                  </Field>
                  <Field label={t("contact.message")} error={errors.message}>
                    <textarea
                      name="message"
                      rows={5}
                      value={formData.message}
                      onChange={handleChange}
                      required
                      className="w-full rounded-xl bg-surface-low px-4 py-3 outline-none transition focus:bg-white focus:ring-2 focus:ring-accent/50 resize-none"
                      placeholder={t("contact.messagePlaceholder")}
                    />
                  </Field>
                  <button
                    type="submit"
                    disabled={status === "sending"}
                    className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-soft transition-all hover:-translate-y-0.5 disabled:opacity-50"
                  >
                    {status === "sending" ? (
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    ) : (
                      <Send size={16} className="transition-transform group-hover:translate-x-0.5" />
                    )}
                    {status === "sending" ? t("contact.sending") : t("contact.send")}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function InfoCard({
  Icon,
  label,
  value,
}: {
  Icon: React.ComponentType<{ size?: number }>;
  label: string;
  value: string;
}) {
  return (
    <div className="group rounded-2xl bg-surface-lowest p-5 shadow-soft transition-all hover:-translate-y-1 hover:shadow-elegant">
      <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-gold text-gold-foreground shadow-soft transition-all group-hover:scale-105">
        <Icon size={18} />
      </div>
      <div className="mt-3 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
        {label}
      </div>
      <div className="mt-1 text-base font-semibold text-primary">{value}</div>
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </span>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </label>
  );
}