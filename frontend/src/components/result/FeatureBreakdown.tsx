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
    iconBox: "bg-emerald-50 text-emerald-600 ring-emerald-200/70",
    badge: "bg-emerald-50 text-emerald-700",
    cardHover: "hover:border-emerald-200",
  },
  medium: {
    label: "Peringatan",
    icon: AlertTriangle,
    iconBox: "bg-amber-50 text-amber-600 ring-amber-200/70",
    badge: "bg-amber-50 text-amber-800",
    cardHover: "hover:border-amber-200",
  },
  high: {
    label: "Bahaya",
    icon: AlertCircle,
    iconBox: "bg-rose-50 text-rose-600 ring-rose-200/70",
    badge: "bg-rose-50 text-rose-700",
    cardHover: "hover:border-rose-200",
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
    <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900">
            Rincian Indikator URL
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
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
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "bg-slate-900 text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none font-semibold tabular-nums ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-white text-slate-600"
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
        <div className="mt-5 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-10 text-center">
          <p className="text-sm font-medium text-slate-700">
            Tidak ada indikator pada kategori ini.
          </p>
          <p className="mt-1 text-xs text-slate-500">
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
                className={`group rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow-md ${config.cardHover}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset ${config.iconBox}`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">
                        {item.label}
                      </h3>
                      <p className="text-xs text-slate-500">{item.value}</p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${config.badge}`}
                  >
                    {config.label}
                  </span>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-slate-600">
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