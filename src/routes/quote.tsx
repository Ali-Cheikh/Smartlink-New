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
  Loader2,
} from "lucide-react";
import { zipSync } from "fflate";
import { countWords, extractTextFromFile } from "@/utils/wordCount";

export const Route = createFileRoute("/quote")({
  component: QuotePage,
  head: () => ({
    meta: [
      { title: "Request a Quote – Smartlink Language Services" },
      {
        name: "description",
        content:
          "Request international translation and interpreting services specialized in English, French, and Arabic.",
      },
      { property: "og:title", content: "Request a Quote – Smartlink Language Services" },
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

type PreparedFile = {
  file: File;
  status: FileEntry["status"];
  error?: string;
};

type LinkEntry = {
  id: string;
  url: string;
  label?: string;
  required?: boolean;
};

const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
const IMAGE_FILE_REGEX = /\.(jpg|jpeg|png|gif|webp|bmp|tiff?)$/i;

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
    serviceType: "translation",
    deadline: "",
    reference: "",
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Supported languages
  const languages = ["en", "fr", "ar"] as const;
  const allServiceTypes = ["translation", "interpreting", "other"] as const;

  // interpreting specific
  const [interpretingMode, setInterpretingMode] = useState<"simultaneous" | "consecutive">("simultaneous");
  const [interpretingDate, setInterpretingDate] = useState("");
  const [interpretingLocation, setInterpretingLocation] = useState("");

  const handleFileChange = async (newFiles: FileList | null) => {
    if (!newFiles) return;

    const prepared = await Promise.all(
      Array.from(newFiles).map((file) => prepareUploadFile(file))
    );

    const addedFiles: FileEntry[] = prepared.map((preparedFile) => ({
      file: preparedFile.file,
      id: Math.random().toString(36).substring(2, 11),
      status: preparedFile.status,
      error: preparedFile.error,
    }));

    setFiles((prev) => [...prev, ...addedFiles]);

    // If some files cannot be compressed to the API-safe limit, add link fallback rows automatically.
    const failedForSize = addedFiles.filter(
      (entry) => entry.status === "error" && /4MB/i.test(entry.error || "")
    );

    if (failedForSize.length > 0) {
      setUseLinks(true);
      setLinks((prev) => {
        const existingLabels = new Set(prev.map((l) => l.label).filter(Boolean));
        const toAdd: LinkEntry[] = [];
        for (const failed of failedForSize) {
          if (existingLabels.has(failed.file.name)) continue;
          toAdd.push({
            id: Math.random().toString(36).substring(2, 11),
            url: "",
            label: failed.file.name,
            required: true,
          });
        }
        return [...prev, ...toAdd];
      });
    }

    // Extract word counts asynchronously
    for (const entry of addedFiles) {
      if (entry.status === "error") continue;
      const f = entry.file;
      const isImage = isImageFile(f);
      try {
        if (isImage) {
          updateFileEntry(entry.id, {
            status: "done",
            wordCount: null,
            error: t("quote.errorImageProcess"), // or keep original if preferred
          });
          continue;
        }
        updateFileEntry(entry.id, { status: "uploading" });
        const { text, isScanned } = await extractTextFromFile(f);
        const words = text.trim() ? countWords(text) : 0;
        updateFileEntry(entry.id, {
          status: "done",
          wordCount: words,
          error:
            isScanned && words === 0
              ? t("quote.errorScanned")
              : words === 0
              ? t("quote.errorNoText")
              : undefined,
        });
      } catch (err) {
        updateFileEntry(entry.id, { status: "error", error: t("quote.errorReadFile") });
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

    const validFiles = files.filter((f) => f.status !== "error");
    const normalizedLinks = links.map((l) => ({ ...l, url: l.url.trim() }));
    const providedLinks = normalizedLinks.map((l) => l.url).filter(Boolean);
    const hasRequiredMissing = normalizedLinks.some((l) => l.required && !l.url);

    if (formData.serviceType !== "interpreting" && hasRequiredMissing) {
      alert(t("quote.errors.missingFallbackLinks"));
      setLoading(false);
      return;
    }

    if (
      formData.serviceType !== "interpreting" &&
      validFiles.length === 0 &&
      providedLinks.length === 0
    ) {
      alert(t("quote.errors.linksOrFilesRequired"));
      setLoading(false);
      return;
    }

    if (
      formData.serviceType !== "interpreting" &&
      useLinks &&
      providedLinks.length === 0 &&
      validFiles.length === 0
    ) {
      alert(t("quote.errors.linksRequired"));
      setLoading(false);
      return;
    }

    const payload = {
      ...formData,
      submittedAt: new Date().toISOString(),
      links: formData.serviceType === "interpreting" ? [] : providedLinks,
      interpretingMode: formData.serviceType === "interpreting" ? interpretingMode : undefined,
      interpretingDate: formData.serviceType === "interpreting" ? interpretingDate : undefined,
      interpretingLocation: formData.serviceType === "interpreting" ? interpretingLocation : undefined,
    };

    try {
      const fileList = formData.serviceType === "interpreting" ? [] : validFiles.map((f) => f.file);
      await submitQuoteRequest(payload, fileList);
      setSubmitted(true);
    } catch (err) {
      console.error(err);
      alert((err as Error).message || t("quote.errors.submissionFailed"));
    } finally {
      setLoading(false);
    }
  };

  // Link submission state
  const [useLinks, setUseLinks] = useState(false);
  const [links, setLinks] = useState<LinkEntry[]>([]);

  function addLink(label?: string, required = false) {
    setLinks((s) => [
      ...s,
      { id: Math.random().toString(36).substring(2, 11), url: "", label, required },
    ]);
  }

  function updateLink(id: string, value: string) {
    setLinks((s) => s.map((l) => (l.id === id ? { ...l, url: value } : l)));
  }

  function removeLink(id: string) {
    setLinks((s) => s.filter((l) => l.id !== id));
  }

  return (
    <>
      {/* Hero Section */}
      <section className="relative bg-surface py-12 lg:py-20 overflow-hidden">
        <div className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-gradient-gold/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -right-20 h-72 w-72 rounded-full bg-gradient-primary/10 blur-3xl" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <div className="max-w-3xl">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-deep">
              {t("nav.quote")}
            </span>
            <h1 className="mt-4 font-display text-4xl font-extrabold text-primary sm:text-5xl lg:text-6xl whitespace-pre-wrap">
              {t("quote.title")}
            </h1>
            <p className="mt-4 text-base text-muted-foreground sm:text-xl">
              {t("quote.subtitle")}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="https://smartlinklanguageservices.com/login"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-surface-lowest px-5 py-2 text-sm font-semibold text-primary shadow-soft hover:bg-white transition-colors"
              >
                {t("quote.account.login")} <ArrowRight size={14} />
              </a>
              <a
                href="https://smartlinklanguageservices.com/register"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-white/50 px-5 py-2 text-sm font-semibold text-muted-foreground hover:text-primary transition-colors"
              >
                {t("quote.account.register")}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Form Section */}
      <section className="bg-surface-low pb-20 pt-6 lg:pb-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-10">
          {submitted ? (
            <div className="rounded-3xl bg-surface-lowest p-6 text-center shadow-elegant sm:p-12">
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
            <form onSubmit={onSubmit} className="space-y-8">
              {/* Service Selection */}
              <div className="rounded-3xl bg-surface-lowest p-5 shadow-elegant sm:p-8">
                <h2 className="font-display text-2xl font-bold text-primary">
                  {t("quote.service.heading")}
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  {t("quote.service.subheading")}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {allServiceTypes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        setFormData((p) => ({ ...p, serviceType: s }));
                        if (s === "interpreting") {
                          setUseLinks(false);
                          setLinks([]);
                          setFiles([]);
                        }
                      }}
                      className={`rounded-full px-4 py-2 text-sm font-medium ${formData.serviceType === s ? "bg-primary/10 text-primary" : "bg-surface-low text-muted-foreground"}`}
                    >
                      {t(`services.${s}.title`, { defaultValue: s })}
                    </button>
                  ))}
                </div>

                {formData.serviceType === "interpreting" && (
                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                        {t("quote.interpreting.mode")}
                      </label>
                      <div className="mt-2 flex gap-2">
                        <button
                          type="button"
                          onClick={() => setInterpretingMode("simultaneous")}
                          className={`rounded-full px-3 py-1.5 ${interpretingMode === "simultaneous" ? "bg-primary/10 text-primary" : "bg-surface-low text-muted-foreground"}`}
                        >
                          {t("quote.interpreting.simultaneous")}
                        </button>
                        <button
                          type="button"
                          onClick={() => setInterpretingMode("consecutive")}
                          className={`rounded-full px-3 py-1.5 ${interpretingMode === "consecutive" ? "bg-primary/10 text-primary" : "bg-surface-low text-muted-foreground"}`}
                        >
                          {t("quote.interpreting.consecutive")}
                        </button>
                      </div>
                    </div>
                    <InputField
                      label={t("quote.project.deadline")}
                      name="deadline"
                      type="date"
                      value={interpretingDate}
                      onChange={(e) => setInterpretingDate(e.target.value)}
                    />
                    <InputField
                      label={t("quote.project.location")}
                      name="location"
                      value={interpretingLocation}
                      onChange={(e) => setInterpretingLocation(e.target.value)}
                      placeholder={t("quote.interpreting.locationPlaceholder")}
                    />
                    <p className="sm:col-span-2 text-xs text-muted-foreground">
                      {t("quote.interpreting.noUploads")}
                    </p>
                  </div>
                )}
              </div>

              {/* Files Section */}
              {formData.serviceType !== "interpreting" && (
                <div className="rounded-3xl bg-surface-lowest p-5 shadow-elegant sm:p-8">
                  <h2 className="flex items-center gap-3 font-display text-2xl font-bold text-primary">
                    <UploadCloud className="h-6 w-6 text-gold-deep" />
                    {t("quote.upload.title")}
                  </h2>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {t("quote.upload.desc")} {t("quote.upload.multiple")}
                  </p>

                  {/* Upload mode toggle */}
                  <div className="mt-4 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setUseLinks(false)}
                      className={`rounded-full px-3 py-1.5 text-sm font-medium ${!useLinks ? "bg-primary/10 text-primary" : "bg-surface-low text-muted-foreground"}`}
                    >
                      {t("quote.upload.toggleFiles")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setUseLinks(true)}
                      className={`rounded-full px-3 py-1.5 text-sm font-medium ${useLinks ? "bg-primary/10 text-primary" : "bg-surface-low text-muted-foreground"}`}
                    >
                      {t("quote.upload.toggleLinks")}
                    </button>
                  </div>

                  {/* Dropzone or Links input */}
                  {!useLinks ? (
                    <div
                      className="group mt-6 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border/60 bg-surface-low p-6 transition-all hover:border-gold-deep/40 hover:bg-surface-lowest md:p-8"
                      onClick={() => fileInputRef.current?.click()}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        handleFileChange(e.dataTransfer.files);
                      }}
                    >
                      <UploadCloud size={40} className="text-gold-deep/60 transition-transform group-hover:scale-105" />
                      <p className="mt-3 text-center text-sm font-medium text-foreground">
                        {t("quote.upload.drop")}
                      </p>
                      <p className="mt-1 text-center text-xs text-muted-foreground">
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
                  ) : (
                    <div className="mt-6 space-y-3">
                      <p className="text-sm text-muted-foreground">
                        {t("quote.upload.linksDescription")}
                      </p>
                      {links.map((link) => (
                        <div key={link.id} className="space-y-1">
                          {link.label && (
                            <p className="text-xs text-muted-foreground">
                              {t("quote.upload.requiredFor")} {link.label}
                            </p>
                          )}
                          <div className="flex gap-2">
                            <input
                              value={link.url}
                              onChange={(e) => updateLink(link.id, e.target.value)}
                              placeholder={t("quote.upload.linkPlaceholder")}
                              className="w-full rounded-xl border border-border/60 bg-surface-low px-4 py-3 text-base text-foreground"
                            />
                            {!link.required && (
                              <button type="button" onClick={() => removeLink(link.id)} className="rounded-full p-2 text-muted-foreground hover:bg-red-50 hover:text-red-500">
                                <X size={16} />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                      <div>
                        <button type="button" onClick={() => addLink()} className="inline-flex items-center gap-2 rounded-xl border border-dashed border-border/60 bg-surface-low/50 py-2 px-3 text-sm">
                          <Plus size={14} /> {t("quote.upload.addLink")}
                        </button>
                      </div>
                    </div>
                  )}

                  {files.some((f) => f.status === "error") && (
                    <div className="mt-4 rounded-xl border border-amber-300/60 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                      <p>{t("quote.upload.fallbackNotice")}</p>
                      {!useLinks && (
                        <button
                          type="button"
                          onClick={() => setUseLinks(true)}
                          className="mt-2 inline-flex items-center gap-2 rounded-lg border border-amber-400/60 px-3 py-1.5 text-xs font-medium"
                        >
                          {t("quote.upload.toggleLinks")}
                        </button>
                      )}
                    </div>
                  )}

                  {/* File List */}
                  {files.length > 0 && (
                    <div className="mt-6 space-y-3 max-h-80 overflow-y-auto pr-1">
                      {files.map((entry) => (
                        <div
                          key={entry.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl bg-surface-low p-3 transition-all hover:bg-surface"
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            {entry.file.name.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                              <ImageIcon size={20} className="shrink-0 text-muted-foreground" />
                            ) : (
                              <FileText size={20} className="shrink-0 text-muted-foreground" />
                            )}
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium truncate" title={entry.file.name}>
                                {entry.file.name}
                              </p>
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-0.5">
                                {entry.status === "uploading" && (
                                  <span className="inline-flex items-center gap-1 text-xs text-amber-600">
                                    <Loader2 size={12} className="animate-spin" />
                                    {t("quote.upload.progress")}
                                  </span>
                                )}
                                {entry.wordCount != null && entry.status === "done" && (
                                  <span className="text-xs text-green-700">
                                    {entry.wordCount.toLocaleString()} {t("quote.wordCountPrefix")}
                                  </span>
                                )}
                                {entry.error && (
                                  <span className="text-xs text-amber-600">{entry.error}</span>
                                )}
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFile(entry.id)}
                            className="shrink-0 self-end sm:self-center rounded-full p-2 text-muted-foreground transition-colors hover:bg-red-50 hover:text-red-500"
                            aria-label={t("quote.upload.remove")}
                          >
                            <X size={16} />
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-border/60 bg-surface-low/50 py-3 text-sm font-medium text-muted-foreground transition-all hover:border-gold-deep/40 hover:bg-surface-low hover:text-primary"
                      >
                        <Plus size={16} />
                        {t("quote.upload.addMore")}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Project Details */}
              <div className="rounded-3xl bg-surface-lowest p-5 shadow-elegant sm:p-8">
                <h2 className="font-display text-2xl font-bold text-primary">
                  {t("quote.project.title")}
                </h2>
                <div className="mt-6 grid gap-5 sm:grid-cols-2">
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
                  {formData.serviceType !== "interpreting" && (
                    <InputField
                      label={t("quote.project.deadline")}
                      name="deadline"
                      type="date"
                      value={formData.deadline}
                      onChange={handleInputChange}
                    />
                  )}
                  <InputField
                    label={t("quote.project.reference")}
                    name="reference"
                    value={formData.reference}
                    onChange={handleInputChange}
                    placeholder={t("quote.project.referencePlaceholder")}
                  />
                </div>
              </div>

              {/* Contact Information */}
              <div className="rounded-3xl bg-surface-lowest p-5 shadow-elegant sm:p-8">
                <h2 className="font-display text-2xl font-bold text-primary">
                  {t("quote.steps.contact")}
                </h2>
                <div className="mt-6 grid gap-5 sm:grid-cols-2">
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
                  <div className="sm:col-span-2">
                    <TextareaField
                      label={t("quote.upload.message")}
                      name="message"
                      value={formData.message}
                      onChange={handleInputChange}
                      rows={4}
                      placeholder={t("quote.upload.messagePlaceholder")}
                    />
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-gradient-primary px-6 py-4 text-base font-semibold text-primary-foreground shadow-elegant transition-all hover:scale-[1.02] active:scale-100 disabled:opacity-60 disabled:hover:scale-100 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    {t("quote.sending")}
                  </>
                ) : (
                  t("quote.upload.submit")
                )}
              </button>
            </form>
          )}
        </div>
      </section>
    </>
  );
}

async function submitQuoteRequest(payload: Record<string, unknown>, files: File[]) {
  const filePayload = await Promise.all(
    files.map(async (file) => {
      const b64 = await fileToBase64(file);
      return {
        name: file.name,
        mimeType: file.type || "application/octet-stream",
        b64,
      };
    })
  );

  const res = await fetch("/api/quote", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ payload, files: filePayload }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Quote submission failed: ${text}`);
  }

  return res.json();
}

async function prepareUploadFile(file: File): Promise<PreparedFile> {
  if (file.size <= MAX_UPLOAD_BYTES) {
    return { file, status: "pending" };
  }

  const compressed = isImageFile(file)
    ? await compressImageFile(file, MAX_UPLOAD_BYTES)
    : await compressAnyFile(file);

  if (!compressed || compressed.size > MAX_UPLOAD_BYTES) {
    return {
      file,
      status: "error",
      error: isImageFile(file)
        ? "Image exceeds 4MB even after compression."
        : "File exceeds 4MB even after compression. Please reduce it or upload a smaller version.",
    };
  }

  return { file: compressed, status: "pending" };
}

function isImageFile(file: File) {
  return file.type.startsWith("image/") || IMAGE_FILE_REGEX.test(file.name);
}

async function compressImageFile(file: File, maxBytes: number): Promise<File | null> {
  const image = await loadImage(file);
  let quality = 0.85;
  let scale = 1;

  for (let attempt = 0; attempt < 6; attempt += 1) {
    const blob = await renderImageToBlob(image, scale, quality);
    if (!blob) return null;

    if (blob.size <= maxBytes) {
      const name = replaceExtension(file.name, "jpg");
      return new File([blob], name, { type: "image/jpeg" });
    }

    if (quality > 0.6) {
      quality = Math.max(0.6, quality - 0.1);
    } else {
      scale = Math.max(0.6, scale - 0.1);
    }
  }

  return null;
}

async function compressAnyFile(file: File): Promise<File | null> {
  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const zipBytes = zipSync(
      {
        [sanitizeArchiveName(file.name)]: bytes,
      },
      { level: 9 }
    );

    const zipName = `${stripExtension(file.name)}.zip`;
    const zipBuffer = toPlainArrayBuffer(zipBytes);
    return new File([zipBuffer], zipName, {
      type: "application/zip",
    });
  } catch (err) {
    console.error("Failed to compress file", err);
    return null;
  }
}

function renderImageToBlob(
  image: HTMLImageElement,
  scale: number,
  quality: number
): Promise<Blob | null> {
  const canvas = document.createElement("canvas");
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) return Promise.resolve(null);
  ctx.drawImage(image, 0, 0, width, height);

  return new Promise((resolve) => {
    canvas.toBlob(
      (blob) => resolve(blob),
      "image/jpeg",
      Math.min(0.9, Math.max(0.5, quality))
    );
  });
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to load image"));
    };
    img.src = url;
  });
}

async function fileToBase64(file: File) {
  const buf = await file.arrayBuffer();
  const bytes = new Uint8Array(buf);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function replaceExtension(name: string, ext: string) {
  const base = name.replace(/\.[^/.]+$/, "");
  return `${base}.${ext}`;
}

function stripExtension(name: string) {
  return name.replace(/\.[^/.]+$/, "") || name;
}

function sanitizeArchiveName(name: string) {
  return name.replace(/[\\/:*?\"<>|]/g, "_");
}

function toPlainArrayBuffer(bytes: Uint8Array) {
  const buffer = new ArrayBuffer(bytes.length);
  new Uint8Array(buffer).set(bytes);
  return buffer;
}

// ===== Reusable Styled Form Components =====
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
        className="w-full rounded-xl border border-border/60 bg-surface-low px-4 py-3 text-base text-foreground outline-none transition-all focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20"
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
        className="w-full rounded-xl border border-border/60 bg-surface-low px-4 py-3 text-base text-foreground outline-none transition-all focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20 resize-none"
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
        className="w-full rounded-xl border border-border/60 bg-surface-low px-4 py-3 text-base text-foreground outline-none transition-all focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20"
      >
        <option value="">— Select —</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}