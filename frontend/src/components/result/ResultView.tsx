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
  Sparkles,
  Unlock,
} from "lucide-react";
import {
  DEMO_URLS,
  MOCK_SCAN_RESULTS,
  getMockResultByUrl,
} from "@/data/mockData";
import { findSavedScanById } from "@/lib/historyStorage";
import type { PhishingStatus, ScanResult } from "@/types/phishing";
import StatusBadge from "./StatusBadge";
import RiskMeter from "./RiskMeter";
import FeatureBreakdown from "./FeatureBreakdown";

const HERO_CONTENT: Record<
  PhishingStatus,
  {
    headline: string;
    cardStyle: string;
    recommendations: string[];
  }
> = {
  aman: {
    headline: "Tautan Terlihat Aman",
    cardStyle: "border-safe/30 bg-surface-lowest",
    recommendations: [
      "Tetap pastikan nama domain sesuai dengan layanan resmi yang dituju.",
      "Hindari membagikan kode OTP atau password melalui pesan singkat.",
      "Periksa kembali alamat URL sebelum mengunduh file apa pun.",
    ],
  },
  mencurigakan: {
    headline: "Waspada, Tautan Mencurigakan",
    cardStyle: "border-warning/35 bg-surface-lowest",
    recommendations: [
      "Jangan langsung memasukkan data login atau informasi pribadi.",
      "Buka situs resmi secara manual lewat pencarian atau bookmark.",
      "Konfirmasi pengirim link bila tautan datang dari chat atau email.",
    ],
  },
  phishing: {
    headline: "Berbahaya! Terindikasi Phishing",
    cardStyle: "border-error/35 bg-surface-lowest",
    recommendations: [
      "Jangan klik atau buka halaman tersebut dari perangkat utama.",
      "Jangan masukkan username, password, nomor kartu, atau kode OTP.",
      "Jika telanjur login, segera ganti kata sandi dan aktifkan 2FA.",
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
  const queryUrl = searchParams.get("url");

  const [result, setResult] = useState<ScanResult | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [isLoading, setIsLoading] = useState(Boolean(queryId || queryUrl));

  useEffect(() => {
    let isActive = true;
    const controller = new AbortController();

    async function resolveResult() {
      if (!queryId && !queryUrl) {
        setResult(null);
        setIsSaved(false);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);

      if (queryId) {
        const saved = findSavedScanById(queryId);
        if (saved) {
          if (!isActive) return;
          setResult(saved);
          setIsSaved(true);
          setIsLoading(false);
          return;
        }

        const mockMatch = MOCK_SCAN_RESULTS.find((item) => item.id === queryId);
        if (mockMatch) {
          if (!isActive) return;
          setResult(mockMatch);
          setIsSaved(false);
          setIsLoading(false);
          return;
        }
      }

      if (queryUrl) {
        try {
          const response = await fetch("/api/scan", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url: queryUrl }),
            signal: controller.signal,
          });

          if (!isActive) return;

          if (response.ok) {
            const data = (await response.json()) as ScanResult;
            setResult(data);
          } else {
            setResult(getMockResultByUrl(queryUrl));
          }
          setIsSaved(false);
          setIsLoading(false);
          return;
        } catch (err) {
          if (err instanceof DOMException && err.name === "AbortError") {
            return;
          }
          if (!isActive) return;
          setResult(getMockResultByUrl(queryUrl));
          setIsSaved(false);
          setIsLoading(false);
          return;
        }
      }

      if (!isActive) return;
      setResult(null);
      setIsSaved(false);
      setIsLoading(false);
    }

    void resolveResult();

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [queryId, queryUrl]);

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
          Belum ada tautan yang diperiksa
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-on-surface-variant">
          Masukkan URL dari halaman Beranda atau pilih salah satu contoh
          simulasi di bawah untuk melihat tampilan analisis.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {DEMO_URLS.map((demo) => (
            <Link
              key={demo.label}
              href={`/hasil?url=${encodeURIComponent(demo.url)}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant/70 bg-surface-low px-3.5 py-2 text-xs font-medium text-on-surface transition-colors duration-120 ease-out hover:border-primary/60 hover:bg-surface-variant/60 hover:text-primary"
            >
              <span>{demo.label}</span>
              <ArrowRight className="h-3.5 w-3.5 text-outline" />
            </Link>
          ))}
        </div>

        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary transition-colors duration-120 ease-out hover:bg-primary-container"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Scanner</span>
        </Link>
      </div>
    );
  }

  const content = HERO_CONTENT[result.status];
  const isHttps = result.url.toLowerCase().startsWith("https://");
  const highCount = result.indicators.filter((i) => i.severity === "high").length;
  const mediumCount = result.indicators.filter(
    (i) => i.severity === "medium"
  ).length;
  const lowCount = result.indicators.filter((i) => i.severity === "low").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg border border-outline-variant/70 bg-surface-lowest px-4 py-2 text-xs font-medium text-on-surface transition-colors duration-120 ease-out hover:bg-surface-low sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4 text-primary" />
          <span>Periksa Link Lain</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2 text-xs text-on-surface-variant">
          {isSaved ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant/40 bg-surface-variant px-3 py-1.5 font-medium text-primary">
              <Check className="h-3.5 w-3.5" />
              <span>Tersimpan di Riwayat</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant/50 bg-surface-lowest px-3 py-1.5 font-medium">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              <span>Data Simulasi API</span>
            </span>
          )}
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
            <StatusBadge status={result.status} size="md" />

            <div className="space-y-2">
              <h1 className="font-display text-2xl font-bold tracking-tight text-on-surface sm:text-4xl">
                {content.headline}
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-on-surface-variant sm:text-base">
                {result.summary}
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

          <div className="flex justify-center rounded-xl border border-outline-variant/40 bg-surface-low p-5 lg:min-w-57.5">
            <RiskMeter
              score={result.riskScore}
              confidence={result.confidence}
              status={result.status}
            />
          </div>
        </div>
      </section>

      {/* Ringkasan 3 Kolom */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-outline-variant/60 bg-surface-lowest p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-on-surface-variant">
            <Globe className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>Domain Terdeteksi</span>
          </div>
          <p className="mt-2 truncate font-mono text-sm font-semibold text-on-surface">
            {result.domain}
          </p>
        </div>

        <div className="rounded-xl border border-outline-variant/60 bg-surface-lowest p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-on-surface-variant">
            {isHttps ? (
              <Lock className="h-4 w-4 text-safe" aria-hidden="true" />
            ) : (
              <Unlock className="h-4 w-4 text-error" aria-hidden="true" />
            )}
            <span>Protokol Koneksi</span>
          </div>
          <p
            className={`mt-2 text-sm font-semibold ${
              isHttps ? "text-safe" : "text-error"
            }`}
          >
            {isHttps ? "HTTPS (Terenkripsi)" : "HTTP (Tidak Terenkripsi)"}
          </p>
        </div>

        <div className="rounded-xl border border-outline-variant/60 bg-surface-lowest p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-on-surface-variant">
            <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>Ringkasan Indikator</span>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs font-semibold tabular-nums">
            <span className="rounded-full bg-error-container px-2.5 py-0.5 text-on-error-container">
              {highCount} Bahaya
            </span>
            <span className="rounded-full bg-warning-container px-2.5 py-0.5 text-on-warning-container">
              {mediumCount} Peringatan
            </span>
            <span className="rounded-full bg-safe-container px-2.5 py-0.5 text-on-safe-container">
              {lowCount} Aman
            </span>
          </div>
        </div>
      </section>

      {/* Rincian Indikator + Panel Rekomendasi */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <FeatureBreakdown indicators={result.indicators} />
        </div>

        <aside className="flex flex-col justify-between gap-6 rounded-xl border border-inverse-surface bg-inverse-surface p-6 text-inverse-on-surface">
          <div>
            <span className="inline-flex items-center rounded-full bg-inverse-on-surface/10 px-3 py-1 text-xs font-medium text-inverse-primary">
              Rekomendasi tindakan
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
              <span>Periksa Link Lain</span>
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