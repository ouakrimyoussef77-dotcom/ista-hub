"use client";

import { useState, useEffect, useMemo } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { eventsService, Event } from "@/services/eventsService";
import { registrationsService } from "@/services/registrationsService";
import {
  Calendar,
  MapPin,
  Tag,
  Plus,
  Trash2,
  Grid,
  Loader2,
  CheckCircle,
  Clock,
  Search,
  ChevronDown,
  ChevronUp,
  TrendingUp,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { motion } from "framer-motion";
import { PageHeader } from "@/components/ui/page-header";

interface EventsClientProps {
  initialEvents: Event[];
  initialRegistrations: number[]; // Array of event IDs the user is registered for
}

export default function EventsClient({ initialEvents, initialRegistrations }: EventsClientProps) {
  const { profile, user } = useAuth();
  const supabase = createClient();
  const [events, setEvents] = useState<Event[]>(initialEvents);
  const [registrations, setRegistrations] = useState<number[]>(initialRegistrations);
  const [allRegistrations, setAllRegistrations] = useState<any[]>([]);
  const [expandedEventId, setExpandedEventId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "calendar">("grid");
  const [loading, setLoading] = useState(false);

  // Dialog State
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    location: "",
    imageUrl: "",
    eventDate: "",
    category: "",
  });

  const loadEvents = async () => {
    setLoading(true);
    try {
      const data = await eventsService.list(supabase, {
        search: search || undefined,
        category: categoryFilter || undefined,
      });
      setEvents(data);

      let allRegs: any[] = [];
      try {
        allRegs = await registrationsService.list(supabase);
      } catch (e) {
        console.error("Error loading registrations:", e);
        if (user) {
          const userRegs = await registrationsService.listByUser(supabase, user.id);
          allRegs = userRegs.map(ur => ({
            id: Math.random(),
            event_id: ur.event_id,
            user_id: user.id,
            created_at: new Date().toISOString(),
            status: "registered"
          }));
        }
      }
      setAllRegistrations(allRegs);

      if (user) {
        const userRegs = allRegs.filter(r => r.user_id === user.id);
        setRegistrations(userRegs.map(r => r.event_id));
      }
    } catch (err: unknown) {
      toast.error("Erreur de chargement: " + (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    Promise.resolve().then(() => {
      loadEvents();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categoryFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadEvents();
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.eventDate) return;

    try {
      await eventsService.create(supabase, {
        title: form.title,
        description: form.description || null,
        location: form.location || null,
        image_url: form.imageUrl || null,
        event_date: new Date(form.eventDate).toISOString(),
        category: form.category || null,
        created_by: user?.id || null,
      });
      toast.success("Événement créé avec succès !");
      setCreateOpen(false);
      setForm({ title: "", description: "", location: "", imageUrl: "", eventDate: "", category: "" });
      loadEvents();
    } catch (err: unknown) {
      toast.error("Erreur de création: " + (err as Error).message);
    }
  };

  const handleEditClick = (event: Event) => {
    setSelectedEvent(event);
    setForm({
      title: event.title,
      description: event.description || "",
      location: event.location || "",
      imageUrl: event.image_url || "",
      eventDate: event.event_date ? new Date(event.event_date).toISOString().slice(0, 16) : "",
      category: event.category || "",
    });
    setEditOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEvent || !form.title.trim() || !form.eventDate) return;

    try {
      await eventsService.update(supabase, selectedEvent.id, {
        title: form.title,
        description: form.description || null,
        location: form.location || null,
        image_url: form.imageUrl || null,
        event_date: new Date(form.eventDate).toISOString(),
        category: form.category || null,
      });
      toast.success("Événement mis à jour !");
      setEditOpen(false);
      setSelectedEvent(null);
      setForm({ title: "", description: "", location: "", imageUrl: "", eventDate: "", category: "" });
      loadEvents();
    } catch (err: unknown) {
      toast.error("Erreur de modification: " + (err as Error).message);
    }
  };

  const handleDeleteClick = async (id: number) => {
    if (!window.confirm("Voulez-vous vraiment supprimer cet événement ?")) return;
    try {
      await eventsService.delete(supabase, id);
      toast.success("Événement supprimé.");
      loadEvents();
    } catch (err: unknown) {
      toast.error("Erreur de suppression: " + (err as Error).message);
    }
  };

  const stats = useMemo(() => {
    const totalEvents = events.length;
    const totalRegs = allRegistrations.length;
    
    // Count waitlisted across all events (index >= 5 when grouped by event and sorted by created_at)
    let waitlistCount = 0;
    const registrationsByEvent: Record<number, any[]> = {};
    allRegistrations.forEach(r => {
      if (!registrationsByEvent[r.event_id]) {
        registrationsByEvent[r.event_id] = [];
      }
      registrationsByEvent[r.event_id].push(r);
    });

    let popularEventTitle = "Aucun";
    let maxRegs = 0;

    events.forEach(e => {
      const eventRegs = registrationsByEvent[e.id] || [];
      eventRegs.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
      if (eventRegs.length > 5) {
        waitlistCount += (eventRegs.length - 5);
      }
      if (eventRegs.length > maxRegs) {
        maxRegs = eventRegs.length;
        popularEventTitle = e.title;
      }
    });

    return {
      totalEvents,
      totalRegs,
      waitlistCount,
      popularEventTitle: popularEventTitle.length > 20 ? popularEventTitle.slice(0, 20) + "..." : popularEventTitle
    };
  }, [events, allRegistrations]);

  const registerForEvent = async (eventId: number) => {
    if (!user) {
      toast.error("Vous devez être connecté pour vous inscrire.");
      return;
    }

    const alreadyRegistered = allRegistrations.some(r => r.event_id === eventId && r.user_id === user.id);
    if (alreadyRegistered) {
      toast.info("Vous êtes déjà inscrit à cet événement.");
      return;
    }

    const eventRegs = allRegistrations
      .filter(r => r.event_id === eventId)
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
    
    const willBeWaitlisted = eventRegs.length >= 5;

    try {
      await registrationsService.create(supabase, {
        event_id: eventId,
        user_id: user.id,
        status: "registered",
      });
      
      toast.success(
        willBeWaitlisted 
          ? "Inscription réussie sur la liste d'attente !" 
          : "Inscription enregistrée avec succès !"
      );
      
      loadEvents();
    } catch (err: unknown) {
      toast.error("Erreur d'inscription: " + (err as Error).message);
    }
  };

  const isAdmin = profile?.role === "admin" || profile?.role === "trainer";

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

      {/* ─── Event Statistics Dashboard Cards ─── */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0 },
          visible: { transition: { staggerChildren: 0.05 } }
        }}
        className="grid grid-cols-2 lg:grid-cols-4 gap-4 select-none"
      >
        <motion.div
          variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
          className="bg-surface/80 p-5 rounded-2xl border border-border shadow-sm flex flex-col justify-between backdrop-blur-md"
        >
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold uppercase tracking-wider text-text-muted">Total Événements</span>
            <Calendar className="h-5 w-5 text-sky-500" />
          </div>
          <p className="text-2xl font-black text-foreground mt-2">{stats.totalEvents}</p>
        </motion.div>
        <motion.div
          variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
          className="bg-surface/80 p-5 rounded-2xl border border-border shadow-sm flex flex-col justify-between backdrop-blur-md"
        >
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold uppercase tracking-wider text-text-muted">Inscriptions</span>
            <Users className="h-5 w-5 text-emerald-500" />
          </div>
          <p className="text-2xl font-black text-foreground mt-2">{stats.totalRegs}</p>
        </motion.div>
        <motion.div
          variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
          className="bg-surface/80 p-5 rounded-2xl border border-border shadow-sm flex flex-col justify-between backdrop-blur-md"
        >
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-600">Sur liste d&apos;attente</span>
            <Clock className="h-5 w-5 text-amber-500" />
          </div>
          <p className="text-2xl font-black text-amber-700 mt-2">{stats.waitlistCount}</p>
        </motion.div>
        <motion.div
          variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
          className="bg-surface/80 p-5 rounded-2xl border border-border shadow-sm flex flex-col justify-between backdrop-blur-md"
        >
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold uppercase tracking-wider text-text-muted">Populaire</span>
            <TrendingUp className="h-5 w-5 text-violet-500" />
          </div>
          <p className="text-sm font-bold text-foreground mt-2 truncate" title={stats.popularEventTitle}>
            {stats.popularEventTitle}
          </p>
        </motion.div>
      </motion.div>

      {/* Filters bar */}
      <div className="bg-surface/85 border border-border p-4 rounded-2xl flex flex-col sm:flex-row gap-4 items-center justify-between shadow-sm backdrop-blur-md">
        <form onSubmit={handleSearchSubmit} className="flex gap-2 max-w-sm w-full">
          <div className="relative w-full">
            <Search className="absolute left-3 top-2.5 text-text-muted w-4 h-4" />
            <Input
              placeholder="Rechercher un événement..."
              className="pl-9 h-9 text-xs"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button type="submit" size="sm" className="h-9 font-bold text-xs">Rechercher</Button>
        </form>

        <div className="flex gap-3 items-center w-full sm:w-auto justify-end">
          <select
            className="h-9 rounded-lg border border-border bg-surface text-xs px-3 focus:outline-none focus:ring-2 focus:ring-sky-400 cursor-pointer w-full sm:w-40"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="">Toutes catégories</option>
            <option value="innovation">Innovation</option>
            <option value="tech">Technologie</option>
            <option value="staff">Réunion Staff</option>
            <option value="sports">Sports</option>
            <option value="cultural">Culturel</option>
          </select>

          <div className="flex border border-border rounded-lg p-0.5 shrink-0 bg-surface">
            <button
              onClick={() => setViewMode("grid")}
              className={cn("p-1.5 rounded-md cursor-pointer", viewMode === "grid" ? "bg-surface text-sky-500 shadow-sm" : "text-text-muted")}
            >
              <Grid size={16} />
            </button>
            <button
              onClick={() => setViewMode("calendar")}
              className={cn("p-1.5 rounded-md cursor-pointer", viewMode === "calendar" ? "bg-surface text-sky-500 shadow-sm" : "text-text-muted")}
            >
              <Calendar size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Grid or Calendar Layout View */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 text-text-muted">
          <Loader2 className="w-8 h-8 animate-spin text-sky-500 mb-2" />
          <p className="text-xs font-semibold">Chargement des événements...</p>
        </div>
      ) : events.length === 0 ? (
        <div className="text-center py-16 text-text-secondary text-sm font-semibold select-none">
          Aucun événement trouvé.
        </div>
      ) : viewMode === "grid" ? (
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{
            hidden: { opacity: 0 },
            visible: { transition: { staggerChildren: 0.05 } }
          }}
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          {events.map((e) => {
            const eventRegs = allRegistrations
              .filter(r => r.event_id === e.id)
              .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
            
            const userRegIndex = eventRegs.findIndex(r => r.user_id === user?.id);
            const isRegistered = userRegIndex !== -1;
            const isWaitlisted = isRegistered && userRegIndex >= 5;
            const waitlistPosition = isWaitlisted ? (userRegIndex - 5 + 1) : 0;
            
            const isFull = eventRegs.length >= 5;

            return (
              <motion.div
                key={e.id}
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { opacity: 1, y: 0 }
                }}
                className="bg-surface/80 border border-border rounded-[28px] p-6 shadow-sm flex flex-col justify-between backdrop-blur-md group hover:border-slate-350 transition-all duration-300 relative overflow-hidden"
              >
                <div>
                  <div className="flex justify-between items-center gap-4">
                    <span className="text-[10px] font-extrabold text-sky-500 uppercase tracking-widest flex items-center gap-1">
                      <Tag size={12} />
                      {e.category || "Général"}
                    </span>

                    <div className="flex items-center gap-2">
                      {isRegistered && (
                        <span
                          className={cn(
                            "text-[10px] font-bold px-2.5 py-0.5 rounded-full border select-none animate-fade-in",
                            isWaitlisted
                              ? "bg-amber-50 text-amber-700 border-amber-200"
                              : "bg-green-50 text-green-700 border-green-200"
                          )}
                        >
                          {isWaitlisted ? `File d'attente (Pos. ${waitlistPosition})` : "Confirmé"}
                        </span>
                      )}

                      {isAdmin && (
                        <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 w-8 p-0 cursor-pointer border-border"
                            onClick={() => handleEditClick(e)}
                          >
                            <span className="text-sky-500 text-xs">✏️</span>
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 w-8 p-0 cursor-pointer border-border hover:border-red-200"
                            onClick={() => handleDeleteClick(e.id)}
                          >
                            <Trash2 className="w-3.5 h-3.5 text-red-500" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>

                  <h3 className="text-lg font-bold text-foreground mt-3">{e.title}</h3>
                  <p className="text-xs text-text-secondary mt-2 font-medium leading-relaxed line-clamp-3">
                    {e.description || "Pas de description."}
                  </p>

                  <div className="mt-4 space-y-2 border-t border-border pt-3 text-xs font-semibold text-text-secondary">
                    <p className="flex items-center gap-2">
                      <Clock size={14} className="text-text-muted" />
                      {new Date(e.event_date).toLocaleString("fr-FR")}
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin size={14} className="text-text-muted" />
                      {e.location || "En ligne"}
                    </p>
                  </div>
                </div>

                <div className="pt-4 mt-6 border-t border-border flex items-center justify-between">
                  <span className="text-[10px] font-bold text-text-muted">
                    {eventRegs.length} inscrit(s) / max 5
                  </span>
                  
                  <Button
                    size="sm"
                    variant={isRegistered ? "outline" : "default"}
                    className="h-8 font-bold text-xs select-none cursor-pointer"
                    onClick={() => registerForEvent(e.id)}
                    disabled={isRegistered}
                  >
                    {isRegistered ? (
                      <>
                        <CheckCircle size={14} className="mr-1.5 text-emerald-500" /> Inscrit
                      </>
                    ) : isFull ? (
                      "S'inscrire (Liste d'attente)"
                    ) : (
                      "S'inscrire"
                    )}
                  </Button>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      ) : (
        /* Calendar Monthly View Placeholder */
        <div className="bg-surface/95 border border-border rounded-[28px] p-6 shadow-sm backdrop-blur-md">
          <div className="flex justify-between items-center mb-4 select-none">
            <h3 className="font-extrabold text-sm text-foreground">Juin 2026</h3>
          </div>
          <div className="grid grid-cols-7 gap-3 text-center text-xs font-bold text-text-muted">
            <span>Dim</span><span>Lun</span><span>Mar</span><span>Mer</span><span>Jeu</span><span>Ven</span><span>Sam</span>
            {Array.from({ length: 30 }, (_, i) => {
              const dayNum = i + 1;
              const matchingEvents = events.filter(e => {
                const date = new Date(e.event_date);
                return date.getDate() === dayNum && date.getMonth() === 5 && date.getFullYear() === 2026;
              });
              
              return (
                <div
                  key={i}
                  className={cn(
                    "min-h-[70px] border border-border rounded-xl p-1.5 flex flex-col justify-between items-start text-left relative",
                    matchingEvents.length > 0 && "bg-sky-500/5 border-sky-500/20"
                  )}
                >
                  <span className="text-[10px] text-text-muted font-bold">{dayNum}</span>
                  {matchingEvents.map(me => (
                    <div
                      key={me.id}
                      onClick={() => handleEditClick(me)}
                      className="w-full bg-sky-500 text-white rounded text-[8px] px-1 py-0.5 truncate font-extrabold cursor-pointer hover:bg-sky-650 mt-1 select-none"
                    >
                      {me.title}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ─── Event Participation Dashboard (Admins & Trainers) ─── */}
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
                .filter((r) => r.event_id === e.id)
                .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
              const enrolledRegs = eventRegs.slice(0, 5);
              const waitlistedRegs = eventRegs.slice(5);
              const isExpanded = expandedEventId === e.id;

              return (
                <div key={e.id} className="border border-border rounded-xl overflow-hidden bg-surface">
                  <div
                    onClick={() => setExpandedEventId(isExpanded ? null : e.id)}
                    className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 cursor-pointer hover:bg-surface/20 transition-colors gap-2"
                  >
                    <div>
                      <h3 className="text-sm font-bold text-foreground">{e.title}</h3>
                      <p className="text-[10px] text-text-muted font-medium mt-0.5">
                        {new Date(e.event_date).toLocaleDateString("fr-FR")} | {e.location || "En ligne"}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-[10px] font-bold text-green-700 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full">
                        Confirmés: {enrolledRegs.length}/5
                      </span>
                      {waitlistedRegs.length > 0 && (
                        <span className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                          En attente: {waitlistedRegs.length}
                        </span>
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
                              {eventRegs.map((r, idx) => {
                                const isUserWaitlisted = idx >= 5;
                                const p = r.profiles || { full_name: "Stagiaire", email: "—" };
                                return (
                                  <tr key={r.id} className="hover:bg-surface/30">
                                    <td className="py-2 font-semibold text-foreground">{p.full_name || "Stagiaire"}</td>
                                    <td className="py-2 text-text-secondary">{p.email}</td>
                                    <td className="py-2 text-text-muted">{new Date(r.created_at).toLocaleString("fr-FR")}</td>
                                    <td className="py-2 text-right">
                                      <span
                                        className={cn(
                                          "inline-block py-0.5 px-2 rounded-full text-[9px] font-bold",
                                          isUserWaitlisted
                                            ? "bg-amber-50 text-amber-700 border border-amber-200"
                                            : "bg-green-50 text-green-700 border border-green-200"
                                        )}
                                      >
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

      {/* Create Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-md border-border bg-surface text-foreground rounded-[24px]">
          <DialogHeader>
            <DialogTitle>Créer un Événement</DialogTitle>
            <DialogDescription className="text-text-muted">
              Remplissez les informations ci-dessous pour publier un événement.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateSubmit} className="space-y-4 pt-2">
            <div className="space-y-1">
              <Label htmlFor="title" className="text-xs text-text-secondary font-bold uppercase">Titre de l&apos;événement</Label>
              <Input
                id="title"
                className="bg-background border-border text-foreground text-xs h-9"
                placeholder="Hackathon OFPPT 2026"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="category" className="text-xs text-text-secondary font-bold uppercase">Catégorie</Label>
                <select
                  id="category"
                  className="w-full h-9 rounded-lg border border-border bg-background text-foreground text-xs px-3 focus:outline-none focus:ring-2 focus:ring-sky-400 cursor-pointer"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  <option value="">Sélectionnez</option>
                  <option value="innovation">Innovation</option>
                  <option value="tech">Technologie</option>
                  <option value="staff">Staff</option>
                  <option value="sports">Sports</option>
                  <option value="cultural">Culturel</option>
                </select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="eventDate" className="text-xs text-text-secondary font-bold uppercase">Date de l&apos;événement</Label>
                <Input
                  id="eventDate"
                  type="datetime-local"
                  className="bg-background border-border text-foreground text-xs h-9 cursor-pointer"
                  value={form.eventDate}
                  onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="location" className="text-xs text-text-secondary font-bold uppercase">Lieu / Salle</Label>
                <Input
                  id="location"
                  className="bg-background border-border text-foreground text-xs h-9"
                  placeholder="Grand Amphithéâtre"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="imageUrl" className="text-xs text-text-secondary font-bold uppercase">Image (URL)</Label>
                <Input
                  id="imageUrl"
                  className="bg-background border-border text-foreground text-xs h-9"
                  placeholder="https://example.com/image.jpg"
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="description" className="text-xs text-text-secondary font-bold uppercase">Description</Label>
              <textarea
                id="description"
                className="w-full bg-background border border-border rounded-lg text-foreground text-xs p-3.5 focus:outline-none focus:ring-2 focus:ring-sky-400 min-h-[80px]"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setCreateOpen(false)} className="border-border text-text-muted hover:text-foreground">
                Annuler
              </Button>
              <Button type="submit" size="sm" className="font-bold">
                Créer
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-md border-border bg-surface text-foreground rounded-[24px]">
          <DialogHeader>
            <DialogTitle>Modifier l&apos;Événement</DialogTitle>
            <DialogDescription className="text-text-muted">
              Modifiez les informations de l&apos;événement sélectionné.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleEditSubmit} className="space-y-4 pt-2">
            <div className="space-y-1">
              <Label htmlFor="editTitle" className="text-xs text-text-secondary font-bold uppercase">Titre de l&apos;événement</Label>
              <Input
                id="editTitle"
                className="bg-background border-border text-foreground text-xs h-9"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="editCategory" className="text-xs text-text-secondary font-bold uppercase">Catégorie</Label>
                <select
                  id="editCategory"
                  className="w-full h-9 rounded-lg border border-border bg-background text-foreground text-xs px-3 focus:outline-none focus:ring-2 focus:ring-sky-400 cursor-pointer"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  <option value="">Sélectionnez</option>
                  <option value="innovation">Innovation</option>
                  <option value="tech">Technologie</option>
                  <option value="staff">Staff</option>
                  <option value="sports">Sports</option>
                  <option value="cultural">Culturel</option>
                </select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="editEventDate" className="text-xs text-text-secondary font-bold uppercase">Date de l&apos;événement</Label>
                <Input
                  id="editEventDate"
                  type="datetime-local"
                  className="bg-background border-border text-foreground text-xs h-9 cursor-pointer"
                  value={form.eventDate}
                  onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="editLocation" className="text-xs text-text-secondary font-bold uppercase">Lieu / Salle</Label>
                <Input
                  id="editLocation"
                  className="bg-background border-border text-foreground text-xs h-9"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="editImageUrl" className="text-xs text-text-secondary font-bold uppercase">Image (URL)</Label>
                <Input
                  id="editImageUrl"
                  className="bg-background border-border text-foreground text-xs h-9"
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="editDescription" className="text-xs text-text-secondary font-bold uppercase">Description</Label>
              <textarea
                id="editDescription"
                className="w-full bg-background border border-border rounded-lg text-foreground text-xs p-3.5 focus:outline-none focus:ring-2 focus:ring-sky-400 min-h-[80px]"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setEditOpen(false)} className="border-border text-text-muted hover:text-foreground">
                Annuler
              </Button>
              <Button type="submit" size="sm" className="font-bold">
                Enregistrer
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
