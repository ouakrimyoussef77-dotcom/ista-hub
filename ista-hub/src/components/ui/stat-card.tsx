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
  primary: "bg-primary/10 text-primary border-primary/20",
  success: "bg-success/10 text-success border-success/20",
  warning: "bg-warning/10 text-warning border-warning/20",
  danger: "bg-danger/10 text-danger border-danger/20",
  info: "bg-info/10 text-info border-info/20",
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
        "surface-card p-5 flex flex-col justify-between",
        className
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
          {label}
        </span>
        <div className={cn("w-9 h-9 rounded-xl border flex items-center justify-center", colorMap[color])}>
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
