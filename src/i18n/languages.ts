export const LANGUAGE_OPTIONS = [
  { code: "en", labelKey: "langs.en" },
  { code: "fr", labelKey: "langs.fr" },
  { code: "ar", labelKey: "langs.ar" },
] as const;

export const SUPPORTED_LANGUAGES = LANGUAGE_OPTIONS.map((option) => option.code);

export const DEFAULT_LANGUAGE = "en" as const;

export const RTL_LANGS = ["ar"] as const;

export function normalizeLanguage(code?: string) {
  return code?.split("-")[0] || DEFAULT_LANGUAGE;
}