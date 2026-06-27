"use client";

import { Calculator, Award, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";


interface GradeStatsProps {
  activeStudentAverage: number;
  activeStudentGrades: any[];
  getPerformanceIndicator: (avg: number) => { label: string; color: string };
  rankingDetails: { rank: string | number; totalCount: number };
}

export function GradeStats({ activeStudentAverage, activeStudentGrades, getPerformanceIndicator, rankingDetails }: GradeStatsProps) {
  return (
    <div className="lg:col-span-1 space-y-6 select-none">
      <div className="bg-surface border border-border rounded-[24px] p-6 shadow-sm flex flex-col justify-between relative overflow-hidden">
        <div className="flex items-start justify-between">
          <div>
            <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Moyenne Générale</span>
            <p className="text-4xl font-black text-foreground mt-2">{activeStudentAverage || "N/A"}</p>
          </div>
          <div className="p-3 bg-blue-500/10 text-blue-500 border border-blue-400/20 rounded-2xl">
            <Calculator size={22} />
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-border flex items-center justify-between text-xs font-semibold text-text-secondary">
          <span>Total Modules Evalués:</span>
          <span className="text-foreground font-extrabold">{activeStudentGrades.length}</span>
        </div>
      </div>

      <div className="bg-surface border border-border rounded-[24px] p-6 shadow-sm flex flex-col justify-between">
        <div className="flex items-start justify-between">
          <div>
            <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Mention / Indicateur</span>
            <div className="mt-3">
              {activeStudentGrades.length > 0 ? (
                <Badge className={cn("text-xs px-3 py-1 font-black rounded-lg border", getPerformanceIndicator(activeStudentAverage).color)}>
                  {getPerformanceIndicator(activeStudentAverage).label}
                </Badge>
              ) : (
                <span className="text-sm text-text-muted">Aucune note</span>
              )}
            </div>
          </div>
          <div className="p-3 bg-emerald-500/10 text-emerald-500 border border-emerald-400/20 rounded-2xl">
            <Award size={22} />
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-border text-[10px] font-semibold text-text-muted">
          Basé sur les moyennes pondérées cumulées.
        </div>
      </div>

      <div className="bg-surface border border-border rounded-[24px] p-6 shadow-sm flex flex-col justify-between">
        <div className="flex items-start justify-between">
          <div>
            <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Rang de la Promotion</span>
            <p className="text-3xl font-black text-foreground mt-2">
              {rankingDetails.rank} <span className="text-xs text-text-muted font-bold">sur {rankingDetails.totalCount}</span>
            </p>
          </div>
          <div className="p-3 bg-purple-500/10 text-purple-500 border border-purple-400/20 rounded-2xl">
            <TrendingUp size={22} />
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-border text-[10px] font-semibold text-text-muted flex items-center justify-between">
          <span>Taux de Réussite de la promotion:</span>
          <span className="text-foreground font-bold">100%</span>
        </div>
      </div>
    </div>
  );
}
