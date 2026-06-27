"use client";

import { startOfWeek, endOfWeek, eachDayOfInterval, format, isToday } from "date-fns";
import { cn } from "@/lib/utils";
import type { CalendarEvent, CalendarSchedule } from "./calendar-types";
import { getEventsForDay, getSchedulesForDay } from "./calendar-types";

interface CalendarWeekViewProps {
  currentDate: Date;
  events: CalendarEvent[];
  schedules: CalendarSchedule[];
  onDayClick: (day: Date) => void;
}

export function CalendarWeekView({ currentDate, events, schedules, onDayClick }: CalendarWeekViewProps) {
  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: weekStart, end: weekEnd });

  return (
    <div className="grid grid-cols-7 gap-px bg-border rounded-xl overflow-hidden">
      {["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"].map((d) => (
        <div key={d} className="bg-surface-elevated px-2 py-2 text-[11px] font-semibold text-text-muted text-center uppercase tracking-wider">{d}</div>
      ))}
      {days.map((day) => {
        const dayEvents = getEventsForDay(day, events);
        const daySchedules = getSchedulesForDay(day, schedules);
        const items = [...daySchedules.slice(0, 3), ...dayEvents.slice(0, 2)];
        return (
          <button
            key={day.toISOString()}
            onClick={() => onDayClick(day)}
            className={cn("min-h-[120px] p-2 text-left bg-surface hover:bg-surface-elevated transition-colors group cursor-pointer border-r border-border last:border-r-0")}
          >
            <span className={cn("inline-flex items-center justify-center w-7 h-7 text-xs rounded-full mb-1.5 font-medium", isToday(day) && "bg-primary text-white font-bold")}>
              {format(day, "d")}
            </span>
            <div className="space-y-1">
              {items.map((item, i) => (
                <div key={i} className={cn("text-[9px] px-1.5 py-1 rounded truncate font-medium leading-tight", "start_time" in item ? "bg-primary/10 text-primary border-l-2 border-primary" : "bg-success/10 text-success border-l-2 border-success")}>
                  {"module" in item ? (item as CalendarSchedule).module : (item as CalendarEvent).title}
                </div>
              ))}
              {daySchedules.length + dayEvents.length > 5 && (
                <span className="text-[9px] text-text-muted pl-1">+{daySchedules.length + dayEvents.length - 5} more</span>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}
