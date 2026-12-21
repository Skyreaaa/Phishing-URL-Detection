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
    title: "Estimasi Probabilitas Phishing",
    description:
      "Menampilkan output asli model dua kelas — Phishing (0) atau Legitimate (1) — beserta nilai estimated_phishing_probability × 100.",
    iconStyle: "bg-surface-variant text-primary",
  },
  {
    icon: SearchX,
    title: "18 Fitur Teks URL",
    description:
      "Backend mengekstraksi 18 angka dari teks URL (panjang, rasio huruf, simbol, jumlah titik, segmen path, HTTPS eksplisit, dan host IP).",
    iconStyle: "bg-error-container/75 text-error",
  },
  {
    icon: Cpu,
    title: "Tidak Membuka Situs",
    description:
      "Model Random Forest hanya membaca teks URL. Tidak ada permintaan ke situs target, DNS lookup, pembacaan isi halaman, atau cek sertifikat HTTPS.",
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
            <span>API Lokal • Random Forest 2 Kelas (Teks URL Saja)</span>
          </div>

          <div className="space-y-3">
            <h1 className="font-display text-display-mobile font-bold tracking-tight text-on-surface sm:text-display-lg">
              Deteksi Link Phishing
              <br className="hidden sm:block" /> Sebelum Kamu{" "}
              <span className="text-primary">Klik</span>
            </h1>
            <p className="mx-auto max-w-xl text-sm leading-relaxed text-on-surface-variant sm:text-base">
              Tempel teks URL di bawah untuk mengirimkannya ke API model lokal.
              Sistem hanya membaca teks URL (bukan membuka situs) dan
              mengembalikan prediksi Phishing (0) atau Legitimate (1).
            </p>
          </div>

          <div className="mx-auto max-w-3xl pt-2 text-left">
            <UrlScannerForm />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-1 text-xs font-medium text-on-surface-variant">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
              2 Kelas: Phishing (0) / Legitimate (1)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BarChart3
                className="h-4 w-4 text-on-surface-variant"
                aria-hidden="true"
              />
              18 Fitur Numerik URL
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Zap className="h-4 w-4 text-secondary" aria-hidden="true" />
              Tidak Membuka Situs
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
            Gambaran fitur utama yang terhubung langsung ke endpoint POST /api/predict.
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

          {/* Kartu Gelap: Dokumentasi API */}
          <Link
            href="/tentang"
            className="group flex flex-col justify-between rounded-xl border border-inverse-surface bg-inverse-surface p-6 text-inverse-on-surface transition-colors duration-220 ease-out hover:bg-on-surface"
          >
            <div>
              <span className="inline-flex items-center rounded-full bg-inverse-primary/20 px-2.5 py-0.5 text-xs font-semibold text-inverse-primary">
                Kontrak API
              </span>
              <h3 className="mt-3 font-display text-lg leading-snug font-semibold">
                Cara Kerja &amp; Batasan Model
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-inverse-on-surface/75">
                Lihat format JSON resmi dari backend, status error HTTP, dan
                batasan ekstraksi teks URL.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-inverse-primary transition-colors duration-120 ease-out group-hover:underline">
              <span>Buka Halaman Tentang</span>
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
                Kelola hasil scan asli yang berhasil diproses API lengkap dengan
                filter dua kelas dan pencarian.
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
                Panduan manual mengenali pola URL palsu vs asli untuk
                melengkapi hasil prediksi model.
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