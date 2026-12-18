"use client";

import { useState } from "react";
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
import type { PhishingStatus, ScanResult } from "@/types/phishing";
import StatusBadge from "./StatusBadge";
import RiskMeter from "./RiskMeter";
import FeatureBreakdown from "./FeatureBreakdown";

const HERO_CONTENT: Record<
  PhishingStatus,
  {
    headline: string;
    cardStyle: string;
    glow: string;
    recommendations: string[];
  }
> = {
  aman: {
    headline: "Tautan Terlihat Aman",
    cardStyle:
      "border-emerald-200/70 bg-linear-to-br from-white via-white to-emerald-50/70",
    glow: "bg-emerald-300/25",
    recommendations: [
      "Tetap pastikan nama domain sesuai dengan layanan resmi yang dituju.",
      "Hindari membagikan kode OTP atau password melalui pesan singkat.",
      "Periksa kembali alamat URL sebelum mengunduh file apa pun.",
    ],
  },
  mencurigakan: {
    headline: "Waspada, Tautan Mencurigakan",
    cardStyle:
      "border-amber-200/70 bg-linear-to-br from-white via-white to-amber-50/70",
    glow: "bg-amber-300/25",
    recommendations: [
      "Jangan langsung memasukkan data login atau informasi pribadi.",
      "Buka situs resmi secara manual lewat pencarian atau bookmark.",
      "Konfirmasi pengirim link bila tautan datang dari chat atau email.",
    ],
  },
  phishing: {
    headline: "Bahaya! Terindikasi Phishing",
    cardStyle:
      "border-rose-200/70 bg-linear-to-br from-white via-white to-rose-50/75",
    glow: "bg-rose-300/25",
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

export default function ResultView() {
  const searchParams = useSearchParams();
  const [copied, setCopied] = useState(false);

  const queryId = searchParams.get("id");
  const queryUrl = searchParams.get("url");

  let result: ScanResult | null = null;
  if (queryId) {
    result = MOCK_SCAN_RESULTS.find((item) => item.id === queryId) ?? null;
  } else if (queryUrl) {
    result = getMockResultByUrl(queryUrl);
  }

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

  if (!result) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <Search className="h-6 w-6" />
        </div>
        <h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-900">
          Belum ada tautan yang diperiksa
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Masukkan URL dari halaman Beranda atau pilih salah satu contoh
          simulasi di bawah untuk melihat tampilan analisis.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {DEMO_URLS.map((demo) => (
            <Link
              key={demo.label}
              href={`/hasil?url=${encodeURIComponent(demo.url)}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
            >
              <span>{demo.label}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ))}
        </div>

        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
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
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 shadow-2xs transition-colors hover:border-slate-300 hover:bg-slate-50 sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Cek Link Lain</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5">
            <Sparkles className="h-3.5 w-3.5 text-blue-600" />
            Data Simulasi UI
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            {formatCheckedAt(result.checkedAt)} WIB
          </span>
        </div>
      </div>

      <section
        className={`relative overflow-hidden rounded-3xl border p-6 shadow-sm sm:p-8 ${content.cardStyle}`}
      >
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full blur-3xl ${content.glow}`}
        />

        <div className="relative grid items-center gap-8 lg:grid-cols-[1fr_auto]">
          <div className="min-w-0 space-y-4">
            <StatusBadge status={result.status} size="md" />

            <div className="space-y-2">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                {content.headline}
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
                {result.summary}
              </p>
            </div>

            <div className="flex flex-col gap-2 rounded-2xl border border-slate-200/80 bg-white/85 p-3 backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between">
              <p className="min-w-0 font-mono text-xs break-all text-slate-800 sm:text-sm">
                {result.url}
              </p>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span className="text-emerald-700">Disalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Salin URL</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="flex justify-center rounded-2xl border border-white/80 bg-white/75 p-5 shadow-xs backdrop-blur-sm lg:min-w-57.5">
            <RiskMeter
              score={result.riskScore}
              confidence={result.confidence}
              status={result.status}
            />
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Globe className="h-4 w-4 text-blue-600" />
            <span>Domain Terdeteksi</span>
          </div>
          <p className="mt-2 truncate font-mono text-sm font-semibold text-slate-900">
            {result.domain}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            {isHttps ? (
              <Lock className="h-4 w-4 text-emerald-600" />
            ) : (
              <Unlock className="h-4 w-4 text-rose-600" />
            )}
            <span>Protokol Koneksi</span>
          </div>
          <p
            className={`mt-2 text-sm font-semibold ${
              isHttps ? "text-emerald-700" : "text-rose-700"
            }`}
          >
            {isHttps ? "HTTPS (Terenkripsi)" : "HTTP (Tidak Terenkripsi)"}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <ShieldCheck className="h-4 w-4 text-slate-600" />
            <span>Ringkasan Indikator</span>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs font-semibold tabular-nums">
            <span className="rounded-full bg-rose-50 px-2 py-0.5 text-rose-700">
              {highCount} Bahaya
            </span>
            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-amber-800">
              {mediumCount} Peringatan
            </span>
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-emerald-700">
              {lowCount} Aman
            </span>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <FeatureBreakdown indicators={result.indicators} />
        </div>

        <aside className="flex flex-col justify-between gap-6 rounded-3xl bg-slate-950 p-6 text-white shadow-lg">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-slate-200">
              Rekomendasi Tindakan
            </span>
            <h2 className="mt-4 text-lg font-semibold tracking-tight">
              Langkah yang disarankan
            </h2>
            <ul className="mt-4 space-y-3">
              {content.recommendations.map((tip, index) => (
                <li
                  key={tip}
                  className="flex items-start gap-3 text-sm leading-relaxed text-slate-300"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-500/20 text-[11px] font-bold text-blue-300 tabular-nums">
                    {index + 1}
                  </span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2.5 border-t border-white/10 pt-5">
            <Link
              href="/"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
            >
              <Search className="h-4 w-4" />
              <span>Periksa Link Lain</span>
            </Link>
            <Link
              href="/riwayat"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/15"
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