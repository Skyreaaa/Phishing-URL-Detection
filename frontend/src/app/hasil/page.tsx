import { Suspense } from "react";
import type { Metadata } from "next";
import ResultView from "@/components/result/ResultView";

export const metadata: Metadata = {
  title: "Hasil Analisis — PhishGuard",
  description: "Rincian skor risiko dan indikator keamanan tautan.",
};

function ResultSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="flex items-center justify-between">
        <div className="h-9 w-32 rounded-full bg-surface-container" />
        <div className="h-8 w-48 rounded-full bg-surface-container" />
      </div>
      <div className="h-64 rounded-2xl bg-surface-high" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="h-20 rounded-xl bg-surface-container" />
        <div className="h-20 rounded-xl bg-surface-container" />
        <div className="h-20 rounded-xl bg-surface-container" />
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="h-72 rounded-xl bg-surface-container lg:col-span-2" />
        <div className="h-72 rounded-xl bg-surface-highest" />
      </div>
    </div>
  );
}

export default function HasilPage() {
  return (
    <Suspense fallback={<ResultSkeleton />}>
      <ResultView />
    </Suspense>
  );
}