"use client";

import { useMemo, useState } from "react";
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
} from "lucide-react";
import { MOCK_SCAN_RESULTS } from "@/data/mockData";
import type { PhishingStatus } from "@/types/phishing";
import StatusBadge from "@/components/result/StatusBadge";

type FilterStatus = "all" | PhishingStatus;
type SortOption = "newest" | "highest" | "lowest";

const STATUS_BAR_COLOR: Record<PhishingStatus, string> = {
  aman: "bg-emerald-500",
  mencurigakan: "bg-amber-500",
  phishing: "bg-rose-500",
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
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("all");
  const [sortBy, setSortBy] = useState<SortOption>("newest");

  const counts = useMemo(() => {
    return {
      all: MOCK_SCAN_RESULTS.length,
      aman: MOCK_SCAN_RESULTS.filter((item) => item.status === "aman").length,
      mencurigakan: MOCK_SCAN_RESULTS.filter(
        (item) => item.status === "mencurigakan"
      ).length,
      phishing: MOCK_SCAN_RESULTS.filter((item) => item.status === "phishing")
        .length,
    };
  }, []);

  const filteredResults = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const matches = MOCK_SCAN_RESULTS.filter((item) => {
      const matchStatus =
        statusFilter === "all" || item.status === statusFilter;
      const matchQuery =
        !query ||
        item.url.toLowerCase().includes(query) ||
        item.domain.toLowerCase().includes(query);
      return matchStatus && matchQuery;
    });

    return [...matches].sort((a, b) => {
      if (sortBy === "highest") return b.riskScore - a.riskScore;
      if (sortBy === "lowest") return a.riskScore - b.riskScore;
      return new Date(b.checkedAt).getTime() - new Date(a.checkedAt).getTime();
    });
  }, [searchQuery, statusFilter, sortBy]);

  const handleReset = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setSortBy("newest");
  };

  const statCards: {
    id: FilterStatus;
    label: string;
    value: number;
    icon: typeof Clock;
    iconStyle: string;
    activeRing: string;
  }[] = [
    {
      id: "all",
      label: "Total Simulasi",
      value: counts.all,
      icon: Clock,
      iconStyle: "bg-blue-50 text-blue-600 ring-blue-200/70",
      activeRing: "border-blue-300 ring-2 ring-blue-100",
    },
    {
      id: "aman",
      label: "Aman",
      value: counts.aman,
      icon: ShieldCheck,
      iconStyle: "bg-emerald-50 text-emerald-600 ring-emerald-200/70",
      activeRing: "border-emerald-300 ring-2 ring-emerald-100",
    },
    {
      id: "mencurigakan",
      label: "Mencurigakan",
      value: counts.mencurigakan,
      icon: AlertTriangle,
      iconStyle: "bg-amber-50 text-amber-600 ring-amber-200/70",
      activeRing: "border-amber-300 ring-2 ring-amber-100",
    },
    {
      id: "phishing",
      label: "Phishing",
      value: counts.phishing,
      icon: ShieldAlert,
      iconStyle: "bg-rose-50 text-rose-600 ring-rose-200/70",
      activeRing: "border-rose-300 ring-2 ring-rose-100",
    },
  ];

  const hasActiveFilter =
    searchQuery.trim() !== "" || statusFilter !== "all" || sortBy !== "newest";

  return (
    <div className="space-y-6">
      {/* Kartu Statistik (bisa diklik sebagai filter) */}
      <section className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          const isSelected = statusFilter === card.id;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => setStatusFilter(card.id)}
              className={`rounded-3xl border bg-white p-5 text-left shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                isSelected ? card.activeRing : "border-slate-200/80"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500">
                  {card.label}
                </span>
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset ${card.iconStyle}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
                {card.value}
              </p>
            </button>
          );
        })}
      </section>

      {/* Panel Kontrol + Daftar Riwayat */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Kolom Pencarian */}
          <div className="relative flex-1 lg:max-w-md">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari URL atau domain..."
              aria-label="Cari riwayat URL atau domain"
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pr-4 pl-10 text-sm text-slate-900 transition-colors outline-none placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Urutkan */}
            <label className="sr-only" htmlFor="sort-history">
              Urutkan riwayat
            </label>
            <select
              id="sort-history"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs font-medium text-slate-700 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 sm:text-sm"
            >
              <option value="newest">Terbaru</option>
              <option value="highest">Skor Tertinggi</option>
              <option value="lowest">Skor Terendah</option>
            </select>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 sm:text-sm"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Filter Pill */}
        <div
          className="mt-4 flex flex-wrap gap-1.5 border-b border-slate-100 pb-4"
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
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "bg-slate-900 text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none font-semibold tabular-nums ${
                    active ? "bg-white/20 text-white" : "bg-white text-slate-600"
                  }`}
                >
                  {counts[tab.id]}
                </span>
              </button>
            );
          })}
        </div>

        {filteredResults.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-200/70 text-slate-500">
              <Inbox className="h-6 w-6" />
            </div>
            <h3 className="mt-3 text-sm font-semibold text-slate-900">
              Tidak ada data yang cocok
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Coba ubah kata kunci pencarian atau reset filter status.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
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
                  <tr className="border-b border-slate-100 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                    <th className="py-3 pr-4">Domain &amp; URL</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Skor Risiko</th>
                    <th className="px-4 py-3">Waktu Cek</th>
                    <th className="py-3 pl-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredResults.map((item) => (
                    <tr
                      key={item.id}
                      className="group transition-colors hover:bg-slate-50/80"
                    >
                      <td className="max-w-sm py-4 pr-4">
                        <p className="truncate font-mono text-sm font-semibold text-slate-900">
                          {item.domain}
                        </p>
                        <p className="mt-0.5 truncate font-mono text-xs text-slate-500">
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
                          <div className="h-2 w-20 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className={`h-full rounded-full ${STATUS_BAR_COLOR[item.status]}`}
                              style={{ width: `${item.riskScore}%` }}
                            />
                          </div>
                          <span className="text-xs font-semibold text-slate-700 tabular-nums">
                            {item.riskScore}/100
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-xs whitespace-nowrap text-slate-500">
                        {formatCheckedAt(item.checkedAt)} WIB
                      </td>
                      <td className="py-4 pl-4 text-right whitespace-nowrap">
                        <Link
                          href={`/hasil?id=${item.id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                        >
                          <span>Detail</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Kartu Mobile */}
            <div className="mt-4 space-y-3 md:hidden">
              {filteredResults.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-mono text-sm font-semibold text-slate-900">
                        {item.domain}
                      </p>
                      <p className="mt-0.5 truncate font-mono text-xs text-slate-500">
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
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200/70">
                      <div
                        className={`h-full rounded-full ${STATUS_BAR_COLOR[item.status]}`}
                        style={{ width: `${item.riskScore}%` }}
                      />
                    </div>
                    <span className="text-xs font-semibold text-slate-700 tabular-nums">
                      {item.riskScore}/100
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-slate-200/70 pt-3">
                    <span className="text-xs text-slate-500">
                      {formatCheckedAt(item.checkedAt)} WIB
                    </span>
                    <Link
                      href={`/hasil?id=${item.id}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
                    >
                      <span>Lihat Detail</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}