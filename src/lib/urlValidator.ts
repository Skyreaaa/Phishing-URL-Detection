export interface UrlValidationResult {
  isValid: boolean;
  normalizedUrl?: string;
  error?: string;
}

const DISALLOWED_PROTOCOL = /^(javascript|data|vbscript|file|ftp):/i;

export function validateUrl(rawInput: string): UrlValidationResult {
  const trimmed = rawInput.trim();

  if (!trimmed) {
    return {
      isValid: false,
      error: "Masukkan URL terlebih dahulu sebelum memeriksa.",
    };
  }

  if (/\s/.test(trimmed)) {
    return {
      isValid: false,
      error: "URL tidak boleh mengandung spasi.",
    };
  }

  if (DISALLOWED_PROTOCOL.test(trimmed)) {
    return {
      isValid: false,
      error: "Gunakan protokol http:// atau https://.",
    };
  }

  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    const isHttp = parsed.protocol === "http:" || parsed.protocol === "https:";
    const isIpv4 = /^(\d{1,3}\.){3}\d{1,3}$/.test(parsed.hostname);
    const hasDomainDot = parsed.hostname.includes(".");
    const isLocalhost = parsed.hostname === "localhost";

    if (!isHttp || (!hasDomainDot && !isIpv4 && !isLocalhost)) {
      return {
        isValid: false,
        error: "Format URL belum valid. Contoh: https://example.com",
      };
    }

    return {
      isValid: true,
      normalizedUrl: candidate,
    };
  } catch {
    return {
      isValid: false,
      error: "Format URL belum valid. Contoh: https://example.com",
    };
  }
}
