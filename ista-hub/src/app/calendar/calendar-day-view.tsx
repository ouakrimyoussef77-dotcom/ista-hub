"use client";

import { Calendar as CalendarIcon, Clock, MapPin, User, BookOpen } from "lucide-react";
import { format, parseISO } from "date-fns";
import { EmptyState } from "@/components/ui/empty-state";
import type { CalendarEvent, CalendarSchedule } from "./calendar-types";
import { getEventsForDay, getSchedulesForDay } from "./calendar-types";

interface CalendarDayViewProps {
  currentDate: Date;
  events: CalendarEvent[];
  schedules: CalendarSchedule[];
}

export function CalendarDayView({ currentDate, events, schedules }: CalendarDayViewProps) {
  const dayEventsList = getEventsForDay(currentDate, events);
  const daySchedulesList = getSchedulesForDay(currentDate, schedules);

  return (
    <div className="space-y-4">
      {daySchedulesList.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-2 flex items-center gap-2">
            <BookOpen size={14} /> Cours
          </h4>
          <div className="space-y-2">
            {daySchedulesList.map((s) => (
              <div key={s.id} className="flex items-center gap-3 p-3 rounded-xl bg-primary/5 border border-primary/10">
                <div className="w-2 h-full min-h-[40px] rounded-full bg-primary" />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-foreground">{s.module}</p>
                  <div className="flex items-center gap-3 mt-1 text-xs text-text-muted">
                    <span className="flex items-center gap-1"><Clock size={12} />{s.start_time} - {s.end_time}</span>
                    <span className="flex items-center gap-1"><MapPin size={12} />{s.room}</span>
                    {s.profiles?.full_name && <span className="flex items-center gap-1"><User size={12} />{s.profiles.full_name}</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {dayEventsList.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-2 flex items-center gap-2">
            <CalendarIcon size={14} /> Événements
          </h4>
          <div className="space-y-2">
            {dayEventsList.map((e) => (
              <div key={e.id} className="flex items-center gap-3 p-3 rounded-xl bg-success/5 border border-success/10">
                <div className="w-2 h-full min-h-[40px] rounded-full bg-success" />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-foreground">{e.title}</p>
                  <div className="flex items-center gap-3 mt-1 text-xs text-text-muted">
                    <span className="flex items-center gap-1"><Clock size={12} />{format(parseISO(e.event_date), "HH:mm")}</span>
                    {e.location && <span className="flex items-center gap-1"><MapPin size={12} />{e.location}</span>}
                    {e.category && <span>{e.category}</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {daySchedulesList.length === 0 && dayEventsList.length === 0 && (
        <EmptyState icon={<CalendarIcon />} title="Aucun élément" description="Aucun cours ou événement pour cette journée." compact />
      )}
    </div>
  );
}
