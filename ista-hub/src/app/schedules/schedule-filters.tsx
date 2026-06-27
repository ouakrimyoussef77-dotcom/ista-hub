"use client";

import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Profile } from "@/services/profilesService";

interface ScheduleFiltersProps {
  selectedCenter: string;
  setSelectedCenter: (v: string) => void;
  selectedFiliere: string;
  setSelectedFiliere: (v: string) => void;
  groupInput: string;
  handleGroupChange: (v: string) => void;
  selectedTrainer: string;
  setSelectedTrainer: (v: string) => void;
  viewMode: "calendar" | "daily" | "list";
  setViewMode: (v: "calendar" | "daily" | "list") => void;
  profile: Profile | null;
  isTrainer: boolean;
  trainers: Profile[];
}

export function ScheduleFilters({
  selectedCenter, setSelectedCenter,
  selectedFiliere, setSelectedFiliere,
  groupInput, handleGroupChange,
  selectedTrainer, setSelectedTrainer,
  viewMode, setViewMode,
  profile, isTrainer, trainers,
}: ScheduleFiltersProps) {
  return (
    <div className="bg-surface border border-border p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center justify-between shadow-sm no-print select-none">
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 w-full">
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

        <div className="space-y-1">
          <Label className="text-[10px] font-bold text-text-muted uppercase tracking-wider">Groupe</Label>
          <Input
            placeholder="Ex: DEV201..."
            className="h-9 text-xs border-border focus-visible:ring-sky-550"
            value={groupInput}
            onChange={(e) => handleGroupChange(e.target.value)}
          />
        </div>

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
  );
}
