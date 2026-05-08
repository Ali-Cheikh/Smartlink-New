import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import {
  CookiePreferences,
  defaultCookiePreferences,
  readCookiePreferences,
  writeCookiePreferences,
} from "@/lib/cookies";

export function CookieConsentBanner() {
  const { t } = useTranslation();
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setMounted(true);
    const stored = readCookiePreferences();
    setVisible(!stored);
  }, []);

  const savePreferences = (nextPreferences: CookiePreferences) => {
    writeCookiePreferences(nextPreferences);
    setVisible(false);
  };

  const resetPreferences = () => savePreferences(defaultCookiePreferences);

  if (!mounted || !visible) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 px-3 pb-3 sm:px-4 sm:pb-4 lg:px-6">
      <div className="mx-auto max-w-4xl overflow-hidden rounded-2xl border border-border/60 bg-surface/96 shadow-xl backdrop-blur">
        <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-5 sm:p-5">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-deep">
                {t("cookieBanner.badge")}
              </span>
              <span className="rounded-full bg-surface-low px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-foreground/60">
                {t("cookieBanner.miniNote")}
              </span>
            </div>
            <h2 className="mt-2 font-display text-lg font-bold leading-tight text-primary sm:text-xl">
              {t("cookieBanner.title")}
            </h2>
            <p className="mt-2 max-w-2xl text-xs leading-5 text-muted-foreground sm:text-sm">
              {t("cookieBanner.description")}
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:min-w-[240px] sm:items-stretch">
            <Button
              onClick={() =>
                savePreferences({
                  essential: true,
                  analytics: true,
                  preferences: true,
                  marketing: true,
                })
              }
              className="w-full rounded-full"
            >
              {t("cookieBanner.acceptAll")}
            </Button>
            <div className="grid grid-cols-2 gap-2">
              <Button
                onClick={() => savePreferences(defaultCookiePreferences)}
                variant="outline"
                className="w-full rounded-full"
              >
                {t("cookieBanner.essentials")}
              </Button>
              <Button
                variant="ghost"
                className="w-full rounded-full"
                onClick={() => {
                  resetPreferences();
                }}
              >
                {t("cookieBanner.reset")}
              </Button>
            </div>
            <Link
              to="/cookies"
              className="text-center text-xs font-medium text-primary underline-offset-4 hover:underline"
            >
              {t("cookieBanner.manageDetails")}
            </Link>
          </div>
        </div>

        <div className="border-t border-border/60 bg-surface-lowest px-4 py-3 text-[11px] leading-5 text-muted-foreground sm:px-5">
          {t("cookieBanner.footerNote")}
        </div>
      </div>
    </div>
  );
}