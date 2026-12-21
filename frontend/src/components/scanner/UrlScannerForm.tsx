"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, Code2, Loader2, Search } from "lucide-react";
import { DEMO_URLS } from "@/data/mockData";
import { saveScanToHistory } from "@/lib/historyStorage";
import { validateUrl } from "@/lib/urlValidator";
import type { ScanResult } from "@/types/phishing";

export default function UrlScannerForm() {
  const router = useRouter();
  const [urlInput, setUrlInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPending, startTransition] = useTransition();

  const isBusy = isSubmitting || isPending;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const validation = validateUrl(urlInput);
    if (!validation.isValid || !validation.normalizedUrl) {
      setError(validation.error ?? "Format URL tidak valid.");
      return;
    }

    const targetUrl = validation.normalizedUrl;
    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: targetUrl }),
      });

      const payload = (await response.json().catch(() => null)) as
        | ScanResult
        | { error?: string }
        | null;

      if (!response.ok || !payload || !("riskScore" in payload)) {
        const message =
          payload && "error" in payload && typeof payload.error === "string"
            ? payload.error
            : "Gagal memproses URL. Silakan coba lagi.";
        setError(message);
        setIsSubmitting(false);
        return;
      }

      saveScanToHistory(payload);
      setIsSubmitting(false);

      startTransition(() => {
        router.push(
          `/hasil?id=${encodeURIComponent(payload.id)}&url=${encodeURIComponent(
            payload.url
          )}`
        );
      });
    } catch {
      setError("Koneksi ke server lokal gagal. Pastikan server masih aktif.");
      setIsSubmitting(false);
    }
  };

  const handleUseDemo = (demoUrl: string) => {
    setUrlInput(demoUrl);
    setError(null);
  };

  return (
    <div className="rounded-xl border border-outline-variant/60 bg-surface-low p-5 sm:p-6">
      <form onSubmit={handleSubmit} noValidate className="space-y-3">
        <label
          htmlFor="url-scanner-input"
          className="block text-sm font-semibold text-on-surface"
        >
          Masukkan tautan yang ingin diperiksa
        </label>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Code2
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-outline"
              aria-hidden="true"
            />
            <input
              id="url-scanner-input"
              type="text"
              inputMode="url"
              autoComplete="off"
              spellCheck={false}
              value={urlInput}
              onChange={(e) => {
                setUrlInput(e.target.value);
                if (error) setError(null);
              }}
              placeholder="https://github.com/vercel/next.js"
              className={`h-11 w-full rounded-lg border bg-surface-lowest pr-4 pl-10 font-mono text-sm font-medium text-on-surface transition-colors duration-120 ease-out outline-none placeholder:text-outline ${
                error
                  ? "border-error focus:border-error focus:ring-2 focus:ring-error-container"
                  : "border-outline-variant/80 focus:border-primary focus:ring-2 focus:ring-primary/15"
              }`}
            />
          </div>

          <button
            type="submit"
            disabled={isBusy}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-on-primary transition-colors duration-120 ease-out hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isBusy ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Memeriksa...</span>
              </>
            ) : (
              <>
                <Search className="h-4 w-4" />
                <span>Periksa Link</span>
              </>
            )}
          </button>
        </div>

        {error && (
          <p
            role="alert"
            className="flex items-center gap-1.5 text-sm font-medium text-error"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </p>
        )}
      </form>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-on-surface-variant">
          Coba contoh URL simulasi:
        </span>
        {DEMO_URLS.map((demo) => (
          <button
            key={demo.label}
            type="button"
            onClick={() => handleUseDemo(demo.url)}
            className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant/70 bg-surface-lowest px-3 py-1.5 text-xs font-medium whitespace-nowrap text-on-surface transition-colors duration-120 ease-out hover:border-primary/60 hover:bg-surface-variant/50 hover:text-primary"
          >
            <span>{demo.label}</span>
            <ArrowRight className="h-3 w-3 text-outline" />
          </button>
        ))}
      </div>
    </div>
  );
}