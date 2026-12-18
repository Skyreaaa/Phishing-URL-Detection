export type PhishingStatus = "aman" | "mencurigakan" | "phishing";

export type IndicatorSeverity = "low" | "medium" | "high";

export interface RiskIndicator {
  id: string;
  label: string;
  value: string;
  severity: IndicatorSeverity;
  description: string;
}

export interface ScanResult {
  id: string;
  url: string;
  domain: string;
  status: PhishingStatus;
  riskScore: number;
  confidence: number;
  checkedAt: string;
  summary: string;
  indicators: RiskIndicator[];
}

export interface DemoUrl {
  label: string;
  url: string;
  expectedStatus: PhishingStatus;
}
