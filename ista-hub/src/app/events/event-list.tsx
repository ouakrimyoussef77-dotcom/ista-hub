"use client";

import {
  Calendar, MapPin, Clock, Tag, ChevronDown, ChevronUp, TrendingUp, Users,
  Trash2, Loader2, CheckCircle, Calendar as CalendarIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";
import type { Event } from "@/services/eventsService";

interface EventListProps {
  loading: boolean;
  events: Event[];
  viewMode: "grid" | "calendar";
  allRegistrations: any[];
  user: any;
  isAdmin: boolean;
  expandedEventId: number | null;
  setExpandedEventId: (id: number | null) => void;
  registerForEvent: (eventId: number) => void;
  handleEditClick: (event: Event) => void;
  handleDeleteClick: (id: number) => void;
}

export function EventList({
  loading, events, viewMode, allRegistrations, user, isAdmin,
  expandedEventId, setExpandedEventId, registerForEvent,
  handleEditClick, handleDeleteClick,
}: EventListProps) {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-text-muted">
        <Loader2 className="w-8 h-8 animate-spin text-sky-500 mb-2" />
        <p className="text-xs font-semibold">Chargement des événements...</p>
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <EmptyState
        icon={<Calendar size={20} />}
        title="Aucun événement trouvé"
        description="Essayez de modifier vos filtres de recherche ou créez un nouvel événement."
      />
    );
  }

  if (viewMode === "grid") {
    return <GridView events={events} allRegistrations={allRegistrations} user={user} isAdmin={isAdmin} registerForEvent={registerForEvent} handleEditClick={handleEditClick} handleDeleteClick={handleDeleteClick} />;
  }

  return <CalendarView events={events} handleEditClick={handleEditClick} />;
}

function GridView({ events, allRegistrations, user, isAdmin, registerForEvent, handleEditClick, handleDeleteClick }: any) {
  return (
    <div
      className="grid grid-cols-1 md:grid-cols-2 gap-6"
    >
      {events.map((e: Event) => {
        const eventRegs = allRegistrations
          .filter((r: any) => r.event_id === e.id)
          .sort((a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
        const userRegIndex = eventRegs.findIndex((r: any) => r.user_id === user?.id);
        const isRegistered = userRegIndex !== -1;
        const isWaitlisted = isRegistered && userRegIndex >= 5;
        const waitlistPosition = isWaitlisted ? (userRegIndex - 5 + 1) : 0;
        const isFull = eventRegs.length >= 5;

        return (
          <div
            key={e.id}
            className="bg-surface/80 border border-border rounded-[28px] p-6 shadow-sm flex flex-col justify-between backdrop-blur-md group hover:border-slate-350 transition-all duration-300 relative overflow-hidden"
          >
            <div>
              <div className="flex justify-between items-center gap-4">
                <span className="text-[10px] font-extrabold text-sky-500 uppercase tracking-widest flex items-center gap-1">
                  <Tag size={12} />{e.category || "Général"}
                </span>
                <div className="flex items-center gap-2">
                  {isRegistered && (
                    <span className={cn("text-[10px] font-bold px-2.5 py-0.5 rounded-full border select-none animate-fade-in", isWaitlisted ? "bg-amber-50 text-amber-700 border-amber-200" : "bg-green-50 text-green-700 border-green-200")}>
                      {isWaitlisted ? `File d'attente (Pos. ${waitlistPosition})` : "Confirmé"}
                    </span>
                  )}
                  {isAdmin && (
                    <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="outline" size="sm" className="h-8 w-8 p-0 cursor-pointer border-border" onClick={() => handleEditClick(e)}>
                        <span className="text-sky-500 text-xs">✏️</span>
                      </Button>
                      <Button variant="outline" size="sm" className="h-8 w-8 p-0 cursor-pointer border-border hover:border-red-200" onClick={() => handleDeleteClick(e.id)}>
                        <Trash2 className="w-3.5 h-3.5 text-red-500" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              <h3 className="text-lg font-bold text-foreground mt-3">{e.title}</h3>
              <p className="text-xs text-text-secondary mt-2 font-medium leading-relaxed line-clamp-3">{e.description || "Pas de description."}</p>

              <div className="mt-4 space-y-2 border-t border-border pt-3 text-xs font-semibold text-text-secondary">
                <p className="flex items-center gap-2"><Clock size={14} className="text-text-muted" />{new Date(e.event_date).toLocaleString("fr-FR")}</p>
                <p className="flex items-center gap-2"><MapPin size={14} className="text-text-muted" />{e.location || "En ligne"}</p>
              </div>
            </div>

            <div className="pt-4 mt-6 border-t border-border flex items-center justify-between">
              <span className="text-[10px] font-bold text-text-muted">{eventRegs.length} inscrit(s) / max 5</span>
              <Button size="sm" variant={isRegistered ? "outline" : "default"} className="h-8 font-bold text-xs select-none cursor-pointer" onClick={() => registerForEvent(e.id)} disabled={isRegistered}>
                {isRegistered ? <><CheckCircle size={14} className="mr-1.5 text-emerald-500" /> Inscrit</> : isFull ? "S'inscrire (Liste d'attente)" : "S'inscrire"}
              </Button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function CalendarView({ events, handleEditClick }: any) {
  return (
    <div className="bg-surface/95 border border-border rounded-[28px] p-6 shadow-sm backdrop-blur-md">
      <div className="flex justify-between items-center mb-4 select-none">
        <h3 className="font-extrabold text-sm text-foreground">Juin 2026</h3>
      </div>
      <div className="grid grid-cols-7 gap-3 text-center text-xs font-bold text-text-muted">
        <span>Dim</span><span>Lun</span><span>Mar</span><span>Mer</span><span>Jeu</span><span>Ven</span><span>Sam</span>
        {Array.from({ length: 30 }, (_, i) => {
          const dayNum = i + 1;
          const matchingEvents = events.filter((e: Event) => {
            const date = new Date(e.event_date);
            return date.getDate() === dayNum && date.getMonth() === 5 && date.getFullYear() === 2026;
          });
          return (
            <div key={i} className={cn("min-h-[70px] border border-border rounded-xl p-1.5 flex flex-col justify-between items-start text-left relative", matchingEvents.length > 0 && "bg-sky-500/5 border-sky-500/20")}>
              <span className="text-[10px] text-text-muted font-bold">{dayNum}</span>
              {matchingEvents.map((me: Event) => (
                <div key={me.id} onClick={() => handleEditClick(me)} className="w-full bg-sky-500 text-white rounded text-[8px] px-1 py-0.5 truncate font-extrabold cursor-pointer hover:bg-sky-650 mt-1 select-none">
                  {me.title}
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
