"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Clock,
  FlaskConical,
  Inbox,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { SIMULATION_URLS } from "@/data/mockData";
import {
  clearSavedHistory,
  deleteSavedScan,
  loadSavedHistory,
} from "@/lib/historyStorage";
import { extractDisplayHostname } from "@/lib/urlValidator";
import type { PredictionClass, ScanResult } from "@/types/phishing";
import StatusBadge from "@/components/result/StatusBadge";

type FilterClass = "all" | PredictionClass;
type SortOption = "newest" | "highest" | "lowest";

const CLASS_BAR_COLOR: Record<PredictionClass, string> = {
  legitimate: "bg-safe",
  phishing: "bg-error",
};

const FILTER_TABS: { id: FilterClass; label: string }[] = [
  { id: "all", label: "Semua" },
  { id: "legitimate", label: "Legitimate (1)" },
  { id: "phishing", label: "Phishing (0)" },
];

function formatCheckedAt(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

export default function HistoryView() {
  const [savedItems, setSavedItems] = useState<ScanResult[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [classFilter, setClassFilter] = useState<FilterClass>("all");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    setSavedItems(loadSavedHistory());
  }, []);

  const counts = useMemo(() => {
    return {
      all: savedItems.length,
      legitimate: savedItems.filter((item) => item.prediction === "legitimate")
        .length,
      phishing: savedItems.filter((item) => item.prediction === "phishing")
        .length,
    };
  }, [savedItems]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const matches = savedItems.filter((item) => {
      const host = extractDisplayHostname(item.url).toLowerCase();
      const matchClass =
        classFilter === "all" || item.prediction === classFilter;
      const matchQuery =
        !query ||
        item.url.toLowerCase().includes(query) ||
        host.includes(query);
      return matchClass && matchQuery;
    });

    return [...matches].sort((a, b) => {
      if (sortBy === "highest") {
        return (
          b.estimated_phishing_probability - a.estimated_phishing_probability
        );
      }
      if (sortBy === "lowest") {
        return (
          a.estimated_phishing_probability - b.estimated_phishing_probability
        );
      }
      return (
        new Date(b.checkedAt).getTime() - new Date(a.checkedAt).getTime()
      );
    });
  }, [savedItems, searchQuery, classFilter, sortBy]);

  const handleReset = () => {
    setSearchQuery("");
    setClassFilter("all");
    setSortBy("newest");
  };

  const handleDeleteSaved = (id: string) => {
    setSavedItems(deleteSavedScan(id));
  };

  const handleClearAllSaved = () => {
    clearSavedHistory();
    setSavedItems([]);
    setConfirmClear(false);
  };

  const statCards: {
    id: FilterClass;
    label: string;
    value: number;
    icon: typeof Clock;
    iconStyle: string;
    activeStyle: string;
  }[] = [
    {
      id: "all",
      label: "Total Scan Asli",
      value: counts.all,
      icon: Clock,
      iconStyle: "bg-surface-variant text-primary",
      activeStyle: "border-primary ring-2 ring-primary/15",
    },
    {
      id: "legitimate",
      label: "Legitimate (1)",
      value: counts.legitimate,
      icon: ShieldCheck,
      iconStyle: "bg-safe-container text-safe",
      activeStyle: "border-safe ring-2 ring-safe/15",
    },
    {
      id: "phishing",
      label: "Phishing (0)",
      value: counts.phishing,
      icon: ShieldAlert,
      iconStyle: "bg-error-container text-error",
      activeStyle: "border-error ring-2 ring-error/15",
    },
  ];

  const hasActiveFilter =
    searchQuery.trim() !== "" || classFilter !== "all" || sortBy !== "newest";

  return (
    <div className="space-y-8">
      {/* Kartu Statistik (hanya hasil scan asli) */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {statCards.map((card) => {
          const Icon = card.icon;
          const isSelected = classFilter === card.id;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => setClassFilter(card.id)}
              className={`rounded-xl border bg-surface-lowest p-5 text-left transition-colors duration-120 ease-out hover:border-outline ${
                isSelected ? card.activeStyle : "border-outline-variant/60"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-on-surface-variant">
                  {card.label}
                </span>
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${card.iconStyle}`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 font-display text-3xl font-bold tracking-tight text-on-surface tabular-nums">
                {card.value}
              </p>
            </button>
          );
        })}
      </section>

      {/* Panel Pencarian, Filter & Tabel Riwayat Asli */}
      <section className="rounded-xl border border-outline-variant/60 bg-surface-lowest p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 lg:max-w-md">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-outline"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari URL atau hostname..."
              aria-label="Cari riwayat URL atau hostname"
              className="h-11 w-full rounded-lg border border-outline-variant/80 bg-surface-low pr-4 pl-10 text-sm text-on-surface transition-colors duration-120 ease-out outline-none placeholder:text-outline focus:border-primary focus:bg-surface-lowest focus:ring-2 focus:ring-primary/15"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="sr-only" htmlFor="sort-history">
              Urutkan riwayat
            </label>
            <select
              id="sort-history"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="h-11 rounded-lg border border-outline-variant/80 bg-surface-low px-3.5 text-xs font-medium text-on-surface outline-none focus:border-primary focus:bg-surface-lowest focus:ring-2 focus:ring-primary/15 sm:text-sm"
            >
              <option value="newest">Terbaru</option>
              <option value="highest">Probabilitas Tertinggi</option>
              <option value="lowest">Probabilitas Terendah</option>
            </select>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-outline-variant/70 bg-surface-lowest px-3.5 text-xs font-medium text-on-surface transition-colors duration-120 ease-out hover:bg-surface-low sm:text-sm"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            )}

            {savedItems.length > 0 &&
              (confirmClear ? (
                <div className="inline-flex items-center gap-1.5 rounded-lg border border-error/30 bg-error-container/60 px-2 py-1">
                  <button
                    type="button"
                    onClick={handleClearAllSaved}
                    className="rounded-md bg-error px-3 py-1.5 text-xs font-semibold text-on-error transition-opacity duration-120 ease-out hover:opacity-90"
                  >
                    Yakin Hapus?
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="rounded-md px-2.5 py-1.5 text-xs font-medium text-on-surface transition-colors duration-120 ease-out hover:bg-surface-lowest"
                  >
                    Batal
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-error/30 bg-error-container/50 px-3.5 text-xs font-medium text-on-error-container transition-colors duration-120 ease-out hover:bg-error-container sm:text-sm"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Hapus Semua ({savedItems.length})</span>
                </button>
              ))}
          </div>
        </div>

        {/* Filter 2 Kelas */}
        <div
          className="mt-4 flex flex-wrap gap-1.5 border-b border-outline-variant/40 pb-4"
          role="group"
          aria-label="Filter kelas hasil scan"
        >
          {FILTER_TABS.map((tab) => {
            const active = classFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setClassFilter(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors duration-120 ease-out ${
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

        {savedItems.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-outline-variant bg-surface-low px-4 py-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-surface-container text-outline">
              <Inbox className="h-6 w-6" />
            </div>
            <h3 className="mt-3 text-sm font-semibold text-on-surface">
              Belum ada riwayat scan asli
            </h3>
            <p className="mt-1 text-xs text-on-surface-variant">
              Hanya pemeriksaan URL yang berhasil lewat API backend yang akan
              tersimpan di sini (di browser lokal).
            </p>
            <Link
              href="/"
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-on-primary transition-colors duration-120 ease-out hover:bg-primary-container"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Mulai Periksa URL</span>
            </Link>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-outline-variant bg-surface-low px-4 py-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-surface-container text-outline">
              <Inbox className="h-6 w-6" />
            </div>
            <h3 className="mt-3 text-sm font-semibold text-on-surface">
              Tidak ada data yang cocok
            </h3>
            <p className="mt-1 text-xs text-on-surface-variant">
              Coba ubah kata kunci pencarian atau reset filter kelas.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-on-primary transition-colors duration-120 ease-out hover:bg-primary-container"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Tampilkan Semua</span>
            </button>
          </div>
        ) : (
          <>
            {/* Tabel Desktop */}
            <div className="mt-4 hidden overflow-x-auto md:block">
              <table className="w-full min-w-0 border-collapse text-left">
                <thead>
                  <tr className="border-b border-outline-variant/50 text-[11px] font-semibold tracking-wider text-on-surface-variant uppercase">
                    <th className="py-3 pr-4">Hostname &amp; URL</th>
                    <th className="px-4 py-3">Prediksi</th>
                    <th className="px-4 py-3">Prob. Phishing</th>
                    <th className="px-4 py-3">Waktu Cek</th>
                    <th className="py-3 pl-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/40">
                  {filteredItems.map((item) => {
                    const host = extractDisplayHostname(item.url);
                    const pct = Math.max(
                      0,
                      Math.min(100, item.estimated_phishing_probability * 100)
                    );
                    const pctLabel = Number.isInteger(pct)
                      ? `${pct}%`
                      : `${pct.toFixed(1)}%`;

                    return (
                      <tr
                        key={item.id}
                        className="transition-colors duration-120 ease-out hover:bg-surface-low/80"
                      >
                        <td className="max-w-sm py-4 pr-4">
                          <p className="truncate font-mono text-sm font-medium text-on-surface">
                            {host}
                          </p>
                          <p className="mt-0.5 truncate font-mono text-xs text-on-surface-variant">
                            {item.url}
                          </p>
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap">
                          <StatusBadge
                            prediction={item.prediction}
                            size="sm"
                            showDot={false}
                          />
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2.5">
                            <div className="h-2 w-20 overflow-hidden rounded-full bg-surface-container">
                              <div
                                className={`h-full rounded-full ${CLASS_BAR_COLOR[item.prediction]}`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="text-xs font-semibold text-on-surface tabular-nums">
                              {pctLabel}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-xs whitespace-nowrap text-on-surface-variant tabular-nums">
                          {formatCheckedAt(item.checkedAt)} WIB
                        </td>
                        <td className="py-4 pl-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <Link
                              href={`/hasil?id=${encodeURIComponent(item.id)}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-outline-variant/70 bg-surface-lowest px-3 py-1.5 text-xs font-medium text-on-surface transition-colors duration-120 ease-out hover:border-primary/60 hover:bg-surface-variant/50 hover:text-primary"
                            >
                              <span>Detail</span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => handleDeleteSaved(item.id)}
                              aria-label={`Hapus riwayat ${host}`}
                              title="Hapus dari riwayat lokal"
                              className="inline-flex h-7.5 w-7.5 items-center justify-center rounded-lg border border-outline-variant/70 bg-surface-lowest text-outline transition-colors duration-120 ease-out hover:border-error/40 hover:bg-error-container/60 hover:text-error"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Kartu Mobile */}
            <div className="mt-4 space-y-3 md:hidden">
              {filteredItems.map((item) => {
                const host = extractDisplayHostname(item.url);
                const pct = Math.max(
                  0,
                  Math.min(100, item.estimated_phishing_probability * 100)
                );
                const pctLabel = Number.isInteger(pct)
                  ? `${pct}%`
                  : `${pct.toFixed(1)}%`;

                return (
                  <article
                    key={item.id}
                    className="rounded-xl border border-outline-variant/50 bg-surface-low p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-mono text-sm font-medium text-on-surface">
                          {host}
                        </p>
                        <p className="mt-0.5 truncate font-mono text-xs text-on-surface-variant">
                          {item.url}
                        </p>
                      </div>
                      <StatusBadge
                        prediction={item.prediction}
                        size="sm"
                        showDot={false}
                      />
                    </div>

                    <div className="mt-3 flex items-center gap-2.5">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-container">
                        <div
                          className={`h-full rounded-full ${CLASS_BAR_COLOR[item.prediction]}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-xs font-semibold text-on-surface tabular-nums">
                        {pctLabel}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-outline-variant/40 pt-3">
                      <span className="text-xs text-on-surface-variant tabular-nums">
                        {formatCheckedAt(item.checkedAt)} WIB
                      </span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleDeleteSaved(item.id)}
                          aria-label={`Hapus riwayat ${host}`}
                          className="inline-flex items-center gap-1 text-xs font-medium text-error hover:opacity-80"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Hapus</span>
                        </button>
                        <Link
                          href={`/hasil?id=${encodeURIComponent(item.id)}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                        >
                          <span>Detail</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </section>

      {/* Bagian Terpisah: Contoh Simulasi (TIDAK dicampur ke riwayat asli) */}
      <section className="rounded-xl border border-outline-variant/60 bg-surface-low p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-variant text-primary">
              <FlaskConical className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-base font-semibold tracking-tight text-on-surface">
                Contoh URL Simulasi (Bukan Riwayat Asli)
              </h2>
              <p className="text-xs text-on-surface-variant">
                Referensi pengujian saja — terpisah dari riwayat lokal dan tidak
                dihitung dalam statistik di atas.
              </p>
            </div>
          </div>
          <span className="rounded-full border border-outline-variant/60 bg-surface-lowest px-2.5 py-1 text-[11px] font-medium text-on-surface-variant">
            Data statis: src/data/mockData.ts
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {SIMULATION_URLS.map((sample) => (
            <article
              key={sample.id}
              className="rounded-lg border border-outline-variant/50 bg-surface-lowest p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-on-surface">
                  {sample.label}
                </h3>
                <span className="rounded-full bg-surface-container px-2 py-0.5 text-[10px] font-semibold text-on-surface-variant">
                  Contoh {sample.expectedPrediction === "phishing" ? "Phishing (0)" : "Legitimate (1)"}
                </span>
              </div>
              <p className="mt-1.5 font-mono text-xs break-all text-on-surface-variant">
                {sample.url}
              </p>
              <p className="mt-1.5 text-xs text-on-surface-variant">
                {sample.description}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}