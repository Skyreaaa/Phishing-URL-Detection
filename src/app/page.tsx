import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BookOpen,
  Clock,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import UrlScannerForm from "@/components/scanner/UrlScannerForm";

const FEATURES = [
  {
    icon: Activity,
    title: "Skor Risiko 0–100",
    description:
      "Gauge interaktif dan label status tegas (Aman, Mencurigakan, atau Phishing) agar cepat dibaca.",
    iconBg: "bg-blue-50 text-blue-600 ring-blue-200/60",
  },
  {
    icon: ShieldAlert,
    title: "Bedah Indikator URL",
    description:
      "Cek protokol HTTPS, alamat IP mentah, karakter '@', panjang URL, dan kata kunci sensitif.",
    iconBg: "bg-rose-50 text-rose-600 ring-rose-200/60",
  },
  {
    icon: Zap,
    title: "Siap Integrasi Model AI",
    description:
      "Struktur UI dipisah dari data simulasi sehingga endpoint model rekanmu tinggal dipasang nanti.",
    iconBg: "bg-emerald-50 text-emerald-600 ring-emerald-200/60",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-10 py-2 sm:py-6">
      <section className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-linear-to-br from-white via-white to-blue-50/70 px-5 py-10 shadow-sm sm:px-10 sm:py-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-blue-300/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-indigo-300/20 blur-3xl"
        />

        <div className="relative mx-auto max-w-3xl space-y-6 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-white/90 px-3.5 py-1.5 text-xs font-medium text-blue-700 shadow-2xs backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Mode UI • Data simulasi sementara</span>
          </div>

          <div className="space-y-3">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl sm:leading-tight">
              Deteksi Link Phishing Sebelum Kamu{" "}
              <span className="bg-linear-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Klik
              </span>
            </h1>
            <p className="mx-auto max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
              Tempel alamat tautan di bawah untuk melihat skor risiko, rincian
              indikator teknis, dan rekomendasi keamanan secara instan.
            </p>
          </div>

          <div className="pt-2 text-left">
            <UrlScannerForm />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-1 text-xs font-medium text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              3 Tingkat Status Risiko
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Activity className="h-4 w-4 text-blue-600" />
              Analisis Indikator URL
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Zap className="h-4 w-4 text-amber-500" />
              Siap Konek API Model
            </span>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900 sm:text-xl">
            Apa yang ditampilkan sistem?
          </h2>
          <p className="text-sm text-slate-500">
            Gambaran fitur utama antarmuka klasifikasi tautan.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <article
                key={feature.title}
                className="group rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
              >
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-2xl ring-1 ring-inset ${feature.iconBg}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold tracking-tight text-slate-900">
                  {feature.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {feature.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Link
          href="/hasil?url=http%3A%2F%2F198.51.100.24%2Flogin-verifikasi-akun%40secure"
          className="group flex flex-col justify-between rounded-3xl bg-slate-950 p-6 text-white shadow-sm transition-transform duration-200 hover:-translate-y-0.5"
        >
          <div>
            <span className="inline-flex items-center rounded-full bg-rose-500/20 px-2.5 py-1 text-[11px] font-semibold text-rose-300">
              Demo Langsung
            </span>
            <h3 className="mt-3 text-lg font-semibold tracking-tight">
              Lihat Contoh Hasil Phishing
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
              Cek langsung tampilan gauge skor risiko tinggi dan rincian
              indikator bahaya di halaman hasil.
            </p>
          </div>
          <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-blue-300 transition-colors group-hover:text-blue-200">
            Buka Halaman Hasil
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>

        <Link
          href="/riwayat"
          className="group flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
        >
          <div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700 transition-colors group-hover:bg-blue-50 group-hover:text-blue-600">
              <Clock className="h-5 w-5" />
            </span>
            <h3 className="mt-4 text-base font-semibold tracking-tight text-slate-900">
              Riwayat Pengecekan
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Kelola daftar URL contoh yang pernah diperiksa lengkap dengan
              filter status dan pencarian.
            </p>
          </div>
          <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 group-hover:text-blue-600">
            Buka Riwayat
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>

        <Link
          href="/edukasi"
          className="group flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
        >
          <div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700 transition-colors group-hover:bg-blue-50 group-hover:text-blue-600">
              <BookOpen className="h-5 w-5" />
            </span>
            <h3 className="mt-4 text-base font-semibold tracking-tight text-slate-900">
              Edukasi Anti-Phishing
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Kenali pola URL palsu vs asli agar lebih mudah membedakan situs
              aman dan jebakan.
            </p>
          </div>
          <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 group-hover:text-blue-600">
            Pelajari Ciri
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>
      </section>
    </div>
  );
}