import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

const RATE = 0.15;
const LANGS = ["en", "fr", "ar"] as const;

export function QuoteCalculator() {
  const { t, i18n } = useTranslation();
  const [source, setSource] = useState<string>("en");
  const [target, setTarget] = useState<string>("ar");
  const [words, setWords] = useState<string>("1500");
  const isRTL = ["ar"].includes(i18n.language);

  const cleanWords = useMemo(() => {
    const numeric = words.replace(/[^0-9]/g, "");
    return numeric === "" ? 0 : parseInt(numeric, 10);
  }, [words]);

  const price = useMemo(() => cleanWords * RATE, [cleanWords]);

  const handleWordsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const numeric = raw.replace(/[^0-9]/g, "");
    setWords(numeric);
  };

  return (
    <div className="relative rounded-3xl bg-surface-lowest p-8 shadow-elegant">
      <div className="absolute -top-3 left-6 rounded-full bg-gradient-gold px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-gold-foreground">
        {t("calculator.title")}
      </div>
      <p className="mt-2 text-sm text-muted-foreground">{t("calculator.subtitle")}</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Field label={t("calculator.sourceLang")}>
          <LangSelect value={source} onChange={setSource} />
        </Field>
        <Field label={t("calculator.targetLang")}>
          <LangSelect value={target} onChange={setTarget} />
        </Field>
        <Field label={t("calculator.words")} className="sm:col-span-2">
          <input
            type="text"
            inputMode="numeric"
            value={words}
            onChange={handleWordsChange}
            placeholder={t("calculator.wordsPlaceholder")}
            className="w-full rounded-xl bg-surface-low px-4 py-3 text-base font-semibold text-foreground outline-none transition-colors focus:bg-white focus:ring-2 focus:ring-ring"
          />
        </Field>
      </div>

      <div className="mt-6 flex items-end justify-between rounded-2xl bg-gradient-primary p-6 text-primary-foreground">
        <div>
          <div className="text-[11px] font-medium uppercase tracking-[0.18em] text-primary-foreground/70">{t("calculator.estimate")}</div>
          <div className="mt-1 font-display text-3xl font-extrabold sm:text-4xl">${price.toFixed(2)}</div>
          <div className="mt-1 text-xs text-primary-foreground/70">${RATE.toFixed(2)} {t("calculator.perWord")}</div>
        </div>
        <Link to="/quote" className="inline-flex items-center gap-2 rounded-full bg-gradient-gold px-4 py-2.5 text-sm font-semibold text-gold-foreground shadow-soft transition-transform hover:-translate-y-0.5">
          {t("calculator.cta")}
          <ArrowRight size={16} className={isRTL ? "rtl-flip" : ""} />
        </Link>
      </div>
    </div>
  );
}

function Field({ label, className = "", children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}

function LangSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const { t } = useTranslation();
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className="w-full rounded-xl bg-surface-low px-4 py-3 text-base font-semibold text-foreground outline-none focus:bg-white focus:ring-2 focus:ring-ring">
      {LANGS.map((l) => (
        <option key={l} value={l}>{t(`langs.${l}`)}</option>
      ))}
    </select>
  );
}