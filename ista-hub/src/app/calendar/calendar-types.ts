import { isSameDay, parseISO, format } from "date-fns";
import { fr } from "date-fns/locale";

export type ViewMode = "month" | "week" | "day" | "list";

export const DAY_MAP: Record<string, number> = {
  Lundi: 1, Mardi: 2, Mercredi: 3, Jeudi: 4, Vendredi: 5, Samedi: 6,
};

export interface CalendarEvent {
  id: number;
  title: string;
  description?: string | null;
  location?: string | null;
  event_date: string;
  category?: string | null;
}

export interface CalendarSchedule {
  id: string;
  module: string;
  room: string;
  day: string;
  start_time: string;
  end_time: string;
  profiles?: { full_name?: string | null } | null;
}

export function getEventsForDay(day: Date, events: CalendarEvent[]) {
  return events.filter((e) => isSameDay(parseISO(e.event_date), day));
}

export function getSchedulesForDay(day: Date, schedules: CalendarSchedule[]) {
  const dayName = format(day, "EEEE", { locale: fr });
  const dayNameCapitalized = dayName.charAt(0).toUpperCase() + dayName.slice(1);
  const dayNum = DAY_MAP[dayNameCapitalized];
  if (!dayNum) return [];
  return schedules.filter((s) => DAY_MAP[s.day] === dayNum);
}
