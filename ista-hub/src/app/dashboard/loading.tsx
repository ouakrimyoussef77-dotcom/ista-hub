import DashboardShell from "@/components/layout/DashboardShell";
import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardLoading() {
  return (
    <DashboardShell>
      <div className="space-y-8 pb-8">
        <Skeleton className="w-full h-32 rounded-[var(--radius-card)]" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="w-full h-[104px] rounded-[var(--radius-card)]" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="w-full h-[380px] rounded-[var(--radius-card)]" />
          <Skeleton className="w-full h-[380px] rounded-[var(--radius-card)]" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="w-full h-[280px] rounded-[var(--radius-card)]" />
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
