"use client";

import { useState } from "react";
import {
  URL_FEATURE_KEYS,
  type UrlFeatureKey,
  type UrlFeatures,
} from "@/types/phishing";

interface FeatureBreakdownProps {
  features: UrlFeatures;
}

type FeatureGroup = "all" | "structure" | "characters" | "flags";

const FEATURE_META: Record<
  UrlFeatureKey,
  {
    label: string;
    group: Exclude<FeatureGroup, "all">;
    description: string;
  }
> = {
  url_length: {
    label: "Panjang URL",
    group: "structure",
    description: "Total karakter teks URL setelah spasi di ujung dibuang.",
  },
  hostname_length: {
    label: "Panjang Hostname",
    group: "structure",
    description: "Jumlah karakter pada bagian nama domain atau host.",
  },
  path_length: {
    label: "Panjang Path",
    group: "structure",
    description: "Jumlah karakter pada bagian path setelah hostname.",
  },
  query_length: {
    label: "Panjang Query",
    group: "structure",
    description: "Jumlah karakter parameter query setelah tanda '?'.",
  },
  digit_count: {
    label: "Jumlah Angka",
    group: "characters",
    description: "Banyaknya digit (0–9) di seluruh teks URL.",
  },
  letter_ratio: {
    label: "Rasio Huruf",
    group: "characters",
    description: "Proporsi karakter huruf dibandingkan panjang URL.",
  },
  dot_count: {
    label: "Jumlah Titik (.)",
    group: "characters",
    description: "Total kemunculan karakter '.' pada seluruh URL.",
  },
  hyphen_count: {
    label: "Jumlah Tanda Hubung (-)",
    group: "characters",
    description: "Total kemunculan karakter '-' pada seluruh URL.",
  },
  underscore_count: {
    label: "Jumlah Garis Bawah (_)",
    group: "characters",
    description: "Total kemunculan karakter '_' pada seluruh URL.",
  },
  at_count: {
    label: "Jumlah Karakter '@'",
    group: "characters",
    description: "Total kemunculan '@' yang dapat menyamarkan domain asli.",
  },
  percent_count: {
    label: "Jumlah Karakter '%'",
    group: "characters",
    description: "Total kemunculan '%' (umum pada URL encoding).",
  },
  equals_count: {
    label: "Jumlah Karakter '='",
    group: "characters",
    description: "Total kemunculan '=' yang biasanya memisahkan key=value.",
  },
  ampersand_count: {
    label: "Jumlah Karakter '&'",
    group: "characters",
    description: "Total kemunculan '&' yang memisahkan beberapa parameter query.",
  },
  hostname_dot_count: {
    label: "Jumlah Titik di Hostname",
    group: "structure",
    description: "Banyaknya karakter '.' pada bagian hostname/subdomain.",
  },
  path_segments: {
    label: "Jumlah Segmen Path",
    group: "structure",
    description: "Banyaknya bagian folder/segmen non-kosong yang dipisahkan '/'.",
  },
  has_query: {
    label: "Memiliki Query",
    group: "flags",
    description: "1 jika URL memiliki parameter query, 0 jika tidak.",
  },
  explicit_https: {
    label: "Awalan HTTPS Eksplisit",
    group: "flags",
    description: "1 jika teks URL diawali 'https://', 0 jika tidak. Bukan bukti aman.",
  },
  hostname_is_ip: {
    label: "Hostname Berupa IP",
    group: "flags",
    description: "1 jika host berupa alamat IP (IPv4/IPv6), 0 jika nama domain.",
  },
};

const FILTER_TABS: { id: FeatureGroup; label: string }[] = [
  { id: "all", label: "Semua (18)" },
  { id: "structure", label: "Struktur" },
  { id: "characters", label: "Karakter" },
  { id: "flags", label: "Indikator Biner" },
];

function formatFeatureValue(key: UrlFeatureKey, value: number): string {
  if (key === "letter_ratio") {
    return value.toFixed(6);
  }
  return Number.isInteger(value) ? String(value) : value.toFixed(4);
}

export default function FeatureBreakdown({ features }: FeatureBreakdownProps) {
  const [groupFilter, setGroupFilter] = useState<FeatureGroup>("all");

  const visibleKeys =
    groupFilter === "all"
      ? URL_FEATURE_KEYS
      : URL_FEATURE_KEYS.filter((key) => FEATURE_META[key].group === groupFilter);

  return (
    <section className="rounded-xl border border-outline-variant/60 bg-surface-lowest p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-lg font-semibold tracking-tight text-on-surface">
            18 Nilai Fitur URL dari Model
          </h2>
          <p className="mt-0.5 text-sm text-on-surface-variant">
            Angka asli yang diekstraksi backend dari teks URL dan dimasukkan ke
            model Random Forest.
          </p>
        </div>

        <div
          className="flex flex-wrap gap-1.5"
          role="group"
          aria-label="Filter kelompok fitur"
        >
          {FILTER_TABS.map((tab) => {
            const active = groupFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setGroupFilter(tab.id)}
                className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-medium transition-colors duration-120 ease-out ${
                  active
                    ? "bg-primary text-on-primary"
                    : "bg-surface-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {visibleKeys.map((key) => {
          const meta = FEATURE_META[key];
          const value = features[key];

          return (
            <article
              key={key}
              className="rounded-xl border border-outline-variant/50 bg-surface-low p-4 transition-colors duration-120 ease-out hover:border-primary/40 hover:bg-surface-lowest"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-on-surface">
                    {meta.label}
                  </h3>
                  <p className="mt-0.5 font-mono text-[11px] text-outline">
                    {key}
                  </p>
                </div>
                <span className="shrink-0 rounded-lg border border-outline-variant/60 bg-surface-lowest px-2.5 py-1 font-mono text-sm font-bold text-primary tabular-nums">
                  {formatFeatureValue(key, value)}
                </span>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-on-surface-variant">
                {meta.description}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}