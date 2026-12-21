import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Cpu,
  Gauge,
  History,
  SearchX,
  ShieldCheck,
  Zap,
} from "lucide-react";
import UrlScannerForm from "@/components/scanner/UrlScannerForm";

const FEATURES = [
  {
    icon: Gauge,
    title: "Skor Risiko 0–100",
    description:
      "Gauge interaktif dan label status tegas (Aman, Mencurigakan, atau Phishing) agar cepat dibaca.",
    iconStyle: "bg-surface-variant text-primary",
  },
  {
    icon: SearchX,
    title: "Bedah Indikator URL",
    description:
      "Cek protokol HTTPS, alamat IP mentah, karakter '@', panjang URL, dan kata kunci sensitif.",
    iconStyle: "bg-error-container/75 text-error",
  },
  {
    icon: Cpu,
    title: "Siap Integrasi Model AI",
    description:
      "Struktur UI dipisah dari data simulasi sehingga endpoint model rekanmu tinggal dipasang nanti.",
    iconStyle: "bg-safe-container/85 text-safe",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-12">
      {/* Hero Card */}
      <section className="rounded-2xl border border-outline-variant/60 bg-surface-lowest px-5 py-10 sm:px-10 sm:py-12">
        <div className="mx-auto max-w-4xl space-y-6 text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant/40 bg-surface-variant/75 px-3.5 py-1 text-xs font-medium text-primary">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Mode UI • Data simulasi sementara</span>
          </div>

          <div className="space-y-3">
            <h1 className="font-display text-display-mobile font-bold tracking-tight text-on-surface sm:text-display-lg">
              Deteksi Link Phishing
              <br className="hidden sm:block" /> Sebelum Kamu{" "}
              <span className="text-primary">Klik</span>
            </h1>
            <p className="mx-auto max-w-xl text-sm leading-relaxed text-on-surface-variant sm:text-base">
              Tempel alamat tautan di bawah untuk melihat skor risiko, rincian
              indikator teknis, dan rekomendasi keamanan secara instan.
            </p>
          </div>

          <div className="mx-auto max-w-3xl pt-2 text-left">
            <UrlScannerForm />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-1 text-xs font-medium text-on-surface-variant">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
              3 Tingkat Status Risiko
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BarChart3
                className="h-4 w-4 text-on-surface-variant"
                aria-hidden="true"
              />
              Analisis Indikator URL
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Zap className="h-4 w-4 text-secondary" aria-hidden="true" />
              Siap Konek API Model
            </span>
          </div>
        </div>
      </section>

      {/* Grid Fitur & Pintasan (3 x 2) */}
      <section className="space-y-6">
        <div className="space-y-1">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-on-surface">
            Apa yang ditampilkan sistem?
          </h2>
          <p className="text-sm text-on-surface-variant">
            Gambaran fitur utama antarmuka klasifikasi tautan.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <article
                key={feature.title}
                className="rounded-xl border border-outline-variant/60 bg-surface-lowest p-6 transition-colors duration-220 ease-out hover:border-outline"
              >
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-lg ${feature.iconStyle}`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-on-surface">
                  {feature.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-on-surface-variant">
                  {feature.description}
                </p>
              </article>
            );
          })}

          {/* Kartu Gelap: Demo Langsung */}
          <Link
            href="/hasil?url=http%3A%2F%2F198.51.100.24%2Flogin-verifikasi-akun%40secure"
            className="group flex flex-col justify-between rounded-xl border border-inverse-surface bg-inverse-surface p-6 text-inverse-on-surface transition-colors duration-220 ease-out hover:bg-on-surface"
          >
            <div>
              <span className="inline-flex items-center rounded-full bg-error-container px-2.5 py-0.5 text-xs font-semibold text-on-error-container">
                Demo langsung
              </span>
              <h3 className="mt-3 font-display text-lg leading-snug font-semibold">
                Lihat Contoh Hasil Phishing
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-inverse-on-surface/75">
                Cek langsung tampilan gauge skor risiko tinggi dan rincian
                indikator bahaya di halaman hasil.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-inverse-primary transition-colors duration-120 ease-out group-hover:underline">
              <span>Buka Halaman Hasil</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-120 ease-out group-hover:translate-x-0.5" />
            </span>
          </Link>

          {/* Kartu Pintasan: Riwayat */}
          <Link
            href="/riwayat"
            className="group flex flex-col justify-between rounded-xl border border-outline-variant/60 bg-surface-lowest p-6 transition-colors duration-220 ease-out hover:border-primary/60"
          >
            <div>
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-container text-on-surface-variant">
                <History className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-semibold text-on-surface">
                Riwayat Pengecekan
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-on-surface-variant">
                Kelola daftar URL contoh yang pernah diperiksa lengkap dengan
                filter status dan pencarian.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary group-hover:underline">
              <span>Buka Riwayat</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-120 ease-out group-hover:translate-x-0.5" />
            </span>
          </Link>

          {/* Kartu Pintasan: Edukasi */}
          <Link
            href="/edukasi"
            className="group flex flex-col justify-between rounded-xl border border-outline-variant/60 bg-surface-lowest p-6 transition-colors duration-220 ease-out hover:border-primary/60"
          >
            <div>
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-container text-on-surface-variant">
                <BookOpen className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-semibold text-on-surface">
                Edukasi Anti-Phishing
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-on-surface-variant">
                Kenali pola URL palsu vs asli agar lebih mudah membedakan situs
                aman dan jebakan.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary group-hover:underline">
              <span>Pelajari Ciri</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-120 ease-out group-hover:translate-x-0.5" />
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
}