import { AlertTriangle, ShieldAlert, ShieldCheck } from "lucide-react";
import type { PhishingStatus } from "@/types/phishing";

interface StatusBadgeProps {
  status: PhishingStatus;
  size?: "sm" | "md" | "lg";
  showDot?: boolean;
}

const STATUS_STYLES: Record<
  PhishingStatus,
  {
    label: string;
    wrapper: string;
    dot: string;
    icon: typeof ShieldCheck;
  }
> = {
  aman: {
    label: "Aman",
    wrapper: "border-emerald-200/80 bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
    icon: ShieldCheck,
  },
  mencurigakan: {
    label: "Mencurigakan",
    wrapper: "border-amber-200/80 bg-amber-50 text-amber-800",
    dot: "bg-amber-500",
    icon: AlertTriangle,
  },
  phishing: {
    label: "Phishing",
    wrapper: "border-rose-200/80 bg-rose-50 text-rose-700",
    dot: "bg-rose-500",
    icon: ShieldAlert,
  },
};

const SIZE_CLASSES = {
  sm: "gap-1.5 px-2.5 py-1 text-xs",
  md: "gap-2 px-3 py-1.5 text-xs sm:text-sm",
  lg: "gap-2 px-4 py-2 text-sm",
};

export default function StatusBadge({
  status,
  size = "md",
  showDot = true,
}: StatusBadgeProps) {
  const config = STATUS_STYLES[status];
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center rounded-full border font-semibold tracking-tight ${SIZE_CLASSES[size]} ${config.wrapper}`}
    >
      {showDot && (
        <span className="relative flex h-2 w-2" aria-hidden="true">
          <span
            className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${config.dot}`}
          />
          <span
            className={`relative inline-flex h-2 w-2 rounded-full ${config.dot}`}
          />
        </span>
      )}
      <Icon className={size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"} />
      <span>{config.label}</span>
    </span>
  );
}