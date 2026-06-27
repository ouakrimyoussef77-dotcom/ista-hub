"use client";

import { FileText, Edit2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";

interface GradeTableProps {
  grades: any[];
  getPerformanceIndicator: (avg: number) => { label: string; color: string };
  onEdit: (grade: any) => void;
  onDelete: (id: string) => void;
  showActions?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
}

export function GradeTable({
  grades, getPerformanceIndicator, onEdit, onDelete,
  showActions = true, emptyTitle = "Aucune note publiée", emptyDescription = "Vos relevés de notes ne sont pas encore disponibles.",
}: GradeTableProps) {
  if (grades.length === 0) {
    return <EmptyState compact icon={<FileText size={18} />} title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className="overflow-x-auto w-full border border-border rounded-xl">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-border text-[10px] text-text-muted uppercase tracking-widest font-extrabold bg-surface">
            <th className="py-3 px-4">Module</th>
            <th className="py-3 px-4 text-center">CC1</th>
            <th className="py-3 px-4 text-center">CC2</th>
            <th className="py-3 px-4 text-center">Exam</th>
            <th className="py-3 px-4 text-center">Moyenne</th>
            {showActions && <th className="py-3 px-4 text-center">Mention</th>}
            {showActions && <th className="py-3 px-4 text-right no-print">Actions</th>}
            {!showActions && <th className="py-3 px-4 text-right">Appréciation</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-border text-xs font-semibold text-text-secondary">
          {grades.map((g: any) => (
            <tr key={g.id} className="hover:bg-surface/10">
              <td className="py-3.5 px-4 font-extrabold text-foreground">{g.module}</td>
              <td className="py-3.5 px-4 text-center">{g.cc1}/20</td>
              <td className="py-3.5 px-4 text-center">{g.cc2}/20</td>
              <td className="py-3.5 px-4 text-center">{g.exam}/20</td>
              <td className="py-3.5 px-4 text-center">
                <span className={cn("px-2 py-0.5 rounded font-black", g.average >= 10 ? "text-emerald-700 bg-emerald-50" : "text-rose-700 bg-rose-50")}>
                  {g.average}/20
                </span>
              </td>
              {showActions && (
                <td className="py-3.5 px-4 text-center">
                  <span className={cn("text-[9px] px-1.5 py-0.2 rounded-md font-bold border", getPerformanceIndicator(g.average).color)}>
                    {getPerformanceIndicator(g.average).label}
                  </span>
                </td>
              )}
              {!showActions && <td className="py-4 px-4 text-right text-text-muted max-w-xs truncate">{g.remark || "-"}</td>}
              {showActions && (
                <td className="py-3.5 px-4 text-right no-print">
                  <div className="flex justify-end gap-1.5">
                    <button onClick={() => onEdit(g)} className="text-text-muted hover:text-sky-600 transition-colors p-0.5 cursor-pointer">
                      <Edit2 size={12} />
                    </button>
                    <button onClick={() => onDelete(g.id)} className="text-text-muted hover:text-red-600 transition-colors p-0.5 cursor-pointer">
                      <Trash2 size={12} />
                    </button>
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
