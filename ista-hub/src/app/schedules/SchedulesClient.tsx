"use client";

import React, { useState, useEffect, useMemo, useCallback, useTransition, useRef } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import {
  Calendar as CalendarIcon,
  Clock,
  Plus,
  Trash2,
  Edit2,
  FileText,
  Printer,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  MapPin,
  User,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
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
import { motion } from "framer-motion";
import { PageHeader } from "@/components/ui/page-header";

interface SchedulesClientProps {
  trainers: any[];
}

const DAYS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
const TIME_SLOTS = [
  { start: "08:30", end: "11:00", label: "Matin 1" },
  { start: "11:00", end: "13:30", label: "Matin 2" },
  { start: "13:30", end: "16:00", label: "Après-midi 1" },
  { start: "16:00", end: "18:30", label: "Après-midi 2" }
];

const MODULE_COLORS: Record<string, string> = {
  "Développement Digital": "bg-blue-500/10 text-blue-600 border-blue-200",
  "Infrastructure Digitale": "bg-emerald-500/10 text-emerald-600 border-emerald-200",
  "Gestion des Entreprises": "bg-amber-500/10 text-amber-600 border-amber-200",
  "Administration Réseaux": "bg-indigo-500/10 text-indigo-600 border-indigo-200",
  "Électromécanique": "bg-purple-500/10 text-purple-600 border-purple-200",
  "Électricité de Maintenance Industrielle": "bg-orange-500/10 text-orange-600 border-orange-200",
  "Génie Civil": "bg-rose-500/10 text-rose-600 border-rose-200",
};

export default function SchedulesClient({ trainers }: SchedulesClientProps) {
  const { profile } = useAuth();
  const isAdmin = profile?.role === "admin";
  const isTrainer = profile?.role === "trainer" || profile?.role === "admin";

  console.log('Loaded trainers:', trainers);
  if (!trainers || trainers.length === 0) {
    console.log('No trainers returned from Supabase');
  }

  const [schedules, setSchedules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();
  const [viewMode, setViewMode] = useState<"calendar" | "daily" | "list">("calendar");

  // Filters State — immediate for selects, debounced for text input
  const [selectedCenter, setSelectedCenter] = useState("");
  const [selectedFiliere, setSelectedFiliere] = useState("");
  const [selectedTrainer, setSelectedTrainer] = useState("");
  const [groupInput, setGroupInput] = useState("");
  const [debouncedGroup, setDebouncedGroup] = useState("");

  // Debounce group search (500ms)
  const groupTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const handleGroupChange = useCallback((value: string) => {
    setGroupInput(value);
    if (groupTimerRef.current) clearTimeout(groupTimerRef.current);
    groupTimerRef.current = setTimeout(() => {
      setDebouncedGroup(value);
    }, 500);
  }, []);

  useEffect(() => {
    return () => {
      if (groupTimerRef.current) clearTimeout(groupTimerRef.current);
    };
  }, []);

  // Daily View Date State
  const [activeDay, setActiveDay] = useState("Lundi");

  // Dialog Modals State
  const [createOpen, setCreateOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  const [form, setForm] = useState({
    center: "ISTA Kasba Tadla",
    filiere: "Développement Digital",
    group: "",
    module: "",
    trainer: "",
    room: "",
    day: "Lundi",
    start_time: "08:30",
    end_time: "11:00",
  });

  const loadSchedules = useCallback(async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (selectedCenter) queryParams.set("center", selectedCenter);
      if (selectedFiliere) queryParams.set("filiere", selectedFiliere);
      if (debouncedGroup) queryParams.set("group", debouncedGroup);
      if (selectedTrainer) queryParams.set("trainer", selectedTrainer);

      const res = await fetch(`/api/schedules?${queryParams.toString()}`);
      if (!res.ok) throw new Error("Erreur de chargement");
      const data = await res.json();
      startTransition(() => setSchedules(data));
    } catch (err: any) {
      toast.error(err.message || "Impossible de charger les emplois du temps");
    } finally {
      startTransition(() => setLoading(false));
    }
  }, [selectedCenter, selectedFiliere, debouncedGroup, selectedTrainer]);

  useEffect(() => {
    loadSchedules();
  }, [loadSchedules]);

  // Set default values based on role
  useEffect(() => {
    if (profile) {
      if (isTrainer) {
        setSelectedTrainer(profile.id || "");
      } else if (profile.role === "student") {
        if (profile.center) setSelectedCenter(profile.center);
        if (profile.specialization) setSelectedFiliere(profile.specialization);
        // Student shouldn't view other groups by default
        // Let's filter by student specialization if present
      }
    }
  }, [profile, isTrainer]);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);

    try {
      const res = await fetch("/api/schedules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          id: editingItem?.id || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Une erreur est survenue");

      toast.success(editingItem ? "Emploi du temps modifié !" : "Cours ajouté à l'emploi du temps !");
      setCreateOpen(false);
      setEditingItem(null);
      resetForm();
      loadSchedules();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleEditClick = (item: any) => {
    setEditingItem(item);
    setForm({
      center: item.center,
      filiere: item.filiere,
      group: item.group,
      module: item.module,
      trainer: item.trainer_id,
      room: item.room,
      day: item.day,
      start_time: item.start_time,
      end_time: item.end_time,
    });
    setCreateOpen(true);
  };

  const handleDeleteClick = async (id: string) => {
    if (!window.confirm("Voulez-vous vraiment supprimer ce cours ?")) return;

    try {
      const res = await fetch(`/api/schedules?id=${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Impossible de supprimer");
      }

      toast.success("Cours supprimé de l'emploi du temps");
      loadSchedules();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const resetForm = () => {
    setForm({
      center: "ISTA Kasba Tadla",
      filiere: "Développement Digital",
      group: "",
      module: "",
      trainer: trainers[0]?.id || "",
      room: "",
      day: "Lundi",
      start_time: "08:30",
      end_time: "11:00",
    });
  };

  // Helper to color code module blocks
  const getBlockColor = (filiere: string) => {
    return MODULE_COLORS[filiere] || "bg-slate-500/10 text-slate-600 border-border";
  };

  // Memoized daily view filtered + sorted schedules
  const dailySchedules = useMemo(() => {
    return schedules
      .filter(s => s.day === activeDay)
      .sort((a, b) => a.start_time.localeCompare(b.start_time));
  }, [schedules, activeDay]);

  // Memoized day counts for sidebar
  const dayCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    DAYS.forEach(day => { counts[day] = schedules.filter(s => s.day === day).length; });
    return counts;
  }, [schedules]);

  // Filtered schedules for calendar grids
  const calendarGridData = useMemo(() => {
    const grid: Record<string, Record<string, any[]>> = {};
    DAYS.forEach(day => {
      grid[day] = {};
      TIME_SLOTS.forEach(slot => {
        grid[day][slot.start] = [];
      });
    });

    schedules.forEach(item => {
      if (grid[item.day] && grid[item.day][item.start_time]) {
        grid[item.day][item.start_time].push(item);
      }
    });

    return grid;
  }, [schedules]);

  // Export CSV
  const exportCSV = () => {
    const headers = ["Centre", "Filière", "Groupe", "Module", "Formateur", "Salle", "Jour", "Début", "Fin"];
    const rows = schedules.map(s => [
      s.center,
      s.filiere,
      s.group,
      s.module,
      s.trainer,
      s.room,
      s.day,
      s.start_time,
      s.end_time
    ]);

    const csvContent = "data:text/csv;charset=utf-8,\uFEFF" 
      + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `emploi_du_temps_${selectedFiliere || "global"}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Print styles */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #print-area, #print-area * {
            visibility: visible;
          }
          #print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      <PageHeader
        title="Emploi du Temps"
        description="Consultez le calendrier des cours, gérez les réservations de salles et évitez les conflits."
        actions={
          <div className="flex items-center gap-2">
            <Button onClick={exportCSV} variant="outline" size="sm" className="font-bold border-border cursor-pointer">
              <FileText size={15} className="mr-1.5" /> Exporter Excel
            </Button>
            <Button onClick={() => window.print()} variant="outline" size="sm" className="font-bold border-border cursor-pointer">
              <Printer size={15} className="mr-1.5" /> Imprimer / PDF
            </Button>
            {isAdmin && (
              <Button onClick={() => { resetForm(); setEditingItem(null); setCreateOpen(true); }} size="sm" className="font-bold cursor-pointer">
                <Plus size={16} className="mr-1.5" /> Ajouter un cours
              </Button>
            )}
          </div>
        }
      />

      {/* Filters bar */}
      <div className="bg-surface border border-border p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center justify-between shadow-sm no-print select-none">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 w-full">
          {/* Centre Filter */}
          <div className="space-y-1">
            <Label className="text-[10px] font-bold text-text-muted uppercase tracking-wider">Centre</Label>
            <select
              className="h-9 rounded-lg border border-border bg-surface text-xs px-2.5 focus:outline-none focus:ring-2 focus:ring-sky-550 cursor-pointer w-full"
              value={selectedCenter}
              onChange={(e) => setSelectedCenter(e.target.value)}
              disabled={profile?.role === "student" && !!profile?.center}
            >
              <option value="">Tous les Centres</option>
              <option value="ISTA Kasba Tadla">ISTA Kasba Tadla</option>
              <option value="ISTA Beni Mellal">ISTA Beni Mellal</option>
              <option value="ISTA Khouribga">ISTA Khouribga</option>
              <option value="ISTA Fquih Ben Salah">ISTA Fquih Ben Salah</option>
              <option value="ISTA Azilal">ISTA Azilal</option>
              <option value="ISTA Khenifra">ISTA Khenifra</option>
            </select>
          </div>

          {/* Filiere Filter */}
          <div className="space-y-1">
            <Label className="text-[10px] font-bold text-text-muted uppercase tracking-wider">Filière</Label>
            <select
              className="h-9 rounded-lg border border-border bg-surface text-xs px-2.5 focus:outline-none focus:ring-2 focus:ring-sky-550 cursor-pointer w-full"
              value={selectedFiliere}
              onChange={(e) => setSelectedFiliere(e.target.value)}
              disabled={profile?.role === "student" && !!profile?.specialization}
            >
              <option value="">Toutes les Filières</option>
              <option value="Développement Digital">Développement Digital</option>
              <option value="Infrastructure Digitale">Infrastructure Digitale</option>
              <option value="Gestion des Entreprises">Gestion des Entreprises</option>
              <option value="Administration Réseaux">Administration Réseaux</option>
              <option value="Électromécanique">Électromécanique</option>
              <option value="Électricité de Maintenance Industrielle">Électricité de M.I.</option>
              <option value="Génie Civil">Génie Civil</option>
            </select>
          </div>

          {/* Group Filter — debounced (500ms) */}
          <div className="space-y-1">
            <Label className="text-[10px] font-bold text-text-muted uppercase tracking-wider">Groupe</Label>
            <Input
              placeholder="Ex: DEV201..."
              className="h-9 text-xs border-border focus-visible:ring-sky-550"
              value={groupInput}
              onChange={(e) => handleGroupChange(e.target.value)}
            />
          </div>

          {/* Trainer Filter */}
          <div className="space-y-1">
            <Label className="text-[10px] font-bold text-text-muted uppercase tracking-wider">Formateur</Label>
            <select
              className="h-9 rounded-lg border border-border bg-surface text-xs px-2.5 focus:outline-none focus:ring-2 focus:ring-sky-550 cursor-pointer w-full"
              value={selectedTrainer}
              onChange={(e) => setSelectedTrainer(e.target.value)}
              disabled={isTrainer}
            >
              <option value="">Tous les Formateurs</option>
              {trainers.map((t) => (
                <option key={t.id} value={t.id}>{t.full_name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* View Mode controls */}
        <div className="flex border border-border rounded-lg p-0.5 shrink-0 bg-surface mt-4 md:mt-0">
          <Button
            onClick={() => setViewMode("calendar")}
            variant="ghost"
            size="sm"
            className={cn("h-7 px-2.5 text-xs font-bold rounded-md cursor-pointer", viewMode === "calendar" ? "bg-surface text-sky-600 shadow-sm" : "text-text-secondary")}
          >
            Hebdomadaire
          </Button>
          <Button
            onClick={() => setViewMode("daily")}
            variant="ghost"
            size="sm"
            className={cn("h-7 px-2.5 text-xs font-bold rounded-md cursor-pointer", viewMode === "daily" ? "bg-surface text-sky-600 shadow-sm" : "text-text-secondary")}
          >
            Quotidien
          </Button>
          <Button
            onClick={() => setViewMode("list")}
            variant="ghost"
            size="sm"
            className={cn("h-7 px-2.5 text-xs font-bold rounded-md cursor-pointer", viewMode === "list" ? "bg-surface text-sky-600 shadow-sm" : "text-text-secondary")}
          >
            Liste
          </Button>
        </div>
      </div>

      {/* Main Content Area */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        id="print-area"
      >
        {loading && schedules.length === 0 ? (
          /* Skeleton loading state — preserves layout */
          <div className="bg-surface border border-border rounded-[24px] shadow-sm overflow-hidden p-6 space-y-4 no-print">
            <div className="h-8 bg-surface rounded-lg w-48 animate-pulse" />
            <div className="grid grid-cols-6 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="space-y-2">
                  <div className="h-4 bg-surface rounded w-full animate-pulse" />
                  {Array.from({ length: 4 }).map((_, j) => (
                    <div key={j} className="h-20 bg-surface rounded-xl animate-pulse" />
                  ))}
                </div>
              ))}
            </div>
          </div>
        ) : schedules.length === 0 ? (
          <div className="bg-surface border border-border rounded-[24px] text-center py-20 text-text-secondary text-sm font-semibold select-none shadow-sm">
            Aucun cours programmé dans l&apos;emploi du temps pour les filtres sélectionnés.
          </div>
        ) : viewMode === "calendar" ? (
          /* WEEKLY CALENDAR VIEW */
          <div className="bg-surface border border-border rounded-[24px] shadow-sm overflow-hidden p-6 space-y-4">
            <div className="overflow-x-auto w-full">
              <table className="w-full border-collapse min-w-[800px]">
                <thead>
                  <tr className="border-b border-border select-none text-[11px] font-extrabold text-text-muted uppercase tracking-widest bg-surface">
                    <th className="py-3 px-4 w-[160px] text-left">Créneaux</th>
                    {DAYS.map((day) => (
                      <th key={day} className="py-3 px-4 text-center">{day}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-xs">
                  {TIME_SLOTS.map((slot) => (
                    <tr key={slot.start} className="min-h-[120px]">
                      <td className="py-5 px-4 font-bold text-foreground align-middle">
                        <div className="flex items-center gap-1.5">
                          <Clock size={14} className="text-text-muted" />
                          <div>
                            <p className="text-[10px] text-text-muted select-none font-medium">{slot.label}</p>
                            <p className="text-xs font-black mt-0.5">{slot.start} - {slot.end}</p>
                          </div>
                        </div>
                      </td>
                      {DAYS.map((day) => {
                        const cellClasses = calendarGridData[day]?.[slot.start] || [];
                        return (
                          <td key={day} className="p-2 align-top w-[140px]">
                            <div className="space-y-2">
                              {cellClasses.map((item) => (
                                <div
                                  key={item.id}
                                  className={cn(
                                    "p-3 rounded-xl border flex flex-col justify-between group transition-all relative overflow-hidden",
                                    getBlockColor(item.filiere)
                                  )}
                                >
                                  <div>
                                    <div className="flex justify-between items-start">
                                      <p className="font-extrabold tracking-wide uppercase text-[9px] truncate w-[90px]">{item.group}</p>
                                      {isAdmin && (
                                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity no-print">
                                          <button
                                            onClick={() => handleEditClick(item)}
                                            className="text-text-muted hover:text-sky-600 transition-colors p-0.5 cursor-pointer"
                                          >
                                            <Edit2 size={10} />
                                          </button>
                                          <button
                                            onClick={() => handleDeleteClick(item.id)}
                                            className="text-text-muted hover:text-red-600 transition-colors p-0.5 cursor-pointer"
                                          >
                                            <Trash2 size={10} />
                                          </button>
                                        </div>
                                      )}
                                    </div>
                                    <p className="font-black text-foreground mt-1.5 leading-snug line-clamp-2 text-[11px]">{item.module}</p>
                                  </div>

                                  <div className="mt-3 space-y-1 text-[9px] font-bold text-text-secondary border-t border-border/50 pt-2">
                                    <p className="flex items-center gap-1">
                                      <User size={11} className="shrink-0" />
                                      <span className="truncate">{item.trainer}</span>
                                    </p>
                                    <p className="flex items-center gap-1">
                                      <MapPin size={11} className="shrink-0" />
                                      <span>Salle {item.room}</span>
                                    </p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : viewMode === "daily" ? (
          /* DAILY TIMELINE VIEW */
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Days switcher list */}
            <div className="lg:col-span-1 bg-surface border border-border rounded-[24px] p-5 shadow-sm space-y-2 select-none no-print">
              <h3 className="text-xs font-black text-text-muted uppercase tracking-widest px-2 pb-2 border-b border-border">Jours de la semaine</h3>
              {DAYS.map((day) => {
                const dayCount = dayCounts[day] || 0;
                return (
                  <button
                    key={day}
                    onClick={() => setActiveDay(day)}
                    className={cn(
                      "w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between cursor-pointer transition-colors duration-150",
                      activeDay === day
                        ? "bg-primary/15 text-primary"
                        : "text-text-secondary hover:bg-surface hover:text-foreground"
                    )}
                  >
                    <span>{day}</span>
                    <Badge variant="outline" className={cn("text-[9px] px-1.5 py-0.2 rounded-md font-extrabold", activeDay === day ? "bg-primary/10 border-primary/25" : "border-border")}>
                      {dayCount}
                    </Badge>
                  </button>
                );
              })}
            </div>

            {/* Timeline area */}
            <div className="lg:col-span-3 bg-surface border border-border rounded-[24px] p-6 shadow-sm space-y-6">
              <div className="border-b border-border pb-3 select-none flex justify-between items-center">
                <div>
                  <h3 className="font-extrabold text-foreground text-lg">Planning du {activeDay}</h3>
                  <p className="text-[10px] font-bold text-text-muted uppercase tracking-wider mt-0.5">Chronologie des cours programmés</p>
                </div>
                <Badge className="bg-sky-500/10 text-sky-600 border border-sky-400/20 px-2.5 py-0.5 font-bold text-xs select-none">
                  {dailySchedules.length} Cours
                </Badge>
              </div>

              <div className="relative border-l border-border pl-6 space-y-6">
                {dailySchedules.length === 0 ? (
                  <div className="text-center py-10 text-text-muted text-xs font-semibold select-none">
                    Aucun cours programmé ce jour.
                  </div>
                ) : (
                  dailySchedules.map((item) => (
                      <div key={item.id} className="relative group timeline-item">
                        {/* Timeline dot */}
                        <div className="absolute -left-[31px] top-1.5 w-2.5 h-2.5 rounded-full bg-primary border-2 border-surface shadow-sm shadow-primary/30 z-10" />

                        <div className="bg-surface hover:bg-surface border border-border hover:border-slate-250 p-4 rounded-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 transition-all">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-black text-foreground">{item.start_time} - {item.end_time}</span>
                              <Badge className="text-[8px] font-bold tracking-widest uppercase bg-slate-200/50 text-text-secondary border-none px-1.5 rounded">{item.group}</Badge>
                            </div>
                            <h4 className="font-black text-foreground text-sm">{item.module}</h4>
                            <p className="text-xs text-text-muted font-semibold">{item.filiere}</p>
                          </div>

                          <div className="flex flex-col sm:items-end gap-1.5 text-xs text-text-secondary font-bold shrink-0">
                            <p className="flex items-center gap-1.5">
                              <User size={13} className="text-text-muted" />
                              <span>{item.trainer}</span>
                            </p>
                            <p className="flex items-center gap-1.5">
                              <MapPin size={13} className="text-text-muted" />
                              <span>Salle {item.room}</span>
                            </p>
                          </div>

                          {isAdmin && (
                            <div className="flex gap-2 justify-end pt-2 sm:pt-0 border-t border-border/20 sm:border-none shrink-0 no-print">
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-8 w-8 p-0 cursor-pointer border-border"
                                onClick={() => handleEditClick(item)}
                              >
                                <span className="text-sky-500 text-xs">✏️</span>
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-8 w-8 p-0 cursor-pointer border-border hover:border-red-200"
                                onClick={() => handleDeleteClick(item.id)}
                              >
                                <Trash2 className="w-3.5 h-3.5 text-red-500" />
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                )}
              </div>
            </div>
          </div>
        ) : (
          /* SEARCHABLE LIST VIEW */
          <div className="bg-surface border border-border rounded-[24px] shadow-sm overflow-hidden p-6">
            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border text-[10px] text-text-muted uppercase tracking-widest font-extrabold bg-surface select-none">
                    <th className="py-4 px-6">Jour & Horaires</th>
                    <th className="py-4 px-6">Groupe</th>
                    <th className="py-4 px-6">Module & Filière</th>
                    <th className="py-4 px-6">Formateur</th>
                    <th className="py-4 px-6">Salle</th>
                    {isAdmin && <th className="py-4 px-6 text-right no-print">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-xs">
                  {schedules.map((item) => (
                    <tr key={item.id} className="hover:bg-surface/30 transition-colors">
                      <td className="py-4 px-6 font-bold text-foreground">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-[9px] font-black uppercase text-primary bg-primary/10 border-none py-0.5 rounded px-2">{item.day}</Badge>
                          <span className="text-xs font-black">{item.start_time} - {item.end_time}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6 font-black uppercase text-foreground">{item.group}</td>
                      <td className="py-4 px-6">
                        <p className="font-extrabold text-foreground">{item.module}</p>
                        <p className="text-[10px] text-text-muted font-medium mt-0.5">{item.filiere}</p>
                      </td>
                      <td className="py-4 px-6 text-text-secondary font-semibold">{item.trainer}</td>
                      <td className="py-4 px-6 font-semibold text-text-secondary">Salle {item.room}</td>
                      {isAdmin && (
                        <td className="py-4 px-6 text-right no-print">
                          <div className="flex justify-end gap-1.5">
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-8 w-8 p-0 cursor-pointer border-border"
                              onClick={() => handleEditClick(item)}
                            >
                              <span className="text-sky-500 text-xs">✏️</span>
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-8 w-8 p-0 cursor-pointer border-border hover:border-red-200"
                              onClick={() => handleDeleteClick(item.id)}
                            >
                              <Trash2 className="w-3.5 h-3.5 text-red-500" />
                            </Button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </motion.div>

      {/* Create / Edit Dialog Modal */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-md border-border bg-surface text-foreground rounded-[24px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-extrabold text-foreground">
              {editingItem ? "Modifier le cours" : "Ajouter un cours"}
            </DialogTitle>
            <DialogDescription className="text-text-secondary text-xs font-medium">
              Veuillez saisir les coordonnées du créneau horaire. Le système validera les conflits.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateSubmit} className="space-y-4 pt-2">
            {/* Center & Filiere */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="center" className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Centre OFPPT</Label>
                <select
                  id="center"
                  className="w-full h-9 rounded-lg border border-border bg-surface text-xs px-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500 cursor-pointer"
                  value={form.center}
                  onChange={(e) => setForm({ ...form, center: e.target.value })}
                >
                  <option value="ISTA Kasba Tadla">ISTA Kasba Tadla</option>
                  <option value="ISTA Beni Mellal">ISTA Beni Mellal</option>
                  <option value="ISTA Khouribga">ISTA Khouribga</option>
                  <option value="ISTA Fquih Ben Salah">ISTA Fquih Ben Salah</option>
                  <option value="ISTA Azilal">ISTA Azilal</option>
                  <option value="ISTA Khenifra">ISTA Khenifra</option>
                </select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="filiere" className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Filière / Spécialité</Label>
                <select
                  id="filiere"
                  className="w-full h-9 rounded-lg border border-border bg-surface text-xs px-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500 cursor-pointer"
                  value={form.filiere}
                  onChange={(e) => setForm({ ...form, filiere: e.target.value })}
                >
                  <option value="Développement Digital">Développement Digital</option>
                  <option value="Infrastructure Digitale">Infrastructure Digitale</option>
                  <option value="Gestion des Entreprises">Gestion des Entreprises</option>
                  <option value="Administration Réseaux">Administration Réseaux</option>
                  <option value="Électromécanique">Électromécanique</option>
                  <option value="Électricité de Maintenance Industrielle">Électricité de M.I.</option>
                  <option value="Génie Civil">Génie Civil</option>
                </select>
              </div>
            </div>

            {/* Group & Module */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="group" className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Groupe</Label>
                <Input
                  id="group"
                  className="h-9 text-xs border-border"
                  placeholder="DEV102"
                  value={form.group}
                  onChange={(e) => setForm({ ...form, group: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="module" className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Nom du Module</Label>
                <Input
                  id="module"
                  className="h-9 text-xs border-border"
                  placeholder="Bases de données"
                  value={form.module}
                  onChange={(e) => setForm({ ...form, module: e.target.value })}
                  required
                />
              </div>
            </div>

            {/* Trainer & Room */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="trainer" className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Formateur</Label>
                <select
                  id="trainer"
                  className="w-full h-9 rounded-lg border border-border bg-surface text-xs px-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500 cursor-pointer"
                  value={form.trainer}
                  onChange={(e) => setForm({ ...form, trainer: e.target.value })}
                >
                  <option value="">Sélectionnez</option>
                  {trainers.map((t) => (
                    <option key={t.id} value={t.id}>{t.full_name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="room" className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Salle</Label>
                <Input
                  id="room"
                  className="h-9 text-xs border-border"
                  placeholder="Ex: 5, Lab 1..."
                  value={form.room}
                  onChange={(e) => setForm({ ...form, room: e.target.value })}
                  required
                />
              </div>
            </div>

            {/* Day & Hours */}
            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1">
                <Label htmlFor="day" className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Jour</Label>
                <select
                  id="day"
                  className="w-full h-9 rounded-lg border border-border bg-surface text-xs px-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500 cursor-pointer"
                  value={form.day}
                  onChange={(e) => setForm({ ...form, day: e.target.value })}
                >
                  {DAYS.map(day => (
                    <option key={day} value={day}>{day}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="start_time" className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Début</Label>
                <select
                  id="start_time"
                  className="w-full h-9 rounded-lg border border-border bg-surface text-xs px-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500 cursor-pointer"
                  value={form.start_time}
                  onChange={(e) => setForm({ ...form, start_time: e.target.value })}
                >
                  <option value="08:30">08:30</option>
                  <option value="11:00">11:00</option>
                  <option value="13:30">13:30</option>
                  <option value="16:00">16:00</option>
                </select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="end_time" className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Fin</Label>
                <select
                  id="end_time"
                  className="w-full h-9 rounded-lg border border-border bg-surface text-xs px-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500 cursor-pointer"
                  value={form.end_time}
                  onChange={(e) => setForm({ ...form, end_time: e.target.value })}
                >
                  <option value="11:00">11:00</option>
                  <option value="13:30">13:30</option>
                  <option value="16:00">16:00</option>
                  <option value="18:30">18:30</option>
                </select>
              </div>
            </div>

            <DialogFooter className="pt-4 border-t border-border mt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setCreateOpen(false)}
                className="border-slate-250 text-text-secondary hover:bg-surface rounded-xl font-semibold text-xs cursor-pointer h-9 px-4"
              >
                Annuler
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={formLoading}
                className="font-bold text-xs rounded-xl cursor-pointer h-9 px-4"
              >
                {formLoading ? (
                  <>
                    <Loader2 className="w-3 h-3 mr-1.5 animate-spin" />
                    Sauvegarde...
                  </>
                ) : (
                  "Enregistrer"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
