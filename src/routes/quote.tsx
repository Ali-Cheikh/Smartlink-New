import { createFileRoute, Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { useState, useRef } from "react";
import {
  UploadCloud,
  FileText,
  CheckCircle2,
  ImageIcon,
  X,
  Plus,
  ArrowRight,
} from "lucide-react";
import { submitToAppsScript, generateOrderId } from "@/lib/appsScript";
import { countWords, extractTextFromFile } from "@/utils/wordCount";

export const Route = createFileRoute("/quote")({
  component: QuotePage,
  head: () => ({
    meta: [
      { title: "Request a Quote – Smartlink" },
      {
        name: "description",
        content:
          "Get an instant translation estimate or upload multiple documents for a tailored enterprise quote.",
      },
      { property: "og:title", content: "Request a Quote – Smartlink" },
      {
        property: "og:description",
        content: "Instant calculator + multi‑file upload for custom B2B proposals.",
      },
    ],
  }),
});

type FileEntry = {
  file: File;
  id: string;
  status: "pending" | "uploading" | "done" | "error";
  wordCount?: number | null;
  error?: string;
};

function QuotePage() {
  const { t } = useTranslation();
  const [files, setFiles] = useState<FileEntry[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    phone: "",
    message: "",
    sourceLang: "",
    targetLang: "",
    serviceType: "",
    industry: "",
    deadline: "",
    reference: "",
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Supported languages and services/industries could come from translations or static lists.
  // Here we use translation keys to populate dropdowns.
  const languages = ["en", "fr", "ar", "de", "es", "it", "pt", "zh", "ja"] as const;
  const serviceTypes = ["sworn", "dtp", "certification", "quality", "localization", "interpreting"] as const;
  const industries = ["legal", "financial", "medical", "government", "ngo", "corporate", "energy", "technical", "realEstate", "academic"] as const;

  const handleFileChange = async (newFiles: FileList | null) => {
    if (!newFiles) return;

    const addedFiles: FileEntry[] = Array.from(newFiles).map((file) => ({
      file,
      id: Math.random().toString(36).substr(2, 9),
      status: "pending",
    }));

    setFiles((prev) => [...prev, ...addedFiles]);

    // Extract word counts asynchronously
    for (const entry of addedFiles) {
      const f = entry.file;
      const isImage = /\.(jpg|jpeg|png|gif|webp|bmp|tiff?)$/i.test(f.name);
      try {
        if (isImage) {
          // No word extraction for images
          updateFileEntry(entry.id, { status: "done", wordCount: null, error: "Image file – word count unavailable" });
          continue;
        }
        updateFileEntry(entry.id, { status: "uploading" });
        const { text, isScanned } = await extractTextFromFile(f);
        const words = text.trim() ? countWords(text) : 0;
        updateFileEntry(entry.id, {
          status: "done",
          wordCount: words,
          error: isScanned && words === 0 ? "Scanned document – no text extracted" : words === 0 ? "No text could be extracted" : undefined,
        });
      } catch (err) {
        updateFileEntry(entry.id, { status: "error", error: "Failed to read file" });
      }
    }
  };

  const updateFileEntry = (id: string, updates: Partial<FileEntry>) => {
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, ...updates } : f)));
  };

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const orderId = generateOrderId("Q");

    // Build a summary of all files and word counts
    const fileSummary = files.map((f) => ({
      name: f.file.name,
      size: f.file.size,
      wordCount: f.wordCount,
      error: f.error,
    }));

    const payload = {
      orderId,
      serviceType: "quote-upload",
      sourceRoute: "/quote",
      submittedAt: new Date().toISOString(),
      project: {
        ...formData,
        files: fileSummary,
      },
    };

    try {
      // Submit to Apps Script with all files (if needed)
      const fileList = files.map((f) => f.file);
      await submitToAppsScript(payload, fileList);
      setSubmitted(true);
    } catch (err) {
      console.error(err);
      alert((err as Error).message || "Submission failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <section className="relative bg-surface py-16 lg:py-24">
        <div className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-gradient-gold/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -right-20 h-72 w-72 rounded-full bg-gradient-primary/10 blur-3xl" />
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="max-w-3xl">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-deep">
              {t("nav.quote")}
            </span>
            <h1 className="mt-4 font-display text-5xl font-extrabold text-primary sm:text-6xl">
              {t("quote.title")}
            </h1>
            <p className="mt-4 text-lg text-muted-foreground sm:text-xl">
              {t("quote.subtitle")}
            </p>
            {/* Account prompt */}
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/portal/login"
                className="inline-flex items-center gap-2 rounded-full bg-surface-lowest px-5 py-2 text-sm font-semibold text-primary shadow-soft hover:bg-white"
              >
                {t("quote.account.login")} <ArrowRight size={14} />
              </Link>
              <Link
                to="/portal/register"
                className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-white/50 px-5 py-2 text-sm font-semibold text-muted-foreground hover:text-primary"
              >
                {t("quote.account.register")}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-surface-low pb-24 pt-6 lg:pb-16 lg:py-10">
        <div className="mx-auto max-w-4xl px-6 lg:px-10">
          {submitted ? (
            <div className="rounded-3xl bg-surface-lowest p-8 text-center shadow-elegant sm:p-12">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gold-deep/10">
                <CheckCircle2 className="h-8 w-8 text-gold-deep" />
              </div>
              <h2 className="font-display text-2xl font-bold text-primary">
                {t("quote.confirmation.title")}
              </h2>
              <p className="mt-2 text-muted-foreground">
                {t("quote.confirmation.desc")}
              </p>
              <Link
                to="/"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-gradient-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-elegant transition-all hover:scale-105"
              >
                ← {t("quote.confirmation.backHome")}
              </Link>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="space-y-10">
              {/* Section 1: Files */}
              <div className="rounded-3xl bg-surface-lowest p-6 shadow-elegant sm:p-8">
                <h2 className="flex items-center gap-3 font-display text-2xl font-bold text-primary">
                  <UploadCloud className="h-6 w-6 text-gold-deep" />
                  {t("quote.upload.title")}
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  {t("quote.upload.desc")} {t("quote.upload.multiple")}
                </p>

                {/* Drop zone */}
                <div
                  className="mt-6 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border/60 bg-surface-low p-8 transition-colors hover:border-gold-deep/40"
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleFileChange(e.dataTransfer.files);
                  }}
                >
                  <UploadCloud size={40} className="text-gold-deep/60" />
                  <p className="mt-3 text-sm font-medium text-foreground">
                    {t("quote.upload.drop")}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {t("quote.upload.fileTypes")} – {t("quote.upload.maxSize")}
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    className="hidden"
                    accept=".pdf,.doc,.docx,.txt,.xlsx,.pptx,.zip,.jpg,.jpeg,.png"
                    onChange={(e) => handleFileChange(e.target.files)}
                  />
                </div>

                {/* File list */}
                {files.length > 0 && (
                  <div className="mt-6 space-y-3">
                    {files.map((entry) => (
                      <div
                        key={entry.id}
                        className="flex items-center justify-between rounded-xl bg-surface-low p-4"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {entry.file.name.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                            <ImageIcon size={20} className="text-muted-foreground" />
                          ) : (
                            <FileText size={20} className="text-muted-foreground" />
                          )}
                          <div className="truncate">
                            <p className="text-sm font-medium truncate">{entry.file.name}</p>
                            {entry.status === "uploading" && (
                              <p className="text-xs text-amber-600">Processing...</p>
                            )}
                            {entry.wordCount != null && entry.status === "done" && (
                              <p className="text-xs text-green-700">
                                {entry.wordCount.toLocaleString()} words
                              </p>
                            )}
                            {entry.error && (
                              <p className="text-xs text-amber-600">{entry.error}</p>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFile(entry.id)}
                          className="ml-2 rounded-full p-1 text-muted-foreground hover:text-red-500"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ))}
                    {/* Add more button */}
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-border/60 py-3 text-sm font-medium text-muted-foreground hover:border-gold-deep/40 hover:text-primary"
                    >
                      <Plus size={16} />
                      Add more files
                    </button>
                  </div>
                )}
              </div>

              {/* Section 2: Project details */}
              <div className="rounded-3xl bg-surface-lowest p-6 shadow-elegant sm:p-8">
                <h2 className="font-display text-2xl font-bold text-primary">
                  {t("quote.project.title")}
                </h2>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <SelectField
                    label={t("quote.project.sourceLang")}
                    name="sourceLang"
                    value={formData.sourceLang}
                    onChange={handleInputChange}
                    options={languages.map((l) => ({ value: l, label: t(`langs.${l}`) }))}
                  />
                  <SelectField
                    label={t("quote.project.targetLang")}
                    name="targetLang"
                    value={formData.targetLang}
                    onChange={handleInputChange}
                    options={languages.map((l) => ({ value: l, label: t(`langs.${l}`) }))}
                  />
                  <SelectField
                    label={t("quote.project.serviceType")}
                    name="serviceType"
                    value={formData.serviceType}
                    onChange={handleInputChange}
                    options={serviceTypes.map((s) => ({
                      value: s,
                      label: t(`services.${s}.title`),
                    }))}
                  />
                  <SelectField
                    label={t("quote.project.industry")}
                    name="industry"
                    value={formData.industry}
                    onChange={handleInputChange}
                    options={industries.map((i) => ({
                      value: i,
                      label: t(`home.explore.industries.${i}.title`),
                    }))}
                  />
                  <InputField
                    label={t("quote.project.deadline")}
                    name="deadline"
                    type="date"
                    value={formData.deadline}
                    onChange={handleInputChange}
                  />
                  <InputField
                    label={t("quote.project.reference")}
                    name="reference"
                    value={formData.reference}
                    onChange={handleInputChange}
                    placeholder="e.g. Q2 Marketing Contract"
                  />
                </div>
              </div>

              {/* Section 3: Contact info */}
              <div className="rounded-3xl bg-surface-lowest p-6 shadow-elegant sm:p-8">
                <h2 className="font-display text-2xl font-bold text-primary">
                  {t("quote.steps.contact")}
                </h2>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <InputField
                    label={t("quote.upload.name")}
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                  />
                  <InputField
                    label={t("quote.upload.email")}
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                  />
                  <InputField
                    label={t("quote.upload.company")}
                    name="company"
                    value={formData.company}
                    onChange={handleInputChange}
                  />
                  <InputField
                    label={t("quote.upload.phone")}
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="mt-4">
                  <TextareaField
                    label={t("quote.upload.message")}
                    name="message"
                    value={formData.message}
                    onChange={handleInputChange}
                    rows={4}
                    placeholder={t("quote.upload.message")}
                  />
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-gradient-primary px-6 py-4 text-base font-semibold text-primary-foreground shadow-elegant transition-all hover:scale-105 disabled:opacity-50"
              >
                {loading ? t("quote.sending") : t("quote.upload.submit")}
              </button>
            </form>
          )}
        </div>
      </section>
    </>
  );
}

// ===== Reusable form field components =====
function InputField({
  label,
  name,
  ...rest
}: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </span>
      <input
        name={name}
        {...rest}
        className="w-full rounded-xl border border-border/60 bg-surface-low px-4 py-3 text-base text-foreground outline-none transition focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20"
      />
    </label>
  );
}

function TextareaField({
  label,
  name,
  ...rest
}: { label: string } & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </span>
      <textarea
        name={name}
        {...rest}
        className="w-full rounded-xl border border-border/60 bg-surface-low px-4 py-3 text-base text-foreground outline-none transition focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20 resize-none"
      />
    </label>
  );
}

function SelectField({
  label,
  name,
  options,
  value,
  onChange,
}: {
  label: string;
  name: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </span>
      <select
        name={name}
        value={value}
        onChange={onChange}
        className="w-full rounded-xl border border-border/60 bg-surface-low px-4 py-3 text-base text-foreground outline-none transition focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20"
      >
        <option value="">--</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}