"use client";

import { useState } from "react";
import { AlertCircle, AlertTriangle, CheckCircle2 } from "lucide-react";
import type { IndicatorSeverity, RiskIndicator } from "@/types/phishing";

interface FeatureBreakdownProps {
  indicators: RiskIndicator[];
}

type FilterOption = "all" | IndicatorSeverity;

const SEVERITY_CONFIG: Record<
  IndicatorSeverity,
  {
    label: string;
    icon: typeof CheckCircle2;
    iconBox: string;
    badge: string;
    cardHover: string;
  }
> = {
  low: {
    label: "Aman",
    icon: CheckCircle2,
    iconBox: "bg-safe-container text-safe",
    badge: "bg-safe-container text-on-safe-container",
    cardHover: "hover:border-safe/40",
  },
  medium: {
    label: "Peringatan",
    icon: AlertTriangle,
    iconBox: "bg-warning-container text-warning",
    badge: "bg-warning-container text-on-warning-container",
    cardHover: "hover:border-warning/40",
  },
  high: {
    label: "Bahaya",
    icon: AlertCircle,
    iconBox: "bg-error-container text-error",
    badge: "bg-error-container text-on-error-container",
    cardHover: "hover:border-error/40",
  },
};

const FILTER_TABS: { id: FilterOption; label: string }[] = [
  { id: "all", label: "Semua" },
  { id: "high", label: "Bahaya" },
  { id: "medium", label: "Peringatan" },
  { id: "low", label: "Aman" },
];

export default function FeatureBreakdown({
  indicators,
}: FeatureBreakdownProps) {
  const [filter, setFilter] = useState<FilterOption>("all");

  const counts: Record<FilterOption, number> = {
    all: indicators.length,
    high: indicators.filter((item) => item.severity === "high").length,
    medium: indicators.filter((item) => item.severity === "medium").length,
    low: indicators.filter((item) => item.severity === "low").length,
  };

  const filtered =
    filter === "all"
      ? indicators
      : indicators.filter((item) => item.severity === filter);

  return (
    <section className="rounded-xl border border-outline-variant/60 bg-surface-lowest p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-lg font-semibold tracking-tight text-on-surface">
            Rincian Indikator URL
          </h2>
          <p className="mt-0.5 text-sm text-on-surface-variant">
            Faktor teknis yang memengaruhi skor klasifikasi tautan.
          </p>
        </div>

        <div
          className="flex flex-wrap gap-1.5"
          role="group"
          aria-label="Filter indikator"
        >
          {FILTER_TABS.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors duration-120 ease-out ${
                  active
                    ? "bg-primary text-on-primary"
                    : "bg-surface-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none font-semibold tabular-nums ${
                    active
                      ? "bg-on-primary/20 text-on-primary"
                      : "bg-surface-lowest text-on-surface-variant"
                  }`}
                >
                  {counts[tab.id]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-5 rounded-xl border border-dashed border-outline-variant bg-surface-low px-4 py-10 text-center">
          <p className="text-sm font-semibold text-on-surface">
            Tidak ada indikator pada kategori ini.
          </p>
          <p className="mt-1 text-xs text-on-surface-variant">
            Pilih tab &ldquo;Semua&rdquo; untuk melihat seluruh hasil pengecekan.
          </p>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {filtered.map((item) => {
            const config = SEVERITY_CONFIG[item.severity];
            const Icon = config.icon;

            return (
              <article
                key={item.id}
                className={`rounded-xl border border-outline-variant/50 bg-surface-low p-4 transition-colors duration-120 ease-out hover:bg-surface-lowest ${config.cardHover}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${config.iconBox}`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-on-surface">
                        {item.label}
                      </h3>
                      <p className="font-mono text-xs text-on-surface-variant">
                        {item.value}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${config.badge}`}
                  >
                    {config.label}
                  </span>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-on-surface-variant">
                  {item.description}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}