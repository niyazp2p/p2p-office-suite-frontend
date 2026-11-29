import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface MetricPillProps {
  label: string;
  value: string | number;
  subtitle?: string;
  href?: string;
  variant?: "default" | "warning" | "danger" | "success" | "accent";
  icon?: React.ComponentType<{ className?: string }>;
}

const variantStyles = {
  default: "bg-white border-p2p-slate hover:border-p2p-electric text-p2p-navy",
  warning: "bg-amber-50/60 border-amber-200 text-amber-950",
  danger: "bg-rose-50/60 border-rose-200 text-rose-950",
  success: "bg-emerald-50/60 border-emerald-200 text-emerald-950",
  accent: "bg-blue-50/50 border-p2p-electric/40 text-p2p-navy",
};

export function MetricPill({
  label,
  value,
  subtitle,
  href,
  variant = "default",
  icon: Icon,
}: MetricPillProps) {
  const content = (
    <div
      className={`rounded-2xl border p-4.5 transition-all shadow-card-modern ${variantStyles[variant]} ${
        href ? "group cursor-pointer hover:shadow-electric-glow" : ""
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-mono uppercase font-bold tracking-wider text-p2p-ink-muted">
          {label}
        </span>
        {Icon && <Icon className="w-4 h-4 text-p2p-cobalt shrink-0" />}
      </div>

      <div className="mt-2.5 flex items-baseline justify-between">
        <span className="text-2xl font-bold font-display tracking-tight text-p2p-navy">
          {value}
        </span>
        {href && (
          <ChevronRight className="w-4 h-4 text-p2p-ink-muted group-hover:text-p2p-cobalt group-hover:translate-x-0.5 transition-all" />
        )}
      </div>

      {subtitle && (
        <p className="mt-1 text-[11px] font-medium text-p2p-ink-muted line-clamp-1">
          {subtitle}
        </p>
      )}
    </div>
  );

  return href ? <Link href={href}>{content}</Link> : content;
}