export type PredictionLabel = 0 | 1;

export type PredictionClass = "phishing" | "legitimate";

export const URL_FEATURE_KEYS = [
  "url_length",
  "hostname_length",
  "path_length",
  "query_length",
  "digit_count",
  "letter_ratio",
  "dot_count",
  "hyphen_count",
  "underscore_count",
  "at_count",
  "percent_count",
  "equals_count",
  "ampersand_count",
  "hostname_dot_count",
  "path_segments",
  "has_query",
  "explicit_https",
  "hostname_is_ip",
] as const;

export type UrlFeatureKey = (typeof URL_FEATURE_KEYS)[number];

export type UrlFeatures = Record<UrlFeatureKey, number>;

export interface PredictApiResponse {
  label: PredictionLabel;
  prediction: PredictionClass;
  estimated_phishing_probability: number;
  note: string;
  features: UrlFeatures;
}

export interface ScanResult extends PredictApiResponse {
  id: string;
  url: string;
  checkedAt: string;
}

export interface DemoUrl {
  id: string;
  label: string;
  url: string;
  description: string;
  expectedPrediction: PredictionClass;
}

export function isValidPredictResponse(
  value: unknown
): value is PredictApiResponse {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;

  const validLabel = candidate.label === 0 || candidate.label === 1;
  const validPrediction =
    (candidate.label === 0 && candidate.prediction === "phishing") ||
    (candidate.label === 1 && candidate.prediction === "legitimate");
  const validProb =
    typeof candidate.estimated_phishing_probability === "number" &&
    Number.isFinite(candidate.estimated_phishing_probability) &&
    candidate.estimated_phishing_probability >= 0 &&
    candidate.estimated_phishing_probability <= 1;
  const validNote = typeof candidate.note === "string";

  if (!validLabel || !validPrediction || !validProb || !validNote) {
    return false;
  }

  if (typeof candidate.features !== "object" || candidate.features === null) {
    return false;
  }

  const features = candidate.features as Record<string, unknown>;
  return URL_FEATURE_KEYS.every(
    (key) => typeof features[key] === "number" && Number.isFinite(features[key])
  );
}
