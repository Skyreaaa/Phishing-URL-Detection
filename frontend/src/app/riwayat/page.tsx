import type { Metadata } from "next";
import Link from "next/link";
import { Plus, ShieldCheck } from "lucide-react";
import HistoryView from "@/components/history/HistoryView";

export const metadata: Metadata = {
  title: "Riwayat Pengecekan — PhishGuard",
  description:
    "Daftar simulasi riwayat pemeriksaan URL beserta filter status risiko.",
};

export default function RiwayatPage() {
  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant/40 bg-surface-variant/75 px-3 py-1 text-xs font-medium text-primary">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Riwayat lokal &amp; simulasi</span>
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-on-surface sm:text-3xl">
            Riwayat Pengecekan
          </h1>
          <p className="max-w-2xl text-sm text-on-surface-variant">
            Telusuri kembali daftar tautan yang pernah diperiksa, filter
            berdasarkan tingkat risiko, dan buka rincian indikatornya.
          </p>
        </div>

        <Link
          href="/"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary transition-colors duration-120 ease-out hover:bg-primary-container"
        >
          <Plus className="h-4 w-4" />
          <span>Periksa Link Baru</span>
        </Link>
      </header>

      <HistoryView />
    </div>
  );
}