"use client";

import { useEffect, useState } from "react";
import type { PredictionClass } from "@/types/phishing";

interface RiskMeterProps {
  probability: number; // estimated_phishing_probability (0..1)
  prediction: PredictionClass;
}

const METER_THEME: Record<
  PredictionClass,
  {
    stroke: string;
    track: string;
    text: string;
    caption: string;
  }
> = {
  legitimate: {
    stroke: "stroke-safe",
    track: "stroke-safe-container",
    text: "text-safe",
    caption: "Kelas Legitimate (1)",
  },
  phishing: {
    stroke: "stroke-error",
    track: "stroke-error-container",
    text: "text-error",
    caption: "Kelas Phishing (0)",
  },
};

export default function RiskMeter({ probability, prediction }: RiskMeterProps) {
  const clampedPercent = Math.max(0, Math.min(100, probability * 100));
  const [animatedPercent, setAnimatedPercent] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedPercent(clampedPercent);
    }, 40);
    return () => clearTimeout(timer);
  }, [clampedPercent]);

  const theme = METER_THEME[prediction];
  const size = 180;
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animatedPercent / 100) * circumference;

  const formattedPercent = Number.isInteger(clampedPercent)
    ? `${clampedPercent}%`
    : `${clampedPercent.toFixed(1)}%`;

  return (
    <div className="flex flex-col items-center justify-center gap-3 text-center">
      <div className="relative flex h-45 w-45 items-center justify-center">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90"
          role="img"
          aria-label={`Estimasi probabilitas phishing ${formattedPercent}`}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            strokeWidth={strokeWidth}
            className={theme.track}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className={`${theme.stroke} transition-[stroke-dashoffset] duration-300 ease-out`}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center px-3 text-center">
          <span className="text-[10px] font-medium tracking-wider text-on-surface-variant uppercase">
            Probabilitas Phishing
          </span>
          <div className="mt-0.5 flex items-baseline gap-0.5">
            <span
              className={`font-display text-3xl font-bold tracking-tight tabular-nums ${theme.text}`}
            >
              {formattedPercent}
            </span>
          </div>
          <span className="mt-1 text-xs font-medium text-on-surface-variant">
            {theme.caption}
          </span>
        </div>
      </div>

      <p className="max-w-52 text-[11px] leading-snug text-on-surface-variant">
        Nilai <code className="font-mono">estimated_phishing_probability × 100</code>.
        Bukan ukuran kepastian bahwa situs aman atau berbahaya.
      </p>
    </div>
  );
}