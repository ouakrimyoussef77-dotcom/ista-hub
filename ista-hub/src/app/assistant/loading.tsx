import { Sparkles } from "lucide-react";

export default function AssistantLoading() {
  return (
    <div className="flex h-[calc(100vh-3.5rem-2rem)] rounded-2xl overflow-hidden border border-border bg-surface shadow-sm">
      <div className="w-[280px] border-r border-border p-4 space-y-3 animate-pulse">
        <div className="h-9 bg-surface-elevated rounded-xl" />
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-10 bg-surface-elevated rounded-lg" />
        ))}
      </div>
      <div className="flex-1 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="w-14 h-14 rounded-2xl bg-surface-elevated flex items-center justify-center">
            <Sparkles size={24} className="text-text-muted" />
          </div>
          <div className="h-5 w-40 bg-surface-elevated rounded animate-pulse" />
          <div className="h-4 w-64 bg-surface-elevated/60 rounded animate-pulse" />
        </div>
      </div>
    </div>
  );
}
