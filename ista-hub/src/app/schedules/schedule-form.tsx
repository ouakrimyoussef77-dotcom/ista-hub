"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import type { Profile } from "@/services/profilesService";
import { DAYS } from "./use-schedules";

interface ScheduleFormProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  editingItem: any | null;
  form: {
    center: string;
    filiere: string;
    group: string;
    module: string;
    trainer: string;
    room: string;
    day: string;
    start_time: string;
    end_time: string;
  };
  setForm: (f: any) => void;
  formLoading: boolean;
  onSubmit: (e: React.FormEvent) => void;
  trainers: Profile[];
}

export function ScheduleForm({ open, onOpenChange, editingItem, form, setForm, formLoading, onSubmit, trainers }: ScheduleFormProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md border-border bg-surface text-foreground rounded-[24px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold text-foreground">
            {editingItem ? "Modifier le cours" : "Ajouter un cours"}
          </DialogTitle>
          <DialogDescription className="text-text-secondary text-xs font-medium">
            Veuillez saisir les coordonnées du créneau horaire. Le système validera les conflits.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4 pt-2">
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

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="group" className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Groupe</Label>
              <Input id="group" className="h-9 text-xs border-border" placeholder="DEV102" value={form.group} onChange={(e) => setForm({ ...form, group: e.target.value })} required />
            </div>
            <div className="space-y-1">
              <Label htmlFor="module" className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Nom du Module</Label>
              <Input id="module" className="h-9 text-xs border-border" placeholder="Bases de données" value={form.module} onChange={(e) => setForm({ ...form, module: e.target.value })} required />
            </div>
          </div>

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
              <Input id="room" className="h-9 text-xs border-border" placeholder="Ex: 5, Lab 1..." value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })} required />
            </div>
          </div>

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
            <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)} className="border-slate-250 text-text-secondary hover:bg-surface rounded-xl font-semibold text-xs cursor-pointer h-9 px-4">
              Annuler
            </Button>
            <Button type="submit" size="sm" disabled={formLoading} className="font-bold text-xs rounded-xl cursor-pointer h-9 px-4">
              {formLoading ? (
                <><Loader2 className="w-3 h-3 mr-1.5 animate-spin" />Sauvegarde...</>
              ) : "Enregistrer"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
