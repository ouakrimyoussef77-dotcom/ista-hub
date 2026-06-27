"use client";

import { Calendar, Users, Clock, TrendingUp, ChevronDown, ChevronUp, Plus } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { cn } from "@/lib/utils";
import type { Event } from "@/services/eventsService";
import { useEvents } from "./use-events";
import { EventFilters } from "./event-filters";
import { EventList } from "./event-list";
import { EventForm } from "./event-form";

interface EventsClientProps {
  initialEvents: Event[];
  initialRegistrations: number[];
}

export default function EventsClient({ initialEvents, initialRegistrations }: EventsClientProps) {
  const { profile } = useAuth();
  const {
    events, loading, search, setSearch, categoryFilter, setCategoryFilter,
    viewMode, setViewMode, createOpen, setCreateOpen, editOpen, setEditOpen,
    form, setForm, expandedEventId, setExpandedEventId,
    allRegistrations, stats, isAdmin, user,
    handleSearchSubmit, handleCreateSubmit, handleEditClick, handleEditSubmit,
    handleDeleteClick, registerForEvent,
  } = useEvents(initialEvents, initialRegistrations);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Événements Campus"
        description="Planifiez, gérez et inscrivez-vous aux séminaires, hackathons et tournois."
        actions={
          isAdmin && (
            <Button onClick={() => setCreateOpen(true)} size="sm" className="font-bold select-none cursor-pointer">
              <Plus size={16} className="mr-1.5" /> Créer un Événement
            </Button>
          )
        }
      />

      {/* Stats Dashboard */}
      <div
        className="grid grid-cols-2 lg:grid-cols-4 gap-4 select-none"
      >
        <div className="bg-surface/80 p-5 rounded-2xl border border-border shadow-sm flex flex-col justify-between backdrop-blur-md">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold uppercase tracking-wider text-text-muted">Total Événements</span>
            <Calendar className="h-5 w-5 text-sky-500" />
          </div>
          <p className="text-2xl font-black text-foreground mt-2">{stats.totalEvents}</p>
        </div>
        <div className="bg-surface/80 p-5 rounded-2xl border border-border shadow-sm flex flex-col justify-between backdrop-blur-md">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold uppercase tracking-wider text-text-muted">Inscriptions</span>
            <Users className="h-5 w-5 text-emerald-500" />
          </div>
          <p className="text-2xl font-black text-foreground mt-2">{stats.totalRegs}</p>
        </div>
        <div className="bg-surface/80 p-5 rounded-2xl border border-border shadow-sm flex flex-col justify-between backdrop-blur-md">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-600">Sur liste d&apos;attente</span>
            <Clock className="h-5 w-5 text-amber-500" />
          </div>
          <p className="text-2xl font-black text-amber-700 mt-2">{stats.waitlistCount}</p>
        </div>
        <div className="bg-surface/80 p-5 rounded-2xl border border-border shadow-sm flex flex-col justify-between backdrop-blur-md">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold uppercase tracking-wider text-text-muted">Populaire</span>
            <TrendingUp className="h-5 w-5 text-violet-500" />
          </div>
          <p className="text-sm font-bold text-foreground mt-2 truncate" title={stats.popularEventTitle}>{stats.popularEventTitle}</p>
        </div>
      </div>

      <EventFilters search={search} setSearch={setSearch} categoryFilter={categoryFilter} setCategoryFilter={setCategoryFilter} viewMode={viewMode} setViewMode={setViewMode} onSearch={handleSearchSubmit} />

      <EventList
        loading={loading}
        events={events}
        viewMode={viewMode}
        allRegistrations={allRegistrations}
        user={user}
        isAdmin={isAdmin}
        expandedEventId={expandedEventId}
        setExpandedEventId={setExpandedEventId}
        registerForEvent={registerForEvent}
        handleEditClick={handleEditClick}
        handleDeleteClick={handleDeleteClick}
      />

      {/* Participation Dashboard */}
      {(profile?.role === "admin" || profile?.role === "trainer") && (
        <div className="bg-surface/80 border border-border shadow-sm rounded-2xl p-6 backdrop-blur-md mt-6 select-none">
          <div className="flex items-center gap-2 mb-4">
            <Users className="h-5 w-5 text-sky-500" />
            <h2 className="text-lg font-extrabold text-foreground">Tableau de Participation & Liste d&apos;attente</h2>
          </div>
          <p className="text-xs text-text-secondary mb-4 font-medium">
            Suivi en temps réel des inscriptions par événement, avec attribution automatique en file d&apos;attente selon l&apos;ordre chronologique de demande.
          </p>
          <div className="space-y-3">
            {events.map((e) => {
              const eventRegs = allRegistrations
                .filter((r: any) => r.event_id === e.id)
                .sort((a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
              const enrolledRegs = eventRegs.slice(0, 5);
              const waitlistedRegs = eventRegs.slice(5);
              const isExpanded = expandedEventId === e.id;

              return (
                <div key={e.id} className="border border-border rounded-xl overflow-hidden bg-surface">
                  <div onClick={() => setExpandedEventId(isExpanded ? null : e.id)} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 cursor-pointer hover:bg-surface/20 transition-colors gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-foreground">{e.title}</h3>
                      <p className="text-[10px] text-text-muted font-medium mt-0.5">{new Date(e.event_date).toLocaleDateString("fr-FR")} | {e.location || "En ligne"}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-[10px] font-bold text-green-700 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full">Confirmés: {enrolledRegs.length}/5</span>
                      {waitlistedRegs.length > 0 && (
                        <span className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">En attente: {waitlistedRegs.length}</span>
                      )}
                      {isExpanded ? <ChevronUp className="h-4 w-4 text-text-muted" /> : <ChevronDown className="h-4 w-4 text-text-muted" />}
                    </div>
                  </div>
                  {isExpanded && (
                    <div className="p-4 bg-surface border-t border-border">
                      {eventRegs.length === 0 ? (
                        <p className="text-xs text-text-muted py-1 text-center font-medium">Aucune inscription pour cet événement.</p>
                      ) : (
                        <div className="overflow-x-auto w-full">
                          <table className="w-full text-left text-xs border-collapse">
                            <thead>
                              <tr className="text-[9px] text-text-muted font-bold uppercase tracking-wider border-b border-border pb-2">
                                <th className="pb-2">Stagiaire</th>
                                <th className="pb-2">Email</th>
                                <th className="pb-2">Date d&apos;inscription</th>
                                <th className="pb-2 text-right">Statut</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                              {eventRegs.map((r: any, idx: number) => {
                                const isUserWaitlisted = idx >= 5;
                                const p = r.profiles || { full_name: "Stagiaire", email: "—" };
                                return (
                                  <tr key={r.id} className="hover:bg-surface/30">
                                    <td className="py-2 font-semibold text-foreground">{p.full_name || "Stagiaire"}</td>
                                    <td className="py-2 text-text-secondary">{p.email}</td>
                                    <td className="py-2 text-text-muted">{new Date(r.created_at).toLocaleString("fr-FR")}</td>
                                    <td className="py-2 text-right">
                                      <span className={cn("inline-block py-0.5 px-2 rounded-full text-[9px] font-bold", isUserWaitlisted ? "bg-amber-50 text-amber-700 border border-amber-200" : "bg-green-50 text-green-700 border border-green-200")}>
                                        {isUserWaitlisted ? `File d'attente (Pos. ${idx - 5 + 1})` : "Confirmé"}
                                      </span>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <EventForm open={createOpen} onOpenChange={setCreateOpen} title="Créer un Événement" description="Remplissez les informations ci-dessous pour publier un événement." form={form} setForm={setForm} onSubmit={handleCreateSubmit} />
      <EventForm open={editOpen} onOpenChange={setEditOpen} title="Modifier l'Événement" description="Modifiez les informations de l'événement sélectionné." form={form} setForm={setForm} onSubmit={handleEditSubmit} isEdit />
    </div>
  );
}
