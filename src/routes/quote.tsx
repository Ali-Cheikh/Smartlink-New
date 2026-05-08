import { createFileRoute, Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { useState } from "react";
import { UploadCloud, FileText, CheckCircle2, ImageIcon } from "lucide-react";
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
          "Get an instant translation estimate or upload your document for a tailored enterprise quote.",
      },
      { property: "og:title", content: "Request a Quote – Smartlink" },
      {
        property: "og:description",
        content: "Instant calculator + secure document upload for custom proposals.",
      },
    ],
  }),
});

function QuotePage() {
  const { t } = useTranslation();
  const [file, setFile] = useState<File | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [wordCount, setWordCount] = useState<number | null>(null);
  const [counting, setCounting] = useState(false);
  const [countError, setCountError] = useState<string | null>(null);

  const isImageFile = (file: File): boolean => {
    const ext = file.name.split('.').pop()?.toLowerCase();
    return ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'tiff', 'tif'].includes(ext || '');
  };

  const onFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null;
    setFile(f);
    setCountError(null);
    
    if (!f) {
      setWordCount(null);
      return;
    }

    setCounting(true);
    try {
      const { text, isScanned } = await extractTextFromFile(f);
      const words = text.trim() ? countWords(text) : 0;
      setWordCount(words);
      
      if (isScanned && words > 0) {
        setCountError(null);
      } else if (isScanned && words === 0) {
        setCountError("Scanned document – text could not be extracted automatically. Please describe the content in the message below.");
      } else if (isImageFile(f) && words === 0) {
        setCountError("Images don't contain extractable text. Please describe your needs in the message below.");
      } else if (words === 0 && !isImageFile(f)) {
        setCountError("No text could be extracted from this file. It may be scanned or image‑based. Please describe the content below.");
      }
    } catch (err) {
      console.error(err);
      if (isImageFile(f)) {
        setCountError("Could not process this image. Please describe your needs manually.");
      } else {
        setCountError("Could not read the file. Please try another format or describe your needs manually.");
      }
      setWordCount(null);
    } finally {
      setCounting(false);
    }
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const form = e.target as HTMLFormElement;
    const customer = {
      name: (form.querySelector('input[name="name"]') as HTMLInputElement)?.value || "",
      email: (form.querySelector('input[name="email"]') as HTMLInputElement)?.value || "",
      message: (form.querySelector('textarea[name="message"]') as HTMLTextAreaElement)?.value || "",
    };

    let finalMessage = customer.message;
    if (file) {
      if (isImageFile(file)) {
        finalMessage = `[File: Image uploaded - manual word count required]\n${customer.message}`;
      } else if (wordCount !== null && wordCount > 0) {
        finalMessage = `[Word count: ${wordCount}]\n${customer.message}`;
      } else {
        finalMessage = `[File uploaded - word count unavailable (may be scanned/unreadable)]\n${customer.message}`;
      }
    }

    const orderId = generateOrderId("Q");
    const payload = {
      orderId,
      serviceType: "quote-upload",
      sourceRoute: "/quote",
      submittedAt: new Date().toISOString(),
      customer: {
        ...customer,
        message: finalMessage,
      },
    };

    try {
      await submitToAppsScript(payload, file ? [file] : []);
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
      <section className="bg-surface py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-deep">
            {t("nav.quote")}
          </span>
          <h1 className="mt-4 max-w-3xl font-display text-5xl font-extrabold text-primary sm:text-6xl">
            {t("quote.title")}
          </h1>
          <p className="mt-4 max-w-2xl text-base text-muted-foreground sm:text-lg">
            {t("quote.subtitle")}
          </p>
        </div>
      </section>

      <section className="bg-surface-low pb-24 py-6 lg:pb-16 lg:py-10">
        <div className="mx-auto max-w-3xl px-6 lg:px-10">
          <div className="rounded-2xl bg-surface-lowest p-6 shadow-elegant sm:p-8">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-primary text-primary-foreground">
              <UploadCloud size={22} />
            </div>
            <h2 className="mt-5 font-display text-2xl font-bold text-primary">
              {t("quote.upload.title")}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("quote.upload.desc")}
            </p>

            {submitted ? (
              <div className="mt-6 flex items-start gap-3 rounded-xl bg-surface-low p-5">
                <CheckCircle2 className="mt-0.5 shrink-0 text-gold-deep" size={22} />
                <div>
                  <div className="font-semibold text-primary">
                    {t("quote.upload.success")}
                  </div>
                  <Link
                    to="/"
                    className="mt-2 inline-block text-sm font-medium text-gold-deep hover:underline"
                  >
                    ← {t("nav.home")}
                  </Link>
                </div>
              </div>
            ) : (
              <form className="mt-6 space-y-4" onSubmit={onSubmit}>
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl bg-surface-low px-4 py-10 text-center transition-colors hover:bg-surface-low/70">
                  {file && isImageFile(file) ? (
                    <ImageIcon size={28} className="text-primary/70" />
                  ) : (
                    <FileText size={28} className="text-primary/70" />
                  )}
                  <span className="mt-3 text-sm font-medium text-foreground">
                    {file ? file.name : t("quote.upload.drop")}
                  </span>
                  <span className="mt-1 text-xs text-muted-foreground">
                    {t("quote.upload.fileTypes")}
                  </span>
                  <input
                    type="file"
                    className="sr-only"
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.xlsx,.pptx,.zip"
                    onChange={onFileChange}
                  />
                </label>

                {counting && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-primary/30 border-t-primary"></span>
                    Counting words…
                  </div>
                )}
                
                {countError && (
                  <div className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800 border border-amber-200">
                    {countError}
                  </div>
                )}
                
                {wordCount !== null && !counting && !countError && (
                  <div className="rounded-lg bg-green-50 p-3 text-sm border border-green-200">
                    <span className="text-green-800">
                      Word count: <span className="font-semibold">{wordCount.toLocaleString()}</span>
                    </span>
                    {wordCount === 0 && (
                      <span className="ml-2 text-amber-700">
                        (no text extracted – may be scanned/image‑based)
                      </span>
                    )}
                  </div>
                )}

                <Input name="name" label={t("quote.upload.name")} required />
                <Input name="email" label={t("quote.upload.email")} type="email" required />
                <Textarea 
                  name="message" 
                  label={t("quote.upload.message")} 
                  rows={4}
                  placeholder={file && isImageFile(file) ? "Please describe the image content, language pair, and any special requirements…" : t("quote.upload.message")}
                />

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-lg bg-gradient-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-soft transition-transform hover:-translate-y-0.5 disabled:opacity-50"
                >
                  {loading ? t("quote.sending") : t("quote.upload.submit")}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

function Input({
  label,
  ...rest
}: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </span>
      <input
        {...rest}
        className="w-full rounded-lg bg-surface-low px-4 py-3 text-base text-foreground outline-none focus:bg-white focus:ring-2 focus:ring-ring"
      />
    </label>
  );
}

function Textarea({
  label,
  ...rest
}: { label: string } & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </span>
      <textarea
        {...rest}
        className="w-full rounded-lg bg-surface-low px-4 py-3 text-base text-foreground outline-none focus:bg-white focus:ring-2 focus:ring-ring"
      />
    </label>
  );
}