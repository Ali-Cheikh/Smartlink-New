// DirectionProvider.tsx (unchanged, only for reference)
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { normalizeLanguage, RTL_LANGS } from "@/i18n/languages";

export function DirectionProvider({ children }: { children: React.ReactNode }) {
  const { i18n } = useTranslation();
  useEffect(() => {
    const lang = normalizeLanguage(i18n.resolvedLanguage || i18n.language);
    const dir = RTL_LANGS.includes(lang as (typeof RTL_LANGS)[number]) ? "rtl" : "ltr";
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang;
      document.documentElement.dir = dir;
    }
  }, [i18n.language, i18n.resolvedLanguage]);
  return <>{children}</>;
}