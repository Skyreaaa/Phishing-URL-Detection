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
    note: "Token desain CekTautan & tonal layering",
  },
  {
    label: "Tipografi & Ikon",
    value: "Sora, IBM Plex & Lucide React",
    note: "Angka tabular & font mono untuk URL",
  },
  {
    label: "Sumber Data",
    value: "Simulasi Lokal + API Route",
    note: "Siap disambungkan ke model AI backend",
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
    <div className="space-y-10">
      {/* Header */}
      <section className="rounded-2xl border border-outline-variant/60 bg-surface-lowest p-6 sm:p-10">
        <div className="max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant/40 bg-surface-variant/75 px-3 py-1 text-xs font-medium text-primary">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Dokumentasi Singkat Proyek</span>
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-on-surface sm:text-4xl">
            Tentang PhishGuard
          </h1>
          <p className="text-sm leading-relaxed text-on-surface-variant sm:text-base">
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
          <h2 className="font-display text-xl font-semibold tracking-tight text-on-surface">
            Alur Kerja Sistem
          </h2>
          <p className="text-sm text-on-surface-variant">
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
                className="rounded-xl border border-outline-variant/60 bg-surface-lowest p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-variant text-primary">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-xs font-medium text-outline tabular-nums">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-4 text-sm font-semibold text-on-surface sm:text-base">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-on-surface-variant sm:text-sm">
                  {item.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Stack + Kontrak JSON */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="space-y-4 rounded-xl border border-outline-variant/60 bg-surface-lowest p-6 lg:col-span-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface-container text-primary">
              <Database className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2 className="font-display text-base font-semibold tracking-tight text-on-surface sm:text-lg">
              Fondasi Teknis
            </h2>
          </div>

          <div className="divide-y divide-outline-variant/40">
            {ARCHITECTURE_STACK.map((row) => (
              <div key={row.label} className="py-3 first:pt-1 last:pb-0">
                <p className="text-[11px] font-semibold tracking-wider text-outline uppercase">
                  {row.label}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-on-surface">
                  {row.value}
                </p>
                <p className="mt-0.5 text-xs text-on-surface-variant">
                  {row.note}
                </p>
              </div>
            ))}
          </div>

          <div className="border-t border-outline-variant/40 pt-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-on-surface-variant">
                Status Koneksi Model
              </span>
              <span className="rounded-full bg-warning-container px-2.5 py-1 font-semibold text-on-warning-container">
                Menunggu Data Riil
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-5 rounded-xl border border-inverse-surface bg-inverse-surface p-6 text-inverse-on-surface lg:col-span-3">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-inverse-primary/20 text-inverse-primary">
                <Code2 className="h-4 w-4" aria-hidden="true" />
              </span>
              <h2 className="font-display text-base font-semibold tracking-tight sm:text-lg">
                Format Respons JSON untuk Integrasi Model
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-inverse-on-surface/75 sm:text-sm">
              Sesuai tipe{" "}
              <code className="font-mono text-inverse-primary">ScanResult</code>{" "}
              di{" "}
              <code className="font-mono text-inverse-on-surface">
                src/types/phishing.ts
              </code>
              . Saat backend atau model klasifikasi siap, cukup kembalikan
              struktur ini agar seluruh UI langsung menampilkan data asli.
            </p>
            <div className="overflow-x-auto rounded-lg border border-inverse-on-surface/10 bg-on-surface p-4">
              <pre className="font-mono text-xs leading-relaxed text-inverse-on-surface">
                <code>{API_CONTRACT_EXAMPLE}</code>
              </pre>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-inverse-on-surface/15 pt-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-lg bg-inverse-primary px-4 py-2.5 text-sm font-semibold text-on-inverse-primary transition-opacity duration-120 ease-out hover:opacity-90"
            >
              <Search className="h-4 w-4" />
              <span>Coba Scanner</span>
            </Link>
            <Link
              href="/edukasi"
              className="inline-flex items-center gap-2 rounded-lg bg-inverse-on-surface/10 px-4 py-2.5 text-sm font-medium text-inverse-on-surface transition-colors duration-120 ease-out hover:bg-inverse-on-surface/15"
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