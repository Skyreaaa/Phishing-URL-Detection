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
    "Arsitektur integrasi API lokal, kontrak JSON resmi, dan batasan model PhishGuard.",
};

const PIPELINE_STEPS = [
  {
    step: "01",
    title: "Input Teks URL",
    description:
      "Pengguna menempelkan teks URL. Frontend tidak menambahkan skema https:// otomatis.",
    icon: Link2,
  },
  {
    step: "02",
    title: "Proxy Next.js",
    description:
      "Route handler POST /api/predict meneruskan body JSON ke http://127.0.0.1:8000/api/predict.",
    icon: ShieldCheck,
  },
  {
    step: "03",
    title: "Ekstraksi 18 Fitur",
    description:
      "Backend mengekstraksi 18 nilai numerik dari teks URL tanpa membuka situs atau DNS lookup.",
    icon: Cpu,
  },
  {
    step: "04",
    title: "Prediksi 2 Kelas",
    description:
      "Model Random Forest mengembalikan label 0 (phishing) atau 1 (legitimate) beserta probabilitasnya.",
    icon: Layers,
  },
];

const ARCHITECTURE_STACK = [
  {
    label: "Framework Frontend",
    value: "Next.js 15 (App Router)",
    note: "Proxy server-side di src/app/api/predict/route.ts",
  },
  {
    label: "Backend Lokal",
    value: "Python HTTP API (src.api)",
    note: "Berjalan di http://127.0.0.1:8000 (tanpa CORS browser)",
  },
  {
    label: "Model Klasifikasi",
    value: "Random Forest 80:20 (2 Kelas)",
    note: "Label 0 = phishing, Label 1 = legitimate",
  },
  {
    label: "Batasan Analisis",
    value: "Hanya Membaca Teks URL",
    note: "Tidak membuka situs, DNS lookup, isi halaman, atau cek sertifikat HTTPS",
  },
];

const API_CONTRACT_EXAMPLE = `{
  "label": 0, // 0 = phishing, 1 = legitimate
  "prediction": "phishing",
  "estimated_phishing_probability": 1.0, // 0 - 1 (bukan jaminan mutlak)
  "note": "Prediksi model, bukan jaminan keamanan. URL tidak dibuka.",
  "features": {
    "url_length": 31,
    "hostname_length": 12,
    "path_length": 5,
    "query_length": 5,
    "digit_count": 2,
    "letter_ratio": 0.7096774193548387,
    "dot_count": 1,
    "hyphen_count": 0,
    "underscore_count": 0,
    "at_count": 0,
    "percent_count": 0,
    "equals_count": 1,
    "ampersand_count": 0,
    "hostname_dot_count": 1,
    "path_segments": 1,
    "has_query": 1,
    "explicit_https": 1,
    "hostname_is_ip": 0
  }
}`;

export default function TentangPage() {
  return (
    <div className="space-y-10">
      {/* Header */}
      <section className="rounded-2xl border border-outline-variant/60 bg-surface-lowest p-6 sm:p-10">
        <div className="max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant/40 bg-surface-variant/75 px-3 py-1 text-xs font-medium text-primary">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Dokumentasi &amp; Kontrak API</span>
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-on-surface sm:text-4xl">
            Tentang PhishGuard
          </h1>
          <p className="text-sm leading-relaxed text-on-surface-variant sm:text-base">
            PhishGuard adalah antarmuka web yang terhubung ke API backend lokal
            berbasis model Random Forest dua kelas (Phishing dan Legitimate).
            Sistem hanya membaca teks URL untuk mengekstraksi 18 fitur numerik
            dan <strong>tidak membuka situs</strong>, tidak melakukan DNS
            lookup, tidak membaca isi halaman, dan tidak memeriksa sertifikat
            HTTPS.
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
            Tahapan dari teks URL dimasukkan hingga hasil model ditampilkan.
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
                Endpoint Backend
              </span>
              <span className="rounded-full bg-safe-container px-2.5 py-1 font-mono text-[11px] font-semibold text-on-safe-container">
                POST /api/predict
              </span>
            </div>
            <p className="mt-2 text-xs text-on-surface-variant">
              Error HTTP backend (<code className="font-mono">400</code>,{" "}
              <code className="font-mono">408</code>,{" "}
              <code className="font-mono">413</code>,{" "}
              <code className="font-mono">415</code>,{" "}
              <code className="font-mono">503</code>,{" "}
              <code className="font-mono">500</code>) diteruskan apa adanya
              tanpa diganti data simulasi.
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-5 rounded-xl border border-inverse-surface bg-inverse-surface p-6 text-inverse-on-surface lg:col-span-3">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-inverse-primary/20 text-inverse-primary">
                <Code2 className="h-4 w-4" aria-hidden="true" />
              </span>
              <h2 className="font-display text-base font-semibold tracking-tight sm:text-lg">
                Contoh Respons Resmi (docs/api.md)
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-inverse-on-surface/75 sm:text-sm">
              Sesuai kontrak{" "}
              <code className="font-mono text-inverse-primary">
                PredictApiResponse
              </code>{" "}
              di{" "}
              <code className="font-mono text-inverse-on-surface">
                src/types/phishing.ts
              </code>
              . Request menggunakan{" "}
              <code className="font-mono text-inverse-on-surface">
                {`POST /api/predict`}
              </code>{" "}
              dengan body{" "}
              <code className="font-mono text-inverse-on-surface">
                {`{"url":"https://example.test/demo?id=12"}`}
              </code>
              .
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