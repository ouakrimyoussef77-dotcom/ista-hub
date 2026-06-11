"use client";

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: { value: number; positive: boolean };
  className?: string;
  color?: "primary" | "success" | "warning" | "danger" | "info";
}

const colorMap = {
  primary: "from-primary/20 to-primary/5 text-primary border-primary/20",
  success: "from-success/20 to-success/5 text-success border-success/20",
  warning: "from-warning/20 to-warning/5 text-warning border-warning/20",
  danger: "from-danger/20 to-danger/5 text-danger border-danger/20",
  info: "from-info/20 to-info/5 text-info border-info/20",
};

export function StatCard({
  label,
  value,
  icon,
  trend,
  className,
  color = "primary",
}: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "surface-card p-5 flex flex-col justify-between group hover:-translate-y-0.5 transition-all duration-200",
        className
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
          {label}
        </span>
        <div className={cn("w-9 h-9 rounded-xl border bg-gradient-to-br flex items-center justify-center", colorMap[color])}>
          {icon}
        </div>
      </div>
      <div className="mt-3">
        <p className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
          {value}
        </p>
        {trend && (
          <div className="flex items-center gap-1 mt-1">
            <span
              className={cn(
                "text-xs font-medium",
                trend.positive ? "text-success" : "text-danger"
              )}
            >
              {trend.positive ? "+" : ""}
              {trend.value}%
            </span>
            <span className="text-xs text-text-muted">vs mois dernier</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}
