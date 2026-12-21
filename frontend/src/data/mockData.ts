import type { DemoUrl } from "@/types/phishing";

/**
 * Daftar contoh URL simulasi untuk pengujian antarmuka scanner.
 * Contoh ini TIDAK disimpan sebagai riwayat asli dan TIDAK digunakan sebagai fallback error API.
 */
export const SIMULATION_URLS: DemoUrl[] = [
  {
    id: "sim-legit-github",
    label: "Contoh Legitimate (GitHub)",
    url: "https://github.com/vercel/next.js",
    description:
      "Tautan singkat dengan nama domain jelas dan tanpa parameter berlebih.",
    expectedPrediction: "legitimate",
  },
  {
    id: "sim-legit-noscheme",
    label: "Contoh Tanpa Skema",
    url: "example.test/beranda",
    description:
      "Dikirim apa adanya tanpa penambahan https:// otomatis di frontend.",
    expectedPrediction: "legitimate",
  },
  {
    id: "sim-phishing-ip",
    label: "Contoh Phishing (IP & @)",
    url: "http://198.51.100.24/login-verifikasi-akun@secure",
    description:
      "Menggunakan alamat IP mentah, karakter '@', dan jalur login tiruan.",
    expectedPrediction: "phishing",
  },
  {
    id: "sim-phishing-query",
    label: "Contoh Phishing (Query)",
    url: "https://example.test/demo?id=12",
    description:
      "Contoh URL pengujian dari dokumentasi kontrak API (docs/api.md).",
    expectedPrediction: "phishing",
  },
];
