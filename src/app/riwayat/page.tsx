import type { Metadata } from "next";
import Link from "next/link";
import { Plus, Sparkles } from "lucide-react";
import HistoryView from "@/components/history/HistoryView";

export const metadata: Metadata = {
  title: "Riwayat Pengecekan — PhishGuard",
  description:
    "Daftar simulasi riwayat pemeriksaan URL beserta filter status risiko.",
};

export default function RiwayatPage() {
  return (
    <div className="space-y-6 py-2 sm:py-4">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-200/80 bg-blue-50/80 px-3 py-1 text-xs font-medium text-blue-700">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Data simulasi sementara</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Riwayat Pengecekan
          </h1>
          <p className="max-w-2xl text-sm text-slate-600">
            Telusuri kembali daftar contoh tautan yang pernah diperiksa, filter
            berdasarkan tingkat risiko, dan buka rincian indikatornya.
          </p>
        </div>

        <Link
          href="/"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          <span>Periksa Link Baru</span>
        </Link>
      </header>

      <HistoryView />
    </div>
  );
}