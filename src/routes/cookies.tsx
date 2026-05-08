import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { LegalPage } from "@/components/LegalPage";
import {
  CookiePreferences,
  defaultCookiePreferences,
  clearCookiePreferences,
  readCookiePreferences,
  writeCookiePreferences,
} from "@/lib/cookies";

export const Route = createFileRoute("/cookies")({
  head: () => ({
    meta: [
      { title: "Cookie Policy – Smartlink" },
      { name: "description", content: "How Smartlink uses cookies and similar technologies." },
    ],
  }),
  component: CookiesPage,
});
function CookiesPage() {
  const { t } = useTranslation();
  const [mounted, setMounted] = useState(false);
  const [preferences, setPreferences] = useState<CookiePreferences>(defaultCookiePreferences);

  useEffect(() => {
    setMounted(true);
    const stored = readCookiePreferences();
    if (stored) {
      setPreferences(stored);
    }
  }, []);

  const hasCustomPreferences = useMemo(
    () =>
      preferences.analytics || preferences.preferences || preferences.marketing || !preferences.essential,
    [preferences],
  );

  const updatePreference = <K extends keyof CookiePreferences>(key: K, value: CookiePreferences[K]) => {
    setPreferences((current) => {
      const next = { ...current, [key]: value };
      writeCookiePreferences(next);
      return next;
    });
  };

  const applyAll = () => {
    const next = {
      essential: true,
      analytics: true,
      preferences: true,
      marketing: true,
    };
    setPreferences(next);
    writeCookiePreferences(next);
  };

  const applyEssentialOnly = () => {
    setPreferences(defaultCookiePreferences);
    writeCookiePreferences(defaultCookiePreferences);
  };

  const resetStoredPreferences = () => {
    clearCookiePreferences();
    setPreferences(defaultCookiePreferences);
  };

  return (
    <>
      <LegalPage
        eyebrow={t("legal.cookies.eyebrow")}
        title={t("legal.cookies.title")}
        description={t("legal.cookies.description")}
        updated={t("legal.cookies.updated")}
        relatedPagesLabel={t("legal.common.relatedPages")}
        contactOfficeTitle={t("legal.common.contactOffice")}
        contactOfficeText={t("legal.common.contactOfficeText")}
        contactPageLabel={t("legal.common.contactPage")}
        requestQuoteLabel={t("legal.common.requestQuote")}
        sections={[
          t("legal.cookies.sections.what", { returnObjects: true }) as {
            title: string;
            paragraphs: string[];
          },
          t("legal.cookies.sections.choices", { returnObjects: true }) as {
            title: string;
            paragraphs: string[];
          },
          t("legal.cookies.sections.contact", { returnObjects: true }) as {
            title: string;
            paragraphs: string[];
          },
        ]}
        siblings={[
          { to: "/privacy", label: t("legal.cookies.siblings.privacy") },
          { to: "/terms", label: t("legal.cookies.siblings.terms") },
        ]}
      />

      <section className="bg-surface-low pb-20 lg:pb-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="rounded-3xl bg-surface-lowest p-6 shadow-elegant sm:p-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="font-display text-2xl font-bold text-primary">
                  {t("legal.cookies.preferences.title")}
                </h2>
                <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
                  {t("legal.cookies.preferences.description")}
                </p>
              </div>
              <div className="rounded-full bg-surface px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-gold-deep">
                {mounted
                  ? hasCustomPreferences
                    ? t("legal.cookies.preferences.status.custom")
                    : t("legal.cookies.preferences.status.essential")
                  : t("legal.cookies.preferences.status.loading")}
              </div>
            </div>

            <div className="mt-8 grid gap-4 lg:grid-cols-2">
              {[
                {
                  key: "essential" as const,
                  title: t("legal.cookies.preferences.cards.essential.title"),
                  description: t("legal.cookies.preferences.cards.essential.description"),
                  locked: true,
                },
                {
                  key: "analytics" as const,
                  title: t("legal.cookies.preferences.cards.analytics.title"),
                  description: t("legal.cookies.preferences.cards.analytics.description"),
                },
                {
                  key: "preferences" as const,
                  title: t("legal.cookies.preferences.cards.preferences.title"),
                  description: t("legal.cookies.preferences.cards.preferences.description"),
                },
                {
                  key: "marketing" as const,
                  title: t("legal.cookies.preferences.cards.marketing.title"),
                  description: t("legal.cookies.preferences.cards.marketing.description"),
                },
              ].map((item) => (
                <div key={item.key} className="rounded-2xl border border-border/50 bg-surface p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-base font-semibold text-primary">{item.title}</h3>
                      <p className="mt-1 text-sm leading-6 text-muted-foreground">{item.description}</p>
                    </div>
                    <Switch
                      checked={preferences[item.key]}
                      disabled={Boolean(item.locked)}
                      onCheckedChange={(checked) => updatePreference(item.key, checked)}
                    />
                  </div>
                  {item.locked ? (
                    <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-deep">
                      {t("legal.cookies.preferences.cards.essential.locked")}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>

            {mounted ? (
              <div className="mt-8 flex flex-wrap gap-3">
                <Button onClick={applyEssentialOnly} className="rounded-full">
                    {t("legal.cookies.preferences.actions.essentialOnly")}
                </Button>
                <Button onClick={applyAll} variant="outline" className="rounded-full">
                    {t("legal.cookies.preferences.actions.all")}
                </Button>
                <Button
                  onClick={resetStoredPreferences}
                  variant="ghost"
                  className="rounded-full"
                >
                    {t("legal.cookies.preferences.actions.clear")}
                </Button>
              </div>
            ) : null}
          </div>
        </div>
      </section>
    </>
  );
}