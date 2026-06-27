"use client";

import { useState, useEffect, useMemo, useCallback, useTransition, useRef } from "react";
import { toast } from "sonner";
import type { Profile } from "@/services/profilesService";

export const DAYS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
export const TIME_SLOTS = [
  { start: "08:30", end: "11:00", label: "Matin 1" },
  { start: "11:00", end: "13:30", label: "Matin 2" },
  { start: "13:30", end: "16:00", label: "Après-midi 1" },
  { start: "16:00", end: "18:30", label: "Après-midi 2" },
];

export const MODULE_COLORS: Record<string, string> = {
  "Développement Digital": "bg-blue-500/10 text-blue-600 border-blue-200",
  "Infrastructure Digitale": "bg-emerald-500/10 text-emerald-600 border-emerald-200",
  "Gestion des Entreprises": "bg-amber-500/10 text-amber-600 border-amber-200",
  "Administration Réseaux": "bg-indigo-500/10 text-indigo-600 border-indigo-200",
  "Électromécanique": "bg-purple-500/10 text-purple-600 border-purple-200",
  "Électricité de Maintenance Industrielle": "bg-orange-500/10 text-orange-600 border-orange-200",
  "Génie Civil": "bg-rose-500/10 text-rose-600 border-rose-200",
};

const DEFAULT_FORM = {
  center: "ISTA Kasba Tadla",
  filiere: "Développement Digital",
  group: "",
  module: "",
  trainer: "",
  room: "",
  day: "Lundi",
  start_time: "08:30",
  end_time: "11:00",
};

export function useSchedules(trainers: Profile[]) {
  const [schedules, setSchedules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();
  const [viewMode, setViewMode] = useState<"calendar" | "daily" | "list">("calendar");

  const [selectedCenter, setSelectedCenter] = useState("");
  const [selectedFiliere, setSelectedFiliere] = useState("");
  const [selectedTrainer, setSelectedTrainer] = useState("");
  const [groupInput, setGroupInput] = useState("");
  const [debouncedGroup, setDebouncedGroup] = useState("");

  const groupTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const handleGroupChange = useCallback((value: string) => {
    setGroupInput(value);
    if (groupTimerRef.current) clearTimeout(groupTimerRef.current);
    groupTimerRef.current = setTimeout(() => setDebouncedGroup(value), 500);
  }, []);

  useEffect(() => {
    return () => { if (groupTimerRef.current) clearTimeout(groupTimerRef.current); };
  }, []);

  const [activeDay, setActiveDay] = useState("Lundi");

  const [createOpen, setCreateOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [form, setForm] = useState({ ...DEFAULT_FORM, trainer: trainers[0]?.id || "" });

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

  useEffect(() => { loadSchedules(); }, [loadSchedules]);

  const resetForm = useCallback(() => {
    setForm({ ...DEFAULT_FORM, trainer: trainers[0]?.id || "" });
  }, [trainers]);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    try {
      const res = await fetch("/api/schedules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, id: editingItem?.id || undefined }),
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
      const res = await fetch(`/api/schedules?id=${id}`, { method: "DELETE" });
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

  const getBlockColor = (filiere: string) => MODULE_COLORS[filiere] || "bg-slate-500/10 text-slate-600 border-border";

  const dailySchedules = useMemo(() =>
    schedules.filter(s => s.day === activeDay).sort((a, b) => a.start_time.localeCompare(b.start_time)),
    [schedules, activeDay]
  );

  const dayCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    DAYS.forEach(day => { counts[day] = schedules.filter(s => s.day === day).length; });
    return counts;
  }, [schedules]);

  const calendarGridData = useMemo(() => {
    const grid: Record<string, Record<string, any[]>> = {};
    DAYS.forEach(day => {
      grid[day] = {};
      TIME_SLOTS.forEach(slot => { grid[day][slot.start] = []; });
    });
    schedules.forEach(item => {
      if (grid[item.day]?.[item.start_time]) grid[item.day][item.start_time].push(item);
    });
    return grid;
  }, [schedules]);

  const exportCSV = () => {
    const headers = ["Centre", "Filière", "Groupe", "Module", "Formateur", "Salle", "Jour", "Début", "Fin"];
    const rows = schedules.map(s => [s.center, s.filiere, s.group, s.module, s.trainer, s.room, s.day, s.start_time, s.end_time]);
    const csvContent = "data:text/csv;charset=utf-8,\uFEFF" + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `emploi_du_temps_${selectedFiliere || "global"}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return {
    schedules, loading, isPending, viewMode, setViewMode,
    selectedCenter, setSelectedCenter, selectedFiliere, setSelectedFiliere,
    selectedTrainer, setSelectedTrainer, groupInput, setGroupInput,
    handleGroupChange, activeDay, setActiveDay,
    createOpen, setCreateOpen, editingItem, setEditingItem, formLoading, setFormLoading,
    form, setForm, loadSchedules, handleCreateSubmit, handleEditClick,
    handleDeleteClick, resetForm, exportCSV,
    dailySchedules, dayCounts, calendarGridData, getBlockColor,
  };
}
