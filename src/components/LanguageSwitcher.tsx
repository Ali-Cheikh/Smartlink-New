// LanguageSwitcher.tsx (unchanged)
import { useTranslation } from "react-i18next";
import { LANGUAGE_OPTIONS, normalizeLanguage } from "@/i18n/languages";

export function LanguageSwitcher() {
  const { i18n, t } = useTranslation();
  const current = normalizeLanguage(i18n.resolvedLanguage || i18n.language);

  return (
    <div className="flex items-center gap-2">
      <label className="sr-only" htmlFor="language-switcher">Select language</label>
      <select
        id="language-switcher"
        value={current}
        onChange={(event) => i18n.changeLanguage(event.target.value)}
        className="min-w-[8rem] rounded-full border border-border/60 bg-surface-low px-3 py-2 text-sm font-medium text-foreground shadow-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 sm:hidden"
        aria-label="Select language"
      >
        {LANGUAGE_OPTIONS.map((option) => (
          <option key={option.code} value={option.code}>{t(option.labelKey)}</option>
        ))}
      </select>
      <div className="hidden items-center gap-1 rounded-full bg-surface-low/80 p-1 sm:flex">
        {LANGUAGE_OPTIONS.map((option) => {
          const isActive = current === option.code;
          return (
            <button
              key={option.code}
              onClick={() => i18n.changeLanguage(option.code)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-primary"
              }`}
              aria-label={`Switch to ${t(option.labelKey)}`}
              aria-pressed={isActive}
              type="button"
            >
              {t(option.labelKey)}
            </button>
          );
        })}
      </div>
    </div>
  );
}