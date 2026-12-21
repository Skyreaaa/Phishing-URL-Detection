import type { PhishingStatus, ScanResult } from "@/types/phishing";

export const HISTORY_STORAGE_KEY = "phishguard_scan_history_v1";
const MAX_HISTORY_ITEMS = 50;

const VALID_STATUSES: PhishingStatus[] = ["aman", "mencurigakan", "phishing"];

export function normalizeUrlKey(rawUrl: string): string {
  return rawUrl.trim().replace(/\/$/, "").toLowerCase();
}

function isValidScanResult(value: unknown): value is ScanResult {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.id === "string" &&
    typeof candidate.url === "string" &&
    typeof candidate.domain === "string" &&
    typeof candidate.status === "string" &&
    VALID_STATUSES.includes(candidate.status as PhishingStatus) &&
    typeof candidate.riskScore === "number" &&
    typeof candidate.confidence === "number" &&
    typeof candidate.checkedAt === "string" &&
    typeof candidate.summary === "string" &&
    Array.isArray(candidate.indicators)
  );
}

export function loadSavedHistory(): ScanResult[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(isValidScanResult);
  } catch {
    return [];
  }
}

export function saveScanToHistory(result: ScanResult): ScanResult[] {
  if (typeof window === "undefined") return [];

  const targetKey = normalizeUrlKey(result.url);
  const current = loadSavedHistory();
  const filtered = current.filter(
    (item) =>
      item.id !== result.id && normalizeUrlKey(item.url) !== targetKey
  );
  const updated = [result, ...filtered].slice(0, MAX_HISTORY_ITEMS);

  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Abaikan jika penyimpanan browser penuh atau dibatasi
  }

  return updated;
}

export function findSavedScanById(id: string): ScanResult | null {
  const history = loadSavedHistory();
  return history.find((item) => item.id === id) ?? null;
}

export function deleteSavedScan(id: string): ScanResult[] {
  if (typeof window === "undefined") return [];

  const updated = loadSavedHistory().filter((item) => item.id !== id);
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Abaikan jika penyimpanan browser dibatasi
  }

  return updated;
}

export function clearSavedHistory(): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.removeItem(HISTORY_STORAGE_KEY);
  } catch {
    // Abaikan jika penyimpanan browser dibatasi
  }
}