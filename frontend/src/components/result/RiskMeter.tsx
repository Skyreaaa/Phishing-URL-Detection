"use client";

import { useEffect, useState } from "react";
import type { PhishingStatus } from "@/types/phishing";

interface RiskMeterProps {
  score: number;
  confidence: number;
  status: PhishingStatus;
}

const METER_THEME: Record<
  PhishingStatus,
  {
    stroke: string;
    track: string;
    text: string;
    caption: string;
    pill: string;
  }
> = {
  aman: {
    stroke: "stroke-safe",
    track: "stroke-safe-container",
    text: "text-safe",
    caption: "Risiko Rendah",
    pill: "bg-safe-container text-on-safe-container",
  },
  mencurigakan: {
    stroke: "stroke-warning",
    track: "stroke-warning-container",
    text: "text-warning",
    caption: "Risiko Sedang",
    pill: "bg-warning-container text-on-warning-container",
  },
  phishing: {
    stroke: "stroke-error",
    track: "stroke-error-container",
    text: "text-error",
    caption: "Risiko Tinggi",
    pill: "bg-error-container text-on-error-container",
  },
};

export default function RiskMeter({
  score,
  confidence,
  status,
}: RiskMeterProps) {
  const clampedScore = Math.max(0, Math.min(100, Math.round(score)));
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedScore(clampedScore);
    }, 40);
    return () => clearTimeout(timer);
  }, [clampedScore]);

  const theme = METER_THEME[status];
  const size = 180;
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animatedScore / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center gap-3">
      <div className="relative flex h-45 w-45 items-center justify-center">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90"
          role="img"
          aria-label={`Skor risiko ${clampedScore} dari 100`}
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

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[11px] font-medium tracking-wider text-on-surface-variant uppercase">
            Skor Risiko
          </span>
          <div className="mt-0.5 flex items-baseline gap-0.5">
            <span
              className={`font-display text-4xl font-bold tracking-tight tabular-nums ${theme.text}`}
            >
              {clampedScore}
            </span>
            <span className="text-sm font-medium text-outline">/100</span>
          </div>
          <span className="mt-1 text-xs font-medium text-on-surface-variant">
            {theme.caption}
          </span>
        </div>
      </div>

      <span
        className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold tabular-nums ${theme.pill}`}
      >
        Keyakinan model {confidence}%
      </span>
    </div>
  );
}