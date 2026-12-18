import type {
  DemoUrl,
  PhishingStatus,
  RiskIndicator,
  ScanResult,
} from "@/types/phishing";

export const DEMO_URLS: DemoUrl[] = [
  {
    label: "Aman (GitHub)",
    url: "https://github.com/vercel/next.js",
    expectedStatus: "aman",
  },
  {
    label: "Mencurigakan (Promo)",
    url: "https://promo-voucher-resmi.example.click/claim-hadiah-akun",
    expectedStatus: "mencurigakan",
  },
  {
    label: "Phishing (IP & @)",
    url: "http://198.51.100.24/login-verifikasi-akun@secure",
    expectedStatus: "phishing",
  },
];

export const MOCK_SCAN_RESULTS: ScanResult[] = [
  {
    id: "scan-1",
    url: "https://github.com/vercel/next.js",
    domain: "github.com",
    status: "aman",
    riskScore: 8,
    confidence: 97,
    checkedAt: "2026-12-17T07:15:00.000Z",
    summary:
      "Domain memiliki reputasi baik, menggunakan enkripsi HTTPS, dan tidak menunjukkan pola manipulasi alamat.",
    indicators: [
      {
        id: "protocol",
        label: "Protokol HTTPS",
        value: "Aktif (HTTPS)",
        severity: "low",
        description:
          "Koneksi dienkripsi sehingga lebih aman dari penyadapan dasar.",
      },
      {
        id: "ip-host",
        label: "Format Host",
        value: "Nama domain resmi",
        severity: "low",
        description: "Tidak memakai alamat IP mentah untuk menyamarkan tujuan.",
      },
      {
        id: "at-symbol",
        label: "Karakter '@' di URL",
        value: "Tidak ditemukan",
        severity: "low",
        description:
          "Tidak ada karakter pengalihan yang biasa dipakai mengelabui pengguna.",
      },
      {
        id: "length",
        label: "Panjang URL",
        value: "33 karakter",
        severity: "low",
        description:
          "Panjang alamat tergolong wajar dan mudah dibaca secara utuh.",
      },
    ],
  },
  {
    id: "scan-2",
    url: "https://nextjs.org/docs",
    domain: "nextjs.org",
    status: "aman",
    riskScore: 11,
    confidence: 95,
    checkedAt: "2026-12-16T12:30:00.000Z",
    summary:
      "Struktur URL singkat, bersih, dan menggunakan domain dokumentasi yang jelas.",
    indicators: [
      {
        id: "protocol",
        label: "Protokol HTTPS",
        value: "Aktif (HTTPS)",
        severity: "low",
        description: "Tautan berjalan di atas protokol terenkripsi.",
      },
      {
        id: "keyword",
        label: "Kata Kunci Sensitif",
        value: "Tidak terdeteksi",
        severity: "low",
        description:
          "Tidak mengandung istilah mendesak seperti login, otp, atau verifikasi.",
      },
      {
        id: "subdomain",
        label: "Tingkat Subdomain",
        value: "Minimal (1 titik)",
        severity: "low",
        description: "Tidak ada tumpukan subdomain untuk menyamarkan domain asli.",
      },
      {
        id: "length",
        label: "Panjang URL",
        value: "23 karakter",
        severity: "low",
        description: "Tautan sangat ringkas dan jelas.",
      },
    ],
  },
  {
    id: "scan-3",
    url: "https://promo-voucher-resmi.example.click/claim-hadiah-akun",
    domain: "promo-voucher-resmi.example.click",
    status: "mencurigakan",
    riskScore: 58,
    confidence: 84,
    checkedAt: "2026-12-17T06:40:00.000Z",
    summary:
      "Ditemukan kombinasi kata kunci promosi mendesak, tanda hubung berlebih, dan ekstensi domain yang perlu diwaspadai.",
    indicators: [
      {
        id: "tld",
        label: "Ekstensi Domain (TLD)",
        value: ".click (berisiko sedang)",
        severity: "medium",
        description:
          "Domain murah seperti .click kerap dipakai sementara untuk kampanye jebakan.",
      },
      {
        id: "keyword",
        label: "Kata Kunci Sensitif",
        value: "promo, claim, hadiah, akun",
        severity: "high",
        description:
          "Mengandung beberapa istilah pancingan yang memicu urgensi pengguna.",
      },
      {
        id: "hyphen",
        label: "Penggunaan Tanda Hubung",
        value: "2 tanda '-'",
        severity: "medium",
        description:
          "Nama domain merangkai banyak kata dengan '-' untuk meniru kesan resmi.",
      },
      {
        id: "protocol",
        label: "Protokol HTTPS",
        value: "Aktif (HTTPS)",
        severity: "low",
        description:
          "HTTPS tetap bisa dipakai oleh situs berbahaya, jadi tidak menjamin aman.",
      },
    ],
  },
  {
    id: "scan-4",
    url: "http://login-update-keamanan.example.xyz/verify",
    domain: "login-update-keamanan.example.xyz",
    status: "mencurigakan",
    riskScore: 62,
    confidence: 81,
    checkedAt: "2026-12-16T09:10:00.000Z",
    summary:
      "Tautan tidak memakai HTTPS dan meminta verifikasi login pada domain tidak umum.",
    indicators: [
      {
        id: "protocol",
        label: "Protokol Koneksi",
        value: "HTTP (tidak terenkripsi)",
        severity: "high",
        description:
          "Data yang dimasukkan pada halaman HTTP dikirim tanpa enkripsi.",
      },
      {
        id: "keyword",
        label: "Kata Kunci Sensitif",
        value: "login, update, verify",
        severity: "medium",
        description:
          "Menggabungkan kata kunci yang sering dipakai pada halaman login palsu.",
      },
      {
        id: "tld",
        label: "Ekstensi Domain (TLD)",
        value: ".xyz",
        severity: "medium",
        description: "Ekstensi domain perlu diverifikasi ulang kepemilikannya.",
      },
      {
        id: "at-symbol",
        label: "Karakter '@' di URL",
        value: "Tidak ditemukan",
        severity: "low",
        description: "Tidak terdapat trik penyisipan karakter '@' pada URL.",
      },
    ],
  },
  {
    id: "scan-5",
    url: "http://198.51.100.24/login-verifikasi-akun@secure",
    domain: "198.51.100.24",
    status: "phishing",
    riskScore: 93,
    confidence: 96,
    checkedAt: "2026-12-15T15:45:00.000Z",
    summary:
      "Terdeteksi pola phishing klasik: memakai alamat IP mentah, tanpa HTTPS, menyisipkan '@', dan menargetkan kredensial login.",
    indicators: [
      {
        id: "ip-host",
        label: "Alamat IP Mentah",
        value: "198.51.100.24",
        severity: "high",
        description:
          "Situs layanan resmi hampir tidak pernah meminta login lewat IP mentah.",
      },
      {
        id: "protocol",
        label: "Protokol Koneksi",
        value: "HTTP (tidak terenkripsi)",
        severity: "high",
        description:
          "Koneksi terbuka membuat kata sandi dan data pribadi rawan dicuri.",
      },
      {
        id: "at-symbol",
        label: "Karakter '@' di URL",
        value: "Terdeteksi (@secure)",
        severity: "high",
        description:
          "Simbol '@' sering dimanfaatkan untuk mengecoh pembacaan alamat tujuan.",
      },
      {
        id: "keyword",
        label: "Kata Kunci Sensitif",
        value: "login, verifikasi, akun, secure",
        severity: "high",
        description:
          "Mengandung kombinasi kuat istilah yang mengarah ke pencurian akun.",
      },
    ],
  },
  {
    id: "scan-6",
    url: "http://203.0.113.45/bank-otp-reset-password?ref=urgent",
    domain: "203.0.113.45",
    status: "phishing",
    riskScore: 96,
    confidence: 98,
    checkedAt: "2026-12-15T04:20:00.000Z",
    summary:
      "Tautan berisiko sangat tinggi karena menggabungkan IP mentah tanpa enkripsi dengan permintaan OTP dan reset kata sandi.",
    indicators: [
      {
        id: "ip-host",
        label: "Alamat IP Mentah",
        value: "203.0.113.45",
        severity: "high",
        description:
          "Menggunakan alamat IP langsung tanpa identitas domain yang terverifikasi.",
      },
      {
        id: "protocol",
        label: "Protokol Koneksi",
        value: "HTTP (tidak terenkripsi)",
        severity: "high",
        description:
          "Tidak memiliki sertifikat SSL/TLS sehingga komunikasi tidak terlindungi.",
      },
      {
        id: "keyword",
        label: "Kata Kunci Sensitif",
        value: "bank, otp, reset, password",
        severity: "high",
        description:
          "Sangat mengarah pada upaya pengambilalihan akun finansial atau kode OTP.",
      },
      {
        id: "length",
        label: "Parameter Mendesak",
        value: "ref=urgent",
        severity: "medium",
        description:
          "Menambahkan parameter bertema darurat agar korban terburu-buru mengklik.",
      },
    ],
  },
];

const SUSPICIOUS_KEYWORDS = [
  "login",
  "verify",
  "verifikasi",
  "akun",
  "secure",
  "update",
  "bank",
  "otp",
  "password",
  "hadiah",
  "promo",
  "gratis",
  "claim",
  "suspend",
];

const SUSPICIOUS_TLDS = [".xyz", ".click", ".top", ".zip", ".tk", ".ml", ".gq"];

export function getMockResultByUrl(rawUrl: string): ScanResult {
  const trimmed = rawUrl.trim();
  const normalized = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  const matched = MOCK_SCAN_RESULTS.find(
    (item) =>
      item.url.replace(/\/$/, "").toLowerCase() ===
      normalized.replace(/\/$/, "").toLowerCase()
  );
  if (matched) return matched;

  let domain = normalized;
  let isHttps = normalized.toLowerCase().startsWith("https://");
  let isIpv4 = false;
  let subdomainDots = 0;
  let hyphenCount = 0;
  let hasSuspiciousTld = false;

  try {
    const parsed = new URL(normalized);
    domain = parsed.hostname;
    isHttps = parsed.protocol === "https:";
    isIpv4 = /^(\d{1,3}\.){3}\d{1,3}$/.test(domain);
    subdomainDots = Math.max(0, domain.split(".").length - 1);
    hyphenCount = (domain.match(/-/g) ?? []).length;
    hasSuspiciousTld = SUSPICIOUS_TLDS.some((tld) =>
      domain.toLowerCase().endsWith(tld)
    );
  } catch {
    // Gunakan fallback nilai dasar jika URL tidak standar
  }

  const lower = normalized.toLowerCase();
  const hasAt = normalized.includes("@");
  const matchedKeywords = SUSPICIOUS_KEYWORDS.filter((kw) =>
    lower.includes(kw)
  );
  const indicators: RiskIndicator[] = [];
  let score = 8;

  if (isHttps) {
    indicators.push({
      id: "protocol",
      label: "Protokol HTTPS",
      value: "Aktif (HTTPS)",
      severity: "low",
      description:
        "Koneksi terenkripsi, namun tetap periksa keaslian nama domain.",
    });
  } else {
    score += 24;
    indicators.push({
      id: "protocol",
      label: "Protokol Koneksi",
      value: "HTTP (tidak terenkripsi)",
      severity: "high",
      description: "Data yang dikirim melalui HTTP tidak dienkripsi.",
    });
  }

  if (isIpv4) {
    score += 34;
    indicators.push({
      id: "ip-host",
      label: "Alamat IP Mentah",
      value: domain,
      severity: "high",
      description: "Penggunaan IP langsung sering dipakai situs tiruan.",
    });
  } else {
    indicators.push({
      id: "ip-host",
      label: "Format Host",
      value: domain,
      severity: "low",
      description: "Menggunakan nama domain standar, bukan IP mentah.",
    });
  }

  if (hasAt) {
    score += 28;
    indicators.push({
      id: "at-symbol",
      label: "Karakter '@' di URL",
      value: "Terdeteksi",
      severity: "high",
      description:
        "Karakter '@' berpotensi mengelabui pembacaan alamat tujuan asli.",
    });
  }

  if (matchedKeywords.length > 0) {
    score += Math.min(30, matchedKeywords.length * 10);
    indicators.push({
      id: "keyword",
      label: "Kata Kunci Sensitif",
      value: matchedKeywords.join(", "),
      severity: matchedKeywords.length >= 2 ? "high" : "medium",
      description:
        "Terdapat istilah yang sering dimanfaatkan dalam skema phishing.",
    });
  }

  if (hasSuspiciousTld || hyphenCount >= 2 || subdomainDots >= 3) {
    score += 18;
    indicators.push({
      id: "domain-pattern",
      label: "Pola Struktur Domain",
      value: hasSuspiciousTld
        ? "TLD berisiko"
        : `${hyphenCount} tanda '-' / ${subdomainDots} titik`,
      severity: "medium",
      description:
        "Struktur domain menunjukkan pola yang layak diverifikasi manual.",
    });
  }

  if (normalized.length > 75) {
    score += 10;
    indicators.push({
      id: "length",
      label: "Panjang URL",
      value: `${normalized.length} karakter`,
      severity: "medium",
      description:
        "URL panjang kerap digunakan untuk menyembunyikan parameter atau domain.",
    });
  } else {
    indicators.push({
      id: "length",
      label: "Panjang URL",
      value: `${normalized.length} karakter`,
      severity: "low",
      description: "Panjang tautan tergolong ringkas dan mudah diperiksa.",
    });
  }

  const riskScore = Math.max(4, Math.min(99, score));
  const status: PhishingStatus =
    riskScore >= 65 ? "phishing" : riskScore >= 35 ? "mencurigakan" : "aman";

  const summary =
    status === "phishing"
      ? "Simulasi mendeteksi beberapa indikator risiko tinggi yang mengarah pada tautan phishing."
      : status === "mencurigakan"
        ? "Ditemukan beberapa tanda yang perlu diwaspadai. Pastikan kembali keaslian domain sebelum membuka."
        : "Tidak ditemukan pola mencurigakan menonjol pada simulasi awal. Tetap berhati-hati saat memasukkan data pribadi.";

  return {
    id: "simulasi",
    url: normalized,
    domain,
    status,
    riskScore,
    confidence: status === "phishing" ? 91 : status === "mencurigakan" ? 82 : 89,
    checkedAt: new Date().toISOString(),
    summary,
    indicators,
  };
}
