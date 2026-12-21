"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  Clock,
  Inbox,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { MOCK_SCAN_RESULTS } from "@/data/mockData";
import {
  clearSavedHistory,
  deleteSavedScan,
  loadSavedHistory,
  normalizeUrlKey,
} from "@/lib/historyStorage";
import type { PhishingStatus, ScanResult } from "@/types/phishing";
import StatusBadge from "@/components/result/StatusBadge";

type FilterStatus = "all" | PhishingStatus;
type SortOption = "newest" | "highest" | "lowest";

interface HistoryEntry {
  data: ScanResult;
  isSaved: boolean;
}

const STATUS_BAR_COLOR: Record<PhishingStatus, string> = {
  aman: "bg-safe",
  mencurigakan: "bg-warning",
  phishing: "bg-error",
};

const FILTER_TABS: { id: FilterStatus; label: string }[] = [
  { id: "all", label: "Semua" },
  { id: "aman", label: "Aman" },
  { id: "mencurigakan", label: "Mencurigakan" },
  { id: "phishing", label: "Phishing" },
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
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("all");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    setSavedItems(loadSavedHistory());
  }, []);

  const combinedEntries = useMemo<HistoryEntry[]>(() => {
    const savedKeys = new Set(
      savedItems.map((item) => normalizeUrlKey(item.url))
    );

    const fromSaved: HistoryEntry[] = savedItems.map((data) => ({
      data,
      isSaved: true,
    }));

    const fromMock: HistoryEntry[] = MOCK_SCAN_RESULTS.filter(
      (item) => !savedKeys.has(normalizeUrlKey(item.url))
    ).map((data) => ({
      data,
      isSaved: false,
    }));

    return [...fromSaved, ...fromMock];
  }, [savedItems]);

  const counts = useMemo(() => {
    return {
      all: combinedEntries.length,
      aman: combinedEntries.filter((entry) => entry.data.status === "aman")
        .length,
      mencurigakan: combinedEntries.filter(
        (entry) => entry.data.status === "mencurigakan"
      ).length,
      phishing: combinedEntries.filter(
        (entry) => entry.data.status === "phishing"
      ).length,
    };
  }, [combinedEntries]);

  const filteredEntries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const matches = combinedEntries.filter(({ data }) => {
      const matchStatus =
        statusFilter === "all" || data.status === statusFilter;
      const matchQuery =
        !query ||
        data.url.toLowerCase().includes(query) ||
        data.domain.toLowerCase().includes(query);
      return matchStatus && matchQuery;
    });

    return [...matches].sort((a, b) => {
      if (sortBy === "highest") return b.data.riskScore - a.data.riskScore;
      if (sortBy === "lowest") return a.data.riskScore - b.data.riskScore;
      return (
        new Date(b.data.checkedAt).getTime() -
        new Date(a.data.checkedAt).getTime()
      );
    });
  }, [combinedEntries, searchQuery, statusFilter, sortBy]);

  const handleReset = () => {
    setSearchQuery("");
    setStatusFilter("all");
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
    id: FilterStatus;
    label: string;
    value: number;
    icon: typeof Clock;
    iconStyle: string;
    activeStyle: string;
  }[] = [
    {
      id: "all",
      label: "Total Riwayat",
      value: counts.all,
      icon: Clock,
      iconStyle: "bg-surface-variant text-primary",
      activeStyle: "border-primary ring-2 ring-primary/15",
    },
    {
      id: "aman",
      label: "Aman",
      value: counts.aman,
      icon: ShieldCheck,
      iconStyle: "bg-safe-container text-safe",
      activeStyle: "border-safe ring-2 ring-safe/15",
    },
    {
      id: "mencurigakan",
      label: "Mencurigakan",
      value: counts.mencurigakan,
      icon: AlertTriangle,
      iconStyle: "bg-warning-container text-warning",
      activeStyle: "border-warning ring-2 ring-warning/15",
    },
    {
      id: "phishing",
      label: "Phishing",
      value: counts.phishing,
      icon: ShieldAlert,
      iconStyle: "bg-error-container text-error",
      activeStyle: "border-error ring-2 ring-error/15",
    },
  ];

  const hasActiveFilter =
    searchQuery.trim() !== "" || statusFilter !== "all" || sortBy !== "newest";

  const getDetailHref = (entry: HistoryEntry) =>
    entry.isSaved
      ? `/hasil?id=${encodeURIComponent(entry.data.id)}&url=${encodeURIComponent(
          entry.data.url
        )}`
      : `/hasil?id=${encodeURIComponent(entry.data.id)}`;

  return (
    <div className="space-y-6">
      {/* Kartu Statistik */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          const isSelected = statusFilter === card.id;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => setStatusFilter(card.id)}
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

      {/* Panel Pencarian, Filter & Tabel */}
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
              placeholder="Cari URL atau domain..."
              aria-label="Cari riwayat URL atau domain"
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
              <option value="highest">Skor Tertinggi</option>
              <option value="lowest">Skor Terendah</option>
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
                  <span>Hapus Lokal ({savedItems.length})</span>
                </button>
              ))}
          </div>
        </div>

        {/* Filter Status Pill */}
        <div
          className="mt-4 flex flex-wrap gap-1.5 border-b border-outline-variant/40 pb-4"
          role="group"
          aria-label="Filter status riwayat"
        >
          {FILTER_TABS.map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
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

        {filteredEntries.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-outline-variant bg-surface-low px-4 py-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-surface-container text-outline">
              <Inbox className="h-6 w-6" />
            </div>
            <h3 className="mt-3 text-sm font-semibold text-on-surface">
              Tidak ada data yang cocok
            </h3>
            <p className="mt-1 text-xs text-on-surface-variant">
              Coba ubah kata kunci pencarian atau reset filter status.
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
                    <th className="py-3 pr-4">Domain &amp; URL</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Skor Risiko</th>
                    <th className="px-4 py-3">Waktu Cek</th>
                    <th className="py-3 pl-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/40">
                  {filteredEntries.map((entry) => {
                    const { data: item, isSaved } = entry;
                    return (
                      <tr
                        key={item.id}
                        className="transition-colors duration-120 ease-out hover:bg-surface-low/80"
                      >
                        <td className="max-w-sm py-4 pr-4">
                          <div className="flex items-center gap-2">
                            <p className="truncate font-mono text-sm font-medium text-on-surface">
                              {item.domain}
                            </p>
                            {isSaved && (
                              <span className="shrink-0 rounded-full bg-surface-variant px-2 py-0.5 text-[10px] font-semibold text-primary">
                                Tersimpan
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 truncate font-mono text-xs text-on-surface-variant">
                            {item.url}
                          </p>
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap">
                          <StatusBadge
                            status={item.status}
                            size="sm"
                            showDot={false}
                          />
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2.5">
                            <div className="h-2 w-20 overflow-hidden rounded-full bg-surface-container">
                              <div
                                className={`h-full rounded-full ${STATUS_BAR_COLOR[item.status]}`}
                                style={{ width: `${item.riskScore}%` }}
                              />
                            </div>
                            <span className="text-xs font-semibold text-on-surface tabular-nums">
                              {item.riskScore}/100
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-xs whitespace-nowrap text-on-surface-variant tabular-nums">
                          {formatCheckedAt(item.checkedAt)} WIB
                        </td>
                        <td className="py-4 pl-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <Link
                              href={getDetailHref(entry)}
                              className="inline-flex items-center gap-1 rounded-lg border border-outline-variant/70 bg-surface-lowest px-3 py-1.5 text-xs font-medium text-on-surface transition-colors duration-120 ease-out hover:border-primary/60 hover:bg-surface-variant/50 hover:text-primary"
                            >
                              <span>Detail</span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </Link>
                            {isSaved && (
                              <button
                                type="button"
                                onClick={() => handleDeleteSaved(item.id)}
                                aria-label={`Hapus riwayat ${item.domain}`}
                                title="Hapus dari riwayat lokal"
                                className="inline-flex h-7.5 w-7.5 items-center justify-center rounded-lg border border-outline-variant/70 bg-surface-lowest text-outline transition-colors duration-120 ease-out hover:border-error/40 hover:bg-error-container/60 hover:text-error"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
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
              {filteredEntries.map((entry) => {
                const { data: item, isSaved } = entry;
                return (
                  <article
                    key={item.id}
                    className="rounded-xl border border-outline-variant/50 bg-surface-low p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="truncate font-mono text-sm font-medium text-on-surface">
                            {item.domain}
                          </p>
                          {isSaved && (
                            <span className="shrink-0 rounded-full bg-surface-variant px-2 py-0.5 text-[10px] font-semibold text-primary">
                              Tersimpan
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 truncate font-mono text-xs text-on-surface-variant">
                          {item.url}
                        </p>
                      </div>
                      <StatusBadge
                        status={item.status}
                        size="sm"
                        showDot={false}
                      />
                    </div>

                    <div className="mt-3 flex items-center gap-2.5">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-container">
                        <div
                          className={`h-full rounded-full ${STATUS_BAR_COLOR[item.status]}`}
                          style={{ width: `${item.riskScore}%` }}
                        />
                      </div>
                      <span className="text-xs font-semibold text-on-surface tabular-nums">
                        {item.riskScore}/100
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-outline-variant/40 pt-3">
                      <span className="text-xs text-on-surface-variant tabular-nums">
                        {formatCheckedAt(item.checkedAt)} WIB
                      </span>
                      <div className="flex items-center gap-3">
                        {isSaved && (
                          <button
                            type="button"
                            onClick={() => handleDeleteSaved(item.id)}
                            aria-label={`Hapus riwayat ${item.domain}`}
                            className="inline-flex items-center gap-1 text-xs font-medium text-error hover:opacity-80"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Hapus</span>
                          </button>
                        )}
                        <Link
                          href={getDetailHref(entry)}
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
    </div>
  );
}