import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  Globe,
  KeyRound,
  Link2,
  Lock,
  MessageSquareWarning,
  Search,
  XCircle,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Edukasi Anti-Phishing — PhishGuard",
  description:
    "Panduan mengenali ciri tautan phishing beserta perbandingan contoh URL asli dan tiruan.",
};

const URL_COMPARISONS = [
  {
    title: "Alamat IP Mentah vs Nama Domain Resmi",
    safeUrl: "https://github.com/login",
    fakeUrl: "http://198.51.100.24/github-login-verify",
    reason:
      "Layanan resmi memakai domain terdaftar, bukan deretan angka IP mentah tanpa enkripsi HTTPS.",
  },
  {
    title: "Penyisipan Karakter '@' untuk Mengecoh",
    safeUrl: "https://akun.contoh-layanan.id/keamanan",
    fakeUrl: "https://contoh-layanan.id@login-palsu.example.xyz/reset",
    reason:
      "Browser mengabaikan teks sebelum '@' dan mengarahkan halaman ke domain di belakangnya.",
  },
  {
    title: "Subdomain Berlebih & Kata Mendesak",
    safeUrl: "https://docs.contoh-layanan.id/bantuan",
    fakeUrl: "https://contoh-layanan.id.verifikasi-hadiah.example.click/claim",
    reason:
      "Domain asli sebenarnya selalu berada tepat sebelum ekstensi utama (di contoh palsu: example.click).",
  },
];

const PHISHING_SIGNS = [
  {
    icon: Globe,
    title: "Ejaan Domain Sedikit Berubah",
    description:
      "Waspadai huruf diganti angka atau ditambah huruf ganda (misalnya '0' menggantikan 'o' atau 'rn' menyerupai 'm').",
    iconStyle: "bg-blue-50 text-blue-600 ring-blue-200/70",
  },
  {
    icon: Lock,
    title: "Gembok HTTPS Bukan Jaminan",
    description:
      "Situs phishing modern tetap bisa memasang SSL/HTTPS gratis. Selalu cek nama domain, bukan hanya ikon gembok.",
    iconStyle: "bg-amber-50 text-amber-600 ring-amber-200/70",
  },
  {
    icon: MessageSquareWarning,
    title: "Nada Mendesak atau Hadiah",
    description:
      "Pesan seperti 'akun diblokir dalam 24 jam' atau 'klaim voucher sekarang' dirancang agar pengguna terburu-buru.",
    iconStyle: "bg-rose-50 text-rose-600 ring-rose-200/70",
  },
  {
    icon: Link2,
    title: "URL Panjang & Tanda Hubung Berlebih",
    description:
      "Tautan panjang penuh parameter acak dan banyak tanda '-' sering dipakai untuk menyamarkan domain tujuan.",
    iconStyle: "bg-indigo-50 text-indigo-600 ring-indigo-200/70",
  },
  {
    icon: Eye,
    title: "Tautan Dipendekkan Tanpa Konteks",
    description:
      "Shortlink menyembunyikan alamat asli. Pastikan kamu tahu sumbernya sebelum membukanya dari chat atau email.",
    iconStyle: "bg-slate-100 text-slate-700 ring-slate-200",
  },
  {
    icon: KeyRound,
    title: "Meminta OTP atau Password",
    description:
      "Tidak ada pihak layanan resmi yang meminta kode OTP, PIN, atau kata sandi melalui tautan pesan singkat.",
    iconStyle: "bg-emerald-50 text-emerald-600 ring-emerald-200/70",
  },
];

const EMERGENCY_STEPS = [
  {
    title: "Putuskan interaksi segera",
    detail:
      "Tutup tab browser dan jangan mengunduh file atau menyetujui notifikasi izin apa pun dari halaman tersebut.",
  },
  {
    title: "Ganti kata sandi akun terdampak",
    detail:
      "Akses situs resmi secara manual lewat bookmark, lalu ubah password akun tersebut beserta akun lain yang memakai sandi sama.",
  },
  {
    title: "Aktifkan verifikasi 2 langkah (2FA)",
    detail:
      "Tambahkan aplikasi autentikator dan periksa sesi perangkat aktif untuk mengeluarkan login yang tidak dikenal.",
  },
  {
    title: "Pantau aktivitas keuangan & laporkan",
    detail:
      "Jika sempat memasukkan data pembayaran, segera hubungi penyedia layanan untuk memblokir sementara atau mengamankan akun.",
  },
];

export default function EdukasiPage() {
  return (
    <div className="space-y-8 py-2 sm:py-4">
      {/* Hero Header */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-linear-to-br from-white via-white to-blue-50/70 p-6 shadow-sm sm:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-20 h-60 w-60 rounded-full bg-blue-300/20 blur-3xl"
        />
        <div className="relative max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-200/80 bg-white/90 px-3 py-1 text-xs font-medium text-blue-700">
            <BookOpen className="h-3.5 w-3.5" />
            <span>Panduan Keamanan Tautan</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Cara Mengenali Link Phishing dengan Cepat
          </h1>
          <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
            Bandingkan struktur URL asli dan tiruan serta kenali pola manipulasi
            yang paling sering digunakan sebelum membuka tautan asing.
          </p>
        </div>
      </section>

      {/* Perbandingan URL */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900 sm:text-xl">
            Contoh URL Asli vs Tiruan
          </h2>
          <p className="text-sm text-slate-500">
            Semua contoh berbahaya di bawah hanyalah ilustrasi domain fiktif.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {URL_COMPARISONS.map((item) => (
            <article
              key={item.title}
              className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6"
            >
              <h3 className="text-base font-semibold tracking-tight text-slate-900">
                {item.title}
              </h3>

              <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/60 p-4">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Contoh Aman</span>
                  </div>
                  <p className="mt-2 font-mono text-xs break-all text-emerald-900 sm:text-sm">
                    {item.safeUrl}
                  </p>
                </div>

                <div className="rounded-2xl border border-rose-200/80 bg-rose-50/60 p-4">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-700">
                    <XCircle className="h-4 w-4" />
                    <span>Contoh Mencurigakan</span>
                  </div>
                  <p className="mt-2 font-mono text-xs break-all text-rose-900 sm:text-sm">
                    {item.fakeUrl}
                  </p>
                </div>
              </div>

              <p className="mt-3.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                {item.reason}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* 6 Ciri Utama */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900 sm:text-xl">
            6 Ciri yang Perlu Diwaspadai
          </h2>
          <p className="text-sm text-slate-500">
            Cek cepat sebelum memasukkan kredensial atau data pribadi.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PHISHING_SIGNS.map((sign) => {
            const Icon = sign.icon;
            return (
              <article
                key={sign.title}
                className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
              >
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ring-1 ring-inset ${sign.iconStyle}`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-sm font-semibold tracking-tight text-slate-900 sm:text-base">
                  {sign.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {sign.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Panel Gelap: Langkah Jika Terlanjur Klik */}
      <section className="rounded-3xl bg-slate-950 p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-md space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-semibold text-amber-300">
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>Tindakan Darurat</span>
            </span>
            <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
              Terlanjur mengklik atau login di link palsu?
            </h2>
            <p className="text-sm leading-relaxed text-slate-400">
              Tetap tenang dan lakukan langkah pengamanan berikut secepat
              mungkin untuk meminimalkan risiko pengambilalihan akun.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-2">
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
              >
                <Search className="h-4 w-4" />
                <span>Cek Link di Scanner</span>
              </Link>
              <Link
                href="/riwayat"
                className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/15"
              >
                <span>Lihat Riwayat</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <ol className="grid flex-1 grid-cols-1 gap-3.5 sm:grid-cols-2 lg:max-w-xl">
            {EMERGENCY_STEPS.map((step, idx) => (
              <li
                key={step.title}
                className="rounded-2xl border border-white/10 bg-white/5 p-4"
              >
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-blue-500/20 text-xs font-bold text-blue-300 tabular-nums">
                  {idx + 1}
                </span>
                <h3 className="mt-3 text-sm font-semibold text-white">
                  {step.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  {step.detail}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}