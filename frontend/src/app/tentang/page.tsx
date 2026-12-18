import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Code2,
  Cpu,
  Database,
  Layers,
  Link2,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Tentang — PhishGuard",
  description:
    "Arsitektur antarmuka, status integrasi model, dan struktur data proyek PhishGuard.",
};

const PIPELINE_STEPS = [
  {
    step: "01",
    title: "Input URL",
    description:
      "Pengguna menempelkan tautan yang ingin diuji melalui form di halaman Beranda.",
    icon: Link2,
  },
  {
    step: "02",
    title: "Validasi Format",
    description:
      "Sisi client memeriksa skema protokol http/https, spasi, dan kelengkapan domain.",
    icon: ShieldCheck,
  },
  {
    step: "03",
    title: "Klasifikasi Risiko",
    description:
      "Saat ini memakai data simulasi lokal; nantinya diganti panggilan API model AI.",
    icon: Cpu,
  },
  {
    step: "04",
    title: "Skor & Indikator",
    description:
      "Halaman hasil merender gauge skor risiko, label status, serta rincian faktor URL.",
    icon: Layers,
  },
];

const ARCHITECTURE_STACK = [
  {
    label: "Framework",
    value: "Next.js 15 (App Router)",
    note: "Pemisahan rute otomatis di src/app/",
  },
  {
    label: "Styling",
    value: "Tailwind CSS v4",
    note: "Tata letak bento responsif & ringan",
  },
  {
    label: "Ikon & Bahasa",
    value: "TypeScript + Lucide React",
    note: "Tipe data terstruktur & konsisten",
  },
  {
    label: "Sumber Data",
    value: "Simulasi Lokal (mockData.ts)",
    note: "Siap diganti REST API backend / model",
  },
];

const API_CONTRACT_EXAMPLE = `{
  "id": "scan-123",
  "url": "http://198.51.100.24/login-verifikasi-akun@secure",
  "domain": "198.51.100.24",
  "status": "phishing", // "aman" | "mencurigakan" | "phishing"
  "riskScore": 93,      // 0 - 100
  "confidence": 96,     // 0 - 100
  "checkedAt": "2026-12-17T08:00:00.000Z",
  "summary": "Terdeteksi pola phishing klasik pada struktur URL.",
  "indicators": [
    {
      "id": "ip-host",
      "label": "Alamat IP Mentah",
      "value": "198.51.100.24",
      "severity": "high", // "low" | "medium" | "high"
      "description": "Situs resmi jarang meminta login lewat IP mentah."
    }
  ]
}`;

export default function TentangPage() {
  return (
    <div className="space-y-8 py-2 sm:py-4">
      {/* Header */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-linear-to-br from-white via-white to-indigo-50/60 p-6 shadow-sm sm:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-20 h-60 w-60 rounded-full bg-indigo-300/20 blur-3xl"
        />
        <div className="relative max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-200/80 bg-white/90 px-3 py-1 text-xs font-medium text-blue-700">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Dokumentasi Singkat Proyek</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Tentang PhishGuard
          </h1>
          <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
            PhishGuard adalah antarmuka web modern untuk membantu memeriksa dan
            memvisualisasikan risiko tautan phishing. Seluruh logika tampilan
            dipisahkan dari sumber data agar integrasi model klasifikasi bisa
            dilakukan mulus tanpa membongkar UI.
          </p>
        </div>
      </section>

      {/* Alur Sistem */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900 sm:text-xl">
            Alur Kerja Sistem
          </h2>
          <p className="text-sm text-slate-500">
            Tahapan dari tautan dimasukkan hingga ditampilkan sebagai laporan
            risiko.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PIPELINE_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.step}
                className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-200/70 ring-inset">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-xs font-bold text-slate-400">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-4 text-sm font-semibold tracking-tight text-slate-900 sm:text-base">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {item.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Stack + Kontrak Data */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="space-y-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <Database className="h-4 w-4" />
            </span>
            <h2 className="text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
              Fondasi Teknis
            </h2>
          </div>

          <div className="divide-y divide-slate-100">
            {ARCHITECTURE_STACK.map((row) => (
              <div key={row.label} className="py-3 first:pt-1 last:pb-0">
                <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                  {row.label}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-slate-900">
                  {row.value}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">{row.note}</p>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-600">
                Status Koneksi Model
              </span>
              <span className="rounded-full bg-amber-50 px-2.5 py-1 font-semibold text-amber-800">
                Menunggu Data Riil
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-5 rounded-3xl bg-slate-950 p-6 text-white shadow-lg lg:col-span-3">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/20 text-blue-300">
                <Code2 className="h-4 w-4" />
              </span>
              <h2 className="text-base font-semibold tracking-tight sm:text-lg">
                Format Respons JSON untuk Integrasi Model
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-slate-400 sm:text-sm">
              Sesuai tipe <code className="font-mono text-blue-300">ScanResult</code>{" "}
              di <code className="font-mono text-slate-200">src/types/phishing.ts</code>.
              Saat backend atau model klasifikasi siap, cukup kembalikan struktur
              ini agar seluruh UI langsung menampilkan data asli.
            </p>
            <div className="overflow-x-auto rounded-2xl border border-white/10 bg-slate-900/90 p-4">
              <pre className="font-mono text-xs leading-relaxed text-slate-200">
                <code>{API_CONTRACT_EXAMPLE}</code>
              </pre>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
            >
              <Search className="h-4 w-4" />
              <span>Coba Scanner</span>
            </Link>
            <Link
              href="/edukasi"
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/15"
            >
              <span>Baca Panduan Phishing</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}