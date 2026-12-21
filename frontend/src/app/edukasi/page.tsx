import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cpu,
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
    "Panduan manual mengenali ciri tautan phishing beserta 18 atribut teks URL yang dipakai model PhishGuard.",
};

const MODEL_ATTRIBUTES = [
  {
    key: "url_length",
    label: "Panjang URL",
    group: "Struktur",
    description: "Total karakter teks URL setelah spasi di ujung dibuang.",
  },
  {
    key: "hostname_length",
    label: "Panjang Hostname",
    group: "Struktur",
    description: "Jumlah karakter pada bagian nama domain atau host.",
  },
  {
    key: "path_length",
    label: "Panjang Path",
    group: "Struktur",
    description: "Jumlah karakter pada bagian path setelah hostname.",
  },
  {
    key: "query_length",
    label: "Panjang Query",
    group: "Struktur",
    description: "Jumlah karakter parameter query setelah tanda '?'.",
  },
  {
    key: "hostname_dot_count",
    label: "Jumlah Titik di Hostname",
    group: "Struktur",
    description: "Banyaknya karakter '.' pada bagian hostname/subdomain.",
  },
  {
    key: "path_segments",
    label: "Jumlah Segmen Path",
    group: "Struktur",
    description: "Banyaknya bagian folder/segmen non-kosong yang dipisahkan '/'.",
  },
  {
    key: "digit_count",
    label: "Jumlah Angka",
    group: "Karakter",
    description: "Banyaknya digit (0–9) di seluruh teks URL.",
  },
  {
    key: "letter_ratio",
    label: "Rasio Huruf",
    group: "Karakter",
    description: "Proporsi karakter huruf dibandingkan total panjang URL.",
  },
  {
    key: "dot_count",
    label: "Jumlah Titik (.)",
    group: "Karakter",
    description: "Total kemunculan karakter '.' pada seluruh URL.",
  },
  {
    key: "hyphen_count",
    label: "Jumlah Tanda Hubung (-)",
    group: "Karakter",
    description: "Total kemunculan karakter '-' pada seluruh URL.",
  },
  {
    key: "underscore_count",
    label: "Jumlah Garis Bawah (_)",
    group: "Karakter",
    description: "Total kemunculan karakter '_' pada seluruh URL.",
  },
  {
    key: "at_count",
    label: "Jumlah Karakter '@'",
    group: "Karakter",
    description: "Total kemunculan '@' yang dapat menyamarkan domain asli.",
  },
  {
    key: "percent_count",
    label: "Jumlah Karakter '%'",
    group: "Karakter",
    description: "Total kemunculan '%' (umum pada URL encoding).",
  },
  {
    key: "equals_count",
    label: "Jumlah Karakter '='",
    group: "Karakter",
    description: "Total kemunculan '=' yang biasanya memisahkan key=value.",
  },
  {
    key: "ampersand_count",
    label: "Jumlah Karakter '&'",
    group: "Karakter",
    description: "Total kemunculan '&' yang memisahkan beberapa parameter query.",
  },
  {
    key: "has_query",
    label: "Memiliki Query",
    group: "Indikator Biner",
    description: "1 jika URL memiliki parameter query, 0 jika tidak.",
  },
  {
    key: "explicit_https",
    label: "Awalan HTTPS Eksplisit",
    group: "Indikator Biner",
    description:
      "1 jika teks URL diawali 'https://', 0 jika tidak. Bukan bukti situs aman.",
  },
  {
    key: "hostname_is_ip",
    label: "Hostname Berupa IP",
    group: "Indikator Biner",
    description:
      "1 jika host berupa alamat IP (IPv4/IPv6), 0 jika nama domain.",
  },
];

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
    iconStyle: "bg-surface-variant text-primary",
  },
  {
    icon: Lock,
    title: "Gembok HTTPS Bukan Jaminan",
    description:
      "Situs phishing modern tetap bisa memasang SSL/HTTPS gratis. Model pun hanya mencatat ada tidaknya awalan https:// di teks URL.",
    iconStyle: "bg-warning-container text-warning",
  },
  {
    icon: MessageSquareWarning,
    title: "Nada Mendesak atau Hadiah",
    description:
      "Pesan seperti 'akun diblokir dalam 24 jam' atau 'klaim voucher sekarang' dirancang agar pengguna terburu-buru.",
    iconStyle: "bg-error-container text-error",
  },
  {
    icon: Link2,
    title: "URL Panjang & Tanda Hubung Berlebih",
    description:
      "Tautan panjang penuh parameter acak dan banyak tanda '-' sering dipakai untuk menyamarkan domain tujuan.",
    iconStyle: "bg-surface-container text-on-surface-variant",
  },
  {
    icon: Eye,
    title: "Tautan Dipendekkan Tanpa Konteks",
    description:
      "Shortlink menyembunyikan alamat asli. Model hanya membaca teks URL yang ditempel dan tidak mengikuti redirect.",
    iconStyle: "bg-surface-container text-on-surface-variant",
  },
  {
    icon: KeyRound,
    title: "Meminta OTP atau Password",
    description:
      "Tidak ada pihak layanan resmi yang meminta kode OTP, PIN, atau kata sandi melalui tautan pesan singkat.",
    iconStyle: "bg-safe-container text-safe",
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
    <div className="space-y-10">
      {/* Hero Header */}
      <section className="rounded-2xl border border-outline-variant/60 bg-surface-lowest p-6 sm:p-10">
        <div className="max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant/40 bg-surface-variant/75 px-3 py-1 text-xs font-medium text-primary">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Panduan Manual Keamanan Tautan</span>
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-on-surface sm:text-4xl">
            Cara Mengenali Link Phishing dengan Cepat
          </h1>
          <p className="text-sm leading-relaxed text-on-surface-variant sm:text-base">
            Halaman ini berisi panduan manual untuk melengkapi hasil model
            dua kelas (<strong>Phishing (0)</strong> dan{" "}
            <strong>Legitimate (1)</strong>). Model PhishGuard{" "}
            <strong>hanya membaca teks URL</strong> — tidak membuka situs, tidak
            melakukan DNS lookup, tidak membaca isi halaman, dan tidak memeriksa
            sertifikat HTTPS.
          </p>
        </div>
      </section>

      {/* 18 Atribut Model */}
      <section className="rounded-2xl border border-outline-variant/60 bg-surface-lowest p-6 sm:p-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface-variant text-primary">
              <Cpu className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-xl font-semibold tracking-tight text-on-surface">
                18 Atribut yang Digunakan Model
              </h2>
              <p className="text-sm text-on-surface-variant">
                Seluruh nilai dihitung langsung dari teks URL oleh{" "}
                <code className="font-mono text-xs text-on-surface">
                  src/data/feature_extractor.py
                </code>{" "}
                tanpa membuka situs target.
              </p>
            </div>
          </div>
          <span className="inline-flex w-fit items-center rounded-full bg-surface-variant px-3 py-1 text-xs font-semibold text-primary tabular-nums">
            Total 18 Fitur
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {MODEL_ATTRIBUTES.map((attr, idx) => (
            <article
              key={attr.key}
              className="rounded-xl border border-outline-variant/50 bg-surface-low p-4 transition-colors duration-120 ease-out hover:border-primary/40 hover:bg-surface-lowest"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-on-surface">
                    {idx + 1}. {attr.label}
                  </h3>
                  <p className="mt-0.5 font-mono text-[11px] text-primary">
                    {attr.key}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-surface-lowest px-2 py-0.5 text-[10px] font-medium text-on-surface-variant">
                  {attr.group}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-on-surface-variant">
                {attr.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Perbandingan URL */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-xl font-semibold tracking-tight text-on-surface">
            Contoh URL Asli vs Tiruan
          </h2>
          <p className="text-sm text-on-surface-variant">
            Semua contoh berbahaya di bawah hanyalah ilustrasi domain fiktif
            untuk pembelajaran manual, bukan hasil prediksi otomatis.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {URL_COMPARISONS.map((item) => (
            <article
              key={item.title}
              className="rounded-xl border border-outline-variant/60 bg-surface-lowest p-5 sm:p-6"
            >
              <h3 className="text-base font-semibold text-on-surface">
                {item.title}
              </h3>

              <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                <div className="rounded-lg border border-safe/25 bg-safe-container/60 p-4">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-on-safe-container">
                    <CheckCircle2 className="h-4 w-4 text-safe" />
                    <span>Contoh Legitimate</span>
                  </div>
                  <p className="mt-2 font-mono text-xs font-medium break-all text-on-safe-container sm:text-sm">
                    {item.safeUrl}
                  </p>
                </div>

                <div className="rounded-lg border border-error/25 bg-error-container/60 p-4">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-on-error-container">
                    <XCircle className="h-4 w-4 text-error" />
                    <span>Contoh Phishing</span>
                  </div>
                  <p className="mt-2 font-mono text-xs font-medium break-all text-on-error-container sm:text-sm">
                    {item.fakeUrl}
                  </p>
                </div>
              </div>

              <p className="mt-3.5 text-xs leading-relaxed text-on-surface-variant sm:text-sm">
                {item.reason}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* 6 Ciri Utama */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-xl font-semibold tracking-tight text-on-surface">
            6 Ciri yang Perlu Diwaspadai Secara Manual
          </h2>
          <p className="text-sm text-on-surface-variant">
            Cek cepat sebelum memasukkan kredensial atau data pribadi.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PHISHING_SIGNS.map((sign) => {
            const Icon = sign.icon;
            return (
              <article
                key={sign.title}
                className="rounded-xl border border-outline-variant/60 bg-surface-lowest p-5 transition-colors duration-220 ease-out hover:border-outline"
              >
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-lg ${sign.iconStyle}`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-sm font-semibold text-on-surface sm:text-base">
                  {sign.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-on-surface-variant sm:text-sm">
                  {sign.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Panel Gelap: Langkah Jika Terlanjur Klik */}
      <section className="rounded-2xl border border-inverse-surface bg-inverse-surface p-6 text-inverse-on-surface sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-md space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-warning-container px-3 py-1 text-xs font-semibold text-on-warning-container">
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>Tindakan darurat</span>
            </span>
            <h2 className="font-display text-xl font-bold tracking-tight sm:text-2xl">
              Terlanjur mengklik atau login di link palsu?
            </h2>
            <p className="text-sm leading-relaxed text-inverse-on-surface/75">
              Tetap tenang dan lakukan langkah pengamanan berikut secepat
              mungkin untuk meminimalkan risiko pengambilalihan akun.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-2">
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-lg bg-inverse-primary px-4 py-2.5 text-sm font-semibold text-on-inverse-primary transition-opacity duration-120 ease-out hover:opacity-90"
              >
                <Search className="h-4 w-4" />
                <span>Cek Link di Scanner</span>
              </Link>
              <Link
                href="/riwayat"
                className="inline-flex items-center gap-2 rounded-lg bg-inverse-on-surface/10 px-4 py-2.5 text-sm font-medium text-inverse-on-surface transition-colors duration-120 ease-out hover:bg-inverse-on-surface/15"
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
                className="rounded-xl border border-inverse-on-surface/10 bg-inverse-on-surface/5 p-4"
              >
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-inverse-primary/20 text-xs font-bold text-inverse-primary tabular-nums">
                  {idx + 1}
                </span>
                <h3 className="mt-3 text-sm font-semibold text-inverse-on-surface">
                  {step.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-inverse-on-surface/75">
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