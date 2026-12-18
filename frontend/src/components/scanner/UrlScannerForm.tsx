"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, Link2, Loader2, Search } from "lucide-react";
import { DEMO_URLS } from "@/data/mockData";
import { validateUrl } from "@/lib/urlValidator";

export default function UrlScannerForm() {
  const router = useRouter();
  const [urlInput, setUrlInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const result = validateUrl(urlInput);
    if (!result.isValid || !result.normalizedUrl) {
      setError(result.error ?? "Format URL tidak valid.");
      return;
    }

    const targetUrl = result.normalizedUrl;
    setError(null);
    startTransition(() => {
      router.push(`/hasil?url=${encodeURIComponent(targetUrl)}`);
    });
  };

  const handleUseDemo = (demoUrl: string) => {
    setUrlInput(demoUrl);
    setError(null);
  };

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white/95 p-5 shadow-sm backdrop-blur-sm sm:p-6">
      <form onSubmit={handleSubmit} noValidate className="space-y-3">
        <label
          htmlFor="url-scanner-input"
          className="block text-sm font-medium text-slate-700"
        >
          Masukkan tautan yang ingin diperiksa
        </label>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Link2
              className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-slate-400"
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
              placeholder="Contoh: https://github.com/vercel/next.js"
              className={`h-12 w-full rounded-xl border bg-slate-50 pr-4 pl-11 text-sm text-slate-900 transition-colors outline-none placeholder:text-slate-400 focus:bg-white ${
                error
                  ? "border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-100"
                  : "border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              }`}
            />
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Memeriksa...
              </>
            ) : (
              <>
                <Search className="h-4 w-4" />
                Periksa Link
              </>
            )}
          </button>
        </div>

        {error && (
          <p
            role="alert"
            className="flex items-center gap-1.5 text-sm text-rose-600"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </p>
        )}
      </form>

      <div className="mt-5 border-t border-slate-100 pt-4">
        <p className="mb-2.5 text-xs font-medium tracking-wide text-slate-500 uppercase">
          Coba contoh URL simulasi
        </p>
        <div className="flex flex-wrap gap-2">
          {DEMO_URLS.map((demo) => (
            <button
              key={demo.label}
              type="button"
              onClick={() => handleUseDemo(demo.url)}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
            >
              <span>{demo.label}</span>
              <ArrowRight className="h-3 w-3 text-slate-400" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}