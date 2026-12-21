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
    shortLabel: string;
    wrapper: string;
    dot: string;
    icon: typeof ShieldCheck;
  }
> = {
  aman: {
    label: "Aman",
    shortLabel: "Aman",
    wrapper: "border-safe/25 bg-safe-container text-on-safe-container",
    dot: "bg-safe",
    icon: ShieldCheck,
  },
  mencurigakan: {
    label: "Mencurigakan",
    shortLabel: "Mencurigakan",
    wrapper: "border-warning/25 bg-warning-container text-on-warning-container",
    dot: "bg-warning",
    icon: AlertTriangle,
  },
  phishing: {
    label: "Berbahaya (Phishing)",
    shortLabel: "Phishing",
    wrapper: "border-error/25 bg-error-container text-on-error-container",
    dot: "bg-error",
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
  const label = size === "sm" ? config.shortLabel : config.label;

  return (
    <span
      className={`inline-flex items-center rounded-full border font-semibold tracking-tight ${SIZE_CLASSES[size]} ${config.wrapper}`}
    >
      {showDot && (
        <span
          aria-hidden="true"
          className={`h-2 w-2 rounded-full ${config.dot}`}
        />
      )}
      <Icon className={size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"} />
      <span>{label}</span>
    </span>
  );
}