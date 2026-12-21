"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Copy,
  Globe,
  Lock,
  Search,
  ShieldCheck,
  Unlock,
} from "lucide-react";
import { findSavedScanById } from "@/lib/historyStorage";
import { extractDisplayHostname } from "@/lib/urlValidator";
import type { PredictionClass, ScanResult } from "@/types/phishing";
import StatusBadge from "./StatusBadge";
import RiskMeter from "./RiskMeter";
import FeatureBreakdown from "./FeatureBreakdown";

const HERO_CONTENT: Record<
  PredictionClass,
  {
    headline: string;
    cardStyle: string;
    recommendations: string[];
  }
> = {
  legitimate: {
    headline: "Diprediksi Legitimate (1)",
    cardStyle: "border-safe/30 bg-surface-lowest",
    recommendations: [
      "Tetap verifikasi ejaan nama domain secara manual sebelum membuka situs.",
      "Prediksi hanya berdasarkan teks URL dan bukan jaminan keamanan situs.",
      "Jangan membagikan kode OTP atau kata sandi melalui tautan pesan singkat.",
    ],
  },
  phishing: {
    headline: "Diprediksi Phishing (0)",
    cardStyle: "border-error/35 bg-surface-lowest",
    recommendations: [
      "Jangan membuka tautan tersebut dari perangkat utama sebelum diverifikasi.",
      "Jangan memasukkan username, kata sandi, nomor kartu, atau kode OTP.",
      "Jika telanjur login, segera ganti kata sandi dan aktifkan autentikasi 2FA.",
    ],
  },
};

function formatCheckedAt(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "Baru saja";

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

function InlineLoadingSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="flex items-center justify-between">
        <div className="h-9 w-32 rounded-full bg-surface-container" />
        <div className="h-8 w-48 rounded-full bg-surface-container" />
      </div>
      <div className="h-64 rounded-2xl bg-surface-high" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="h-20 rounded-xl bg-surface-container" />
        <div className="h-20 rounded-xl bg-surface-container" />
        <div className="h-20 rounded-xl bg-surface-container" />
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="h-72 rounded-xl bg-surface-container lg:col-span-2" />
        <div className="h-72 rounded-xl bg-surface-highest" />
      </div>
    </div>
  );
}

export default function ResultView() {
  const searchParams = useSearchParams();
  const [copied, setCopied] = useState(false);

  const queryId = searchParams.get("id");
  const [result, setResult] = useState<ScanResult | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(queryId));

  useEffect(() => {
    if (!queryId) {
      setResult(null);
      setIsLoading(false);
      return;
    }

    const saved = findSavedScanById(queryId);
    setResult(saved);
    setIsLoading(false);
  }, [queryId]);

  const handleCopy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Abaikan jika browser membatasi izin clipboard
    }
  };

  if (isLoading) {
    return <InlineLoadingSkeleton />;
  }

  if (!result) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-outline-variant/60 bg-surface-lowest p-8 text-center sm:p-10">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-surface-variant text-primary">
          <Search className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-5 font-display text-2xl font-bold tracking-tight text-on-surface">
          Hasil scan tidak ditemukan
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-on-surface-variant">
          Masukkan teks URL dari halaman Beranda untuk menjalankan prediksi
          melalui API backend. Halaman ini hanya menampilkan hasil scan yang
          benar-benar berhasil dan tersimpan di riwayat lokal.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary transition-colors duration-120 ease-out hover:bg-primary-container"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Scanner</span>
          </Link>
          <Link
            href="/riwayat"
            className="inline-flex items-center gap-2 rounded-lg border border-outline-variant/70 bg-surface-low px-5 py-2.5 text-sm font-medium text-on-surface transition-colors duration-120 ease-out hover:bg-surface-container"
          >
            <span>Buka Riwayat</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  const content = HERO_CONTENT[result.prediction];
  const displayHost = extractDisplayHostname(result.url);
  const explicitHttps = result.features.explicit_https === 1;
  const probPercent = (result.estimated_phishing_probability * 100).toFixed(1);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg border border-outline-variant/70 bg-surface-lowest px-4 py-2 text-xs font-medium text-on-surface transition-colors duration-120 ease-out hover:bg-surface-low sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4 text-primary" />
          <span>Periksa URL Lain</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2 text-xs text-on-surface-variant">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant/40 bg-surface-variant px-3 py-1.5 font-medium text-primary">
            <Check className="h-3.5 w-3.5" />
            <span>Hasil Model Backend</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant/50 bg-surface-lowest px-3 py-1.5 tabular-nums">
            <Clock className="h-3.5 w-3.5 text-outline" />
            <span>{formatCheckedAt(result.checkedAt)} WIB</span>
          </span>
        </div>
      </div>

      {/* Hero Panel Vonis */}
      <section className={`rounded-2xl border p-6 sm:p-8 ${content.cardStyle}`}>
        <div className="grid items-center gap-8 lg:grid-cols-[1fr_auto]">
          <div className="min-w-0 space-y-4">
            <StatusBadge prediction={result.prediction} size="md" />

            <div className="space-y-2">
              <h1 className="font-display text-2xl font-bold tracking-tight text-on-surface sm:text-4xl">
                {content.headline}
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-on-surface-variant sm:text-base">
                {result.note}
              </p>
            </div>

            <div className="flex flex-col gap-2 rounded-xl border border-outline-variant/60 bg-surface-low p-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="min-w-0 font-mono text-xs font-medium break-all text-on-surface sm:text-sm">
                {result.url}
              </p>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-outline-variant/70 bg-surface-lowest px-3 py-1.5 text-xs font-medium text-on-surface transition-colors duration-120 ease-out hover:bg-surface-container"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-safe" />
                    <span className="text-safe">Disalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-outline" />
                    <span>Salin URL</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="flex justify-center rounded-xl border border-outline-variant/40 bg-surface-low p-5 lg:min-w-60">
            <RiskMeter
              probability={result.estimated_phishing_probability}
              prediction={result.prediction}
            />
          </div>
        </div>
      </section>

      {/* Ringkasan 3 Kolom */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-outline-variant/60 bg-surface-lowest p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-on-surface-variant">
            <Globe className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>Hostname Teks URL</span>
          </div>
          <p className="mt-2 truncate font-mono text-sm font-semibold text-on-surface">
            {displayHost}
          </p>
        </div>

        <div className="rounded-xl border border-outline-variant/60 bg-surface-lowest p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-on-surface-variant">
            {explicitHttps ? (
              <Lock className="h-4 w-4 text-safe" aria-hidden="true" />
            ) : (
              <Unlock className="h-4 w-4 text-warning" aria-hidden="true" />
            )}
            <span>Awalan HTTPS Eksplisit</span>
          </div>
          <p className="mt-2 text-sm font-semibold text-on-surface">
            {explicitHttps ? "Ya (1) — bukan bukti aman" : "Tidak (0)"}
          </p>
        </div>

        <div className="rounded-xl border border-outline-variant/60 bg-surface-lowest p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-on-surface-variant">
            <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>Output Model</span>
          </div>
          <p className="mt-2 text-sm font-semibold text-on-surface tabular-nums">
            Label {result.label} ({result.prediction}) • {probPercent}%
          </p>
        </div>
      </section>

      {/* 18 Fitur + Panel Rekomendasi */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <FeatureBreakdown features={result.features} />
        </div>

        <aside className="flex flex-col justify-between gap-6 rounded-xl border border-inverse-surface bg-inverse-surface p-6 text-inverse-on-surface">
          <div>
            <span className="inline-flex items-center rounded-full bg-inverse-on-surface/10 px-3 py-1 text-xs font-medium text-inverse-primary">
              Panduan manual
            </span>
            <h2 className="mt-4 font-display text-lg font-semibold tracking-tight">
              Langkah yang disarankan
            </h2>
            <ul className="mt-4 space-y-3">
              {content.recommendations.map((tip, index) => (
                <li
                  key={tip}
                  className="flex items-start gap-3 text-sm leading-relaxed text-inverse-on-surface/85"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-inverse-primary/20 text-[11px] font-bold text-inverse-primary tabular-nums">
                    {index + 1}
                  </span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2.5 border-t border-inverse-on-surface/15 pt-5">
            <Link
              href="/"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-inverse-primary px-4 py-2.5 text-sm font-semibold text-on-inverse-primary transition-opacity duration-120 ease-out hover:opacity-90"
            >
              <Search className="h-4 w-4" />
              <span>Periksa URL Lain</span>
            </Link>
            <Link
              href="/riwayat"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-inverse-on-surface/10 px-4 py-2.5 text-sm font-medium text-inverse-on-surface transition-colors duration-120 ease-out hover:bg-inverse-on-surface/15"
            >
              <span>Lihat Riwayat</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}