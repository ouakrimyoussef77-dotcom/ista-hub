"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ViewMode } from "./calendar-types";

interface CalendarToolbarProps {
  headerLabel: string;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  onNavigate: (direction: "prev" | "next") => void;
  onToday: () => void;
}

export function CalendarToolbar({ headerLabel, viewMode, onViewModeChange, onNavigate, onToday }: CalendarToolbarProps) {
  const modes: { key: ViewMode; label: string }[] = [
    { key: "month", label: "Mois" },
    { key: "week", label: "Semaine" },
    { key: "day", label: "Jour" },
    { key: "list", label: "Liste" },
  ];

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => onNavigate("prev")} className="cursor-pointer">
            <ChevronLeft size={16} />
          </Button>
          <Button variant="outline" size="sm" onClick={() => onNavigate("next")} className="cursor-pointer">
            <ChevronRight size={16} />
          </Button>
          <Button variant="ghost" size="sm" onClick={onToday} className="text-xs cursor-pointer font-medium">
            Aujourd&apos;hui
          </Button>
        </div>

        <h2 className="text-base font-bold text-foreground capitalize hidden sm:block">{headerLabel}</h2>

        <div className="flex items-center gap-1 bg-surface-elevated rounded-lg p-0.5 border border-border">
          {modes.map((mode) => (
            <button
              key={mode.key}
              onClick={() => onViewModeChange(mode.key)}
              className={cn("px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer", viewMode === mode.key ? "bg-surface text-foreground shadow-sm" : "text-text-muted hover:text-foreground")}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      <h2 className="text-base font-bold text-foreground capitalize mb-4 sm:hidden text-center">{headerLabel}</h2>
    </>
  );
}
