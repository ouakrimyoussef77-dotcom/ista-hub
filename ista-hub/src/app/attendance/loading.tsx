import React from "react";
import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] text-slate-400 select-none animate-pulse">
      <Loader2 className="w-8 h-8 animate-spin text-[#2563EB] mb-3" />
      <h3 className="text-sm font-bold text-slate-800">Chargement de la feuille de présence...</h3>
      <p className="text-xs text-slate-400 mt-1">Veuillez patienter pendant la connexion aux services Supabase.</p>
    </div>
  );
}
