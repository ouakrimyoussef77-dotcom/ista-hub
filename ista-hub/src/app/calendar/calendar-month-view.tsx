"use client";

import { startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, format, isSameMonth, isToday } from "date-fns";
import { cn } from "@/lib/utils";
import type { CalendarEvent, CalendarSchedule } from "./calendar-types";
import { getEventsForDay, getSchedulesForDay } from "./calendar-types";

interface CalendarMonthViewProps {
  currentDate: Date;
  events: CalendarEvent[];
  schedules: CalendarSchedule[];
  onDayClick: (day: Date) => void;
}

export function CalendarMonthView({ currentDate, events, schedules, onDayClick }: CalendarMonthViewProps) {
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const calStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: calStart, end: calEnd });

  return (
    <div className="grid grid-cols-7 gap-px bg-border rounded-xl overflow-hidden">
      {["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"].map((d) => (
        <div key={d} className="bg-surface-elevated px-2 py-2 text-[11px] font-semibold text-text-muted text-center uppercase tracking-wider">{d}</div>
      ))}
      {days.map((day) => {
        const dayEvents = getEventsForDay(day, events);
        const daySchedules = getSchedulesForDay(day, schedules);
        const items = [...daySchedules.slice(0, 2), ...dayEvents.slice(0, 1)];
        return (
          <button
            key={day.toISOString()}
            onClick={() => onDayClick(day)}
            className={cn("min-h-[80px] p-1.5 text-left bg-surface hover:bg-surface-elevated transition-colors group cursor-pointer", !isSameMonth(day, currentDate) && "opacity-40")}
          >
            <span className={cn("inline-flex items-center justify-center w-6 h-6 text-xs rounded-full mb-1", isToday(day) && "bg-primary text-white font-bold")}>
              {format(day, "d")}
            </span>
            <div className="space-y-0.5">
              {items.map((item, i) => (
                <div key={i} className={cn("text-[9px] px-1 py-0.5 rounded truncate font-medium", "start_time" in item ? "bg-primary/10 text-primary" : "bg-success/10 text-success")}>
                  {"module" in item ? (item as CalendarSchedule).module : (item as CalendarEvent).title}
                </div>
              ))}
              {daySchedules.length + dayEvents.length > 3 && (
                <span className="text-[9px] text-text-muted pl-1">+{daySchedules.length + dayEvents.length - 3} more</span>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}
