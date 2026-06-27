export default function MessagesLoading() {
  return (
    <div className="flex h-[calc(100vh-3.5rem-2rem)] rounded-2xl overflow-hidden border border-border bg-surface shadow-sm animate-pulse">
      <div className="w-[340px] border-r border-border p-4 space-y-4">
        <div className="h-5 w-20 bg-surface-elevated rounded" />
        <div className="h-8 bg-surface-elevated rounded-lg" />
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-surface-elevated" />
            <div className="flex-1 space-y-1.5">
              <div className="h-3 w-24 bg-surface-elevated rounded" />
              <div className="h-2.5 w-32 bg-surface-elevated/60 rounded" />
            </div>
          </div>
        ))}
      </div>
      <div className="flex-1 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
          <span className="text-sm text-text-muted">Chargement de la messagerie...</span>
        </div>
      </div>
    </div>
  );
}
