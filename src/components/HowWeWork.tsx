import { useTranslation } from "react-i18next";
import { FileText, Search, PenTool, ShieldCheck } from "lucide-react";

const STEPS = [
  { key: "one", Icon: FileText, num: "1" },
  { key: "two", Icon: Search, num: "2" },
  { key: "three", Icon: PenTool, num: "3" },
  { key: "four", Icon: ShieldCheck, num: "4" },
] as const;

export function HowWeWork() {
  const { t } = useTranslation();

  return (
    <section className="bg-surface py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-deep">{t("how.eyebrow")}</span>
          <h2 className="mt-4 font-display text-4xl font-extrabold text-primary sm:text-5xl">{t("how.title")}</h2>
        </div>

        <div className="mt-16 relative">
          {/* Connecting line */}
          <div className="hidden lg:block absolute top-12 left-[10%] right-[10%] h-0.5 bg-gradient-to-r from-transparent via-gold-deep to-transparent" />

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(({ key, Icon, num }) => (
              <div key={key} className="relative flex flex-col items-center text-center">
                {/* Step circle */}
                <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full bg-gold-deep/10 text-gold-deep text-xl font-bold shadow-soft ring-4 ring-white">
                  {num}
                </div>
                <div className="mt-6">
                  <div className="flex h-12 w-12 mx-auto items-center justify-center rounded-xl bg-gradient-gold text-gold-foreground shadow-soft">
                    <Icon size={24} />
                  </div>
                  <h3 className="mt-4 text-xl font-bold text-primary">{t(`how.steps.${key}.title`)}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{t(`how.steps.${key}.desc`)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}