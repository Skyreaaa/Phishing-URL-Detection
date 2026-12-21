import { ShieldAlert, ShieldCheck } from "lucide-react";
import type { PredictionClass } from "@/types/phishing";

interface StatusBadgeProps {
  prediction: PredictionClass;
  size?: "sm" | "md" | "lg";
  showDot?: boolean;
}

const STATUS_STYLES: Record<
  PredictionClass,
  {
    label: string;
    shortLabel: string;
    wrapper: string;
    dot: string;
    icon: typeof ShieldCheck;
  }
> = {
  legitimate: {
    label: "Legitimate (1)",
    shortLabel: "Legitimate (1)",
    wrapper: "border-safe/25 bg-safe-container text-on-safe-container",
    dot: "bg-safe",
    icon: ShieldCheck,
  },
  phishing: {
    label: "Phishing (0)",
    shortLabel: "Phishing (0)",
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
  prediction,
  size = "md",
  showDot = true,
}: StatusBadgeProps) {
  const config = STATUS_STYLES[prediction];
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