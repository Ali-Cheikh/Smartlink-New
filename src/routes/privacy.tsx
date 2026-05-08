import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { LegalPage } from "@/components/LegalPage";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy – Smartlink" },
      { name: "description", content: "How Smartlink collects, uses, and protects your data." },
    ],
  }),
  component: PrivacyPage,
});
// … rest remains the same, all keys are from en.ts

function PrivacyPage() {
  const { t } = useTranslation();

  return (
    <LegalPage
      eyebrow={t("legal.privacy.eyebrow")}
      title={t("legal.privacy.title")}
      description={t("legal.privacy.description")}
      updated={t("legal.privacy.updated")}
      relatedPagesLabel={t("legal.common.relatedPages")}
      contactOfficeTitle={t("legal.common.contactOffice")}
      contactOfficeText={t("legal.common.contactOfficeText")}
      contactPageLabel={t("legal.common.contactPage")}
      requestQuoteLabel={t("legal.common.requestQuote")}
      sections={[
        t("legal.privacy.sections.information", { returnObjects: true }) as {
          title: string;
          paragraphs: string[];
        },
        t("legal.privacy.sections.use", { returnObjects: true }) as {
          title: string;
          paragraphs: string[];
        },
        t("legal.privacy.sections.retention", { returnObjects: true }) as {
          title: string;
          paragraphs: string[];
        },
      ]}
      siblings={[
        { to: "/terms", label: t("legal.privacy.siblings.terms") },
        { to: "/cookies", label: t("legal.privacy.siblings.cookies") },
      ]}
    />
  );
}