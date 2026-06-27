"use client";

import { useState, useMemo } from "react";
import { format, addMonths, subMonths, addWeeks, subWeeks, addDays, subDays, startOfWeek } from "date-fns";
import { fr } from "date-fns/locale";
import { PageHeader } from "@/components/ui/page-header";
import type { ViewMode, CalendarEvent, CalendarSchedule } from "./calendar-types";
import { CalendarToolbar } from "./calendar-toolbar";
import { CalendarMonthView } from "./calendar-month-view";
import { CalendarWeekView } from "./calendar-week-view";
import { CalendarDayView } from "./calendar-day-view";
import { CalendarListView } from "./calendar-list-view";

interface CalendarClientProps {
  initialEvents: CalendarEvent[];
  initialSchedules: CalendarSchedule[];
  initialDate?: string;
}

export default function CalendarClient({ initialEvents, initialSchedules, initialDate }: CalendarClientProps) {
  const [currentDate, setCurrentDate] = useState(() => initialDate ? new Date(initialDate) : new Date());
  const [viewMode, setViewMode] = useState<ViewMode>("month");

  const events = useMemo(() => initialEvents, [initialEvents]);
  const schedules = useMemo(() => initialSchedules, [initialSchedules]);

  function navigate(direction: "prev" | "next") {
    const delta = direction === "next" ? 1 : -1;
    if (viewMode === "month") setCurrentDate((d) => (delta > 0 ? addMonths(d, 1) : subMonths(d, 1)));
    else if (viewMode === "week") setCurrentDate((d) => (delta > 0 ? addWeeks(d, 1) : subWeeks(d, 1)));
    else setCurrentDate((d) => (delta > 0 ? addDays(d, 1) : subDays(d, 1)));
  }

  const headerLabel =
    viewMode === "month"
      ? format(currentDate, "MMMM yyyy", { locale: fr })
      : viewMode === "week"
        ? `Semaine du ${format(startOfWeek(currentDate, { weekStartsOn: 1 }), "d MMM", { locale: fr })}`
        : format(currentDate, "EEEE d MMMM yyyy", { locale: fr });

  return (
    <div className="space-y-6">
      <PageHeader title="Calendrier" description="Vue unifiée des cours et événements" />

      <div className="surface-card p-4 sm:p-6">
        <CalendarToolbar
          headerLabel={headerLabel}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          onNavigate={navigate}
          onToday={() => setCurrentDate(new Date())}
        />

        <div>
          {viewMode === "month" && (
            <CalendarMonthView currentDate={currentDate} events={events} schedules={schedules} onDayClick={(day) => { setCurrentDate(day); setViewMode("day"); }} />
          )}
          {viewMode === "week" && (
            <CalendarWeekView currentDate={currentDate} events={events} schedules={schedules} onDayClick={(day) => { setCurrentDate(day); setViewMode("day"); }} />
          )}
          {viewMode === "day" && (
            <CalendarDayView currentDate={currentDate} events={events} schedules={schedules} />
          )}
          {viewMode === "list" && (
            <CalendarListView currentDate={currentDate} events={events} schedules={schedules} />
          )}
        </div>
      </div>
    </div>
  );
}
