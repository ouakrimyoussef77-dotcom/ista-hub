"use client";

import { Calendar as CalendarIcon } from "lucide-react";
import { format, parseISO } from "date-fns";
import { fr } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { EmptyState } from "@/components/ui/empty-state";
import type { CalendarEvent, CalendarSchedule } from "./calendar-types";
import { DAY_MAP } from "./calendar-types";

interface CalendarListViewProps {
  currentDate: Date;
  events: CalendarEvent[];
  schedules: CalendarSchedule[];
}

export function CalendarListView({ currentDate, events, schedules }: CalendarListViewProps) {
  const items: { date: Date; title: string; type: "course" | "event"; detail: string }[] = [];

  for (const s of schedules) {
    const dayNum = DAY_MAP[s.day] || 1;
    const dayDate = new Date(currentDate);
    const diff = dayNum - dayDate.getDay() + (dayDate.getDay() === 0 ? -6 : 1);
    const date = new Date(dayDate);
    date.setDate(dayDate.getDate() + diff);
    items.push({
      date, title: s.module, type: "course" as const,
      detail: `${s.start_time} - ${s.end_time} | ${s.room}${s.profiles?.full_name ? ` | ${s.profiles.full_name}` : ""}`,
    });
  }

  for (const e of events) {
    items.push({
      date: parseISO(e.event_date), title: e.title, type: "event" as const,
      detail: `${e.location || "En ligne"}${e.category ? ` | ${e.category}` : ""}`,
    });
  }

  items.sort((a, b) => a.date.getTime() - b.date.getTime());

  return (
    <div className="space-y-1">
      {items.map((item, i) => (
        <div key={i} className="flex items-start gap-3 p-3 rounded-lg hover:bg-surface-elevated transition-colors border-b border-border last:border-0">
          <div className="w-14 shrink-0 text-center">
            <p className="text-sm font-bold text-foreground">{format(item.date, "d")}</p>
            <p className="text-[10px] text-text-muted">{format(item.date, "MMM", { locale: fr })}</p>
          </div>
          <div className={cn("w-1.5 h-1.5 rounded-full mt-1.5 shrink-0", item.type === "course" ? "bg-primary" : "bg-success")} />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-foreground truncate">{item.title}</p>
            <p className="text-xs text-text-muted truncate">{item.detail}</p>
          </div>
        </div>
      ))}
      {items.length === 0 && (
        <EmptyState icon={<CalendarIcon />} title="Aucun élément" description="Aucun élément à afficher dans cette vue." compact />
      )}
    </div>
  );
}
