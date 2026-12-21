"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, Code2, Loader2, Search } from "lucide-react";
import { SIMULATION_URLS } from "@/data/mockData";
import { saveScanToHistory } from "@/lib/historyStorage";
import { validateUrl } from "@/lib/urlValidator";
import { isValidPredictResponse, type ScanResult } from "@/types/phishing";

function createScanId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `scan-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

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
    if (!validation.isValid || !validation.url) {
      setError(validation.error ?? "Format URL tidak valid.");
      return;
    }

    const targetUrl = validation.url;
    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: targetUrl }),
      });

      const payload: unknown = await response.json().catch(() => null);

      if (!response.ok) {
        const message =
          payload &&
          typeof payload === "object" &&
          "error" in payload &&
          typeof (payload as { error?: unknown }).error === "string"
            ? (payload as { error: string }).error
            : `Gagal memproses URL (HTTP ${response.status}).`;
        setError(message);
        setIsSubmitting(false);
        return;
      }

      if (!isValidPredictResponse(payload)) {
        setError(
          "Format respons dari backend tidak sesuai kontrak API (label, prediction, estimated_phishing_probability, note, dan 18 features)."
        );
        setIsSubmitting(false);
        return;
      }

      const scanResult: ScanResult = {
        ...payload,
        id: createScanId(),
        url: targetUrl,
        checkedAt: new Date().toISOString(),
      };

      saveScanToHistory(scanResult);
      setIsSubmitting(false);

      startTransition(() => {
        router.push(`/hasil?id=${encodeURIComponent(scanResult.id)}`);
      });
    } catch {
      setError(
        "Koneksi ke server backend gagal. Pastikan API backend sudah berjalan di http://127.0.0.1:8000 (jalankan: .\\.venv\\Scripts\\python.exe -m src.api)."
      );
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
          Masukkan teks URL yang ingin diperiksa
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
              disabled={isBusy}
              value={urlInput}
              onChange={(e) => {
                setUrlInput(e.target.value);
                if (error) setError(null);
              }}
              placeholder="https://example.test/demo?id=12 atau example.test/login"
              className={`h-11 w-full rounded-lg border bg-surface-lowest pr-4 pl-10 font-mono text-sm font-medium text-on-surface transition-colors duration-120 ease-out outline-none placeholder:text-outline disabled:opacity-60 ${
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
                <span>Periksa URL</span>
              </>
            )}
          </button>
        </div>

        <p className="text-xs text-on-surface-variant">
          Teks dikirim apa adanya tanpa menambah <code className="font-mono">https://</code> otomatis. Model hanya membaca teks URL dan tidak membuka situs.
        </p>

        {error && (
          <p
            role="alert"
            className="flex items-start gap-1.5 rounded-lg border border-error/25 bg-error-container/50 px-3 py-2 text-sm font-medium text-on-error-container"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-error" />
            <span>{error}</span>
          </p>
        )}
      </form>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-on-surface-variant">
          Isi cepat contoh simulasi:
        </span>
        {SIMULATION_URLS.map((demo) => (
          <button
            key={demo.id}
            type="button"
            disabled={isBusy}
            onClick={() => handleUseDemo(demo.url)}
            className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant/70 bg-surface-lowest px-3 py-1.5 text-xs font-medium whitespace-nowrap text-on-surface transition-colors duration-120 ease-out hover:border-primary/60 hover:bg-surface-variant/50 hover:text-primary disabled:opacity-60"
          >
            <span>{demo.label}</span>
            <ArrowRight className="h-3 w-3 text-outline" />
          </button>
        ))}
      </div>
    </div>
  );
}