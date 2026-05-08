import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { LegalPage } from "@/components/LegalPage";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service – Smartlink" },
      { name: "description", content: "Terms governing the use of Smartlink’s website and services." },
    ],
  }),
  component: TermsPage,
});

function TermsPage() {
  const { t } = useTranslation();

  return (
    <LegalPage
      eyebrow={t("legal.terms.eyebrow")}
      title={t("legal.terms.title")}
      description={t("legal.terms.description")}
      updated={t("legal.terms.updated")}
      relatedPagesLabel={t("legal.common.relatedPages")}
      contactOfficeTitle={t("legal.common.contactOffice")}
      contactOfficeText={t("legal.common.contactOfficeText")}
      contactPageLabel={t("legal.common.contactPage")}
      requestQuoteLabel={t("legal.common.requestQuote")}
      sections={[
        t("legal.terms.sections.website", { returnObjects: true }) as {
          title: string;
          paragraphs: string[];
        },
        t("legal.terms.sections.quotes", { returnObjects: true }) as {
          title: string;
          paragraphs: string[];
        },
        t("legal.terms.sections.limits", { returnObjects: true }) as {
          title: string;
          paragraphs: string[];
        },
      ]}
      siblings={[
        { to: "/privacy", label: t("legal.terms.siblings.privacy") },
        { to: "/cookies", label: t("legal.terms.siblings.cookies") },
      ]}
    />
  );
}