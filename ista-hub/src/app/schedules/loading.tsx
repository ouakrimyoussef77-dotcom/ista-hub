import { Loader2 } from "lucide-react";

export default function SchedulesLoading() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="flex flex-col items-center gap-3 text-text-muted">
        <Loader2 className="w-8 h-8 animate-spin" />
        <p className="text-sm font-medium">Chargement des emplois du temps...</p>
      </div>
    </div>
  );
}
