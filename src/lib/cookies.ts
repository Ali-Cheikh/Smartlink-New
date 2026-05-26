export type CookieCategory = "essential" | "analytics" | "preferences" | "marketing";

export type CookiePreferences = Record<CookieCategory, boolean>;

export const COOKIE_STORAGE_KEY = "smartlinklanguageservices.cookiePreferences";

export const defaultCookiePreferences: CookiePreferences = {
  essential: true,
  analytics: false,
  preferences: false,
  marketing: false,
};

export function readCookiePreferences(): CookiePreferences | null {
  if (typeof window === "undefined") return null;

  try {
    const stored = window.localStorage.getItem(COOKIE_STORAGE_KEY);
    if (!stored) return null;

    const parsed = JSON.parse(stored) as Partial<CookiePreferences>;
    return {
      essential: true,
      analytics: Boolean(parsed.analytics),
      preferences: Boolean(parsed.preferences),
      marketing: Boolean(parsed.marketing),
    };
  } catch {
    return null;
  }
}

export function writeCookiePreferences(preferences: CookiePreferences) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(COOKIE_STORAGE_KEY, JSON.stringify(preferences));
}

export function clearCookiePreferences() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(COOKIE_STORAGE_KEY);
}

export function preferenceSummary(preferences: CookiePreferences) {
  const enabled = Object.entries(preferences)
    .filter(([, isEnabled]) => isEnabled)
    .map(([category]) => category);

  return enabled.join(", ");
}