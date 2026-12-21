export interface UrlValidationResult {
  isValid: boolean;
  url?: string;
  error?: string;
}

const MAX_URL_LENGTH = 4_096;

export function validateUrl(rawInput: string): UrlValidationResult {
  const trimmed = rawInput.trim();

  if (!trimmed) {
    return {
      isValid: false,
      error: "Masukkan URL terlebih dahulu sebelum memeriksa.",
    };
  }

  if (trimmed.length > MAX_URL_LENGTH) {
    return {
      isValid: false,
      error: `Panjang URL melebihi batas maksimal ${MAX_URL_LENGTH.toLocaleString("id-ID")} karakter.`,
    };
  }

  if (/\s/.test(trimmed)) {
    return {
      isValid: false,
      error: "URL tidak boleh mengandung spasi.",
    };
  }

  return {
    isValid: true,
    url: trimmed,
  };
}

export function extractDisplayHostname(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  const parseable =
    trimmed.includes("://") || trimmed.startsWith("//")
      ? trimmed
      : `//${trimmed}`;
  try {
    const parsed = new URL(
      parseable.startsWith("//") ? `http:${parseable}` : parseable
    );
    return parsed.hostname.replace(/\.$/, "") || trimmed;
  } catch {
    return trimmed;
  }
}
