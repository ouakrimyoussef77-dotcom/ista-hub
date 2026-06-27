import { cn } from "@/lib/utils";
import { Inbox } from "lucide-react";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
  compact?: boolean;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
  compact,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center",
        compact ? "py-8" : "py-20",
        className
      )}
    >
      <div className={cn(
        "rounded-full bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center text-primary/50 mb-4",
        compact ? "w-10 h-10" : "w-14 h-14"
      )}>
        {icon || <Inbox size={compact ? 20 : 28} />}
      </div>
      <h3 className={cn("font-semibold text-foreground", compact ? "text-sm" : "text-base")}>{title}</h3>
      {description && (
        <p className={cn("text-text-secondary mt-1 max-w-sm", compact ? "text-xs" : "text-sm")}>
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
