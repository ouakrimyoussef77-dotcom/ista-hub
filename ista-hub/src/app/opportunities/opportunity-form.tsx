"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";

interface OpportunityFormProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  title: string;
  description: string;
  form: {
    title: string; description: string; type: string; company: string;
    location: string; applyUrl: string; status: string; deadline: string;
  };
  setForm: (f: any) => void;
  onSubmit: (e: React.FormEvent) => void;
  isEdit?: boolean;
}

export function OpportunityForm({ open, onOpenChange, title, description, form, setForm, onSubmit, isEdit }: OpportunityFormProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md border-border bg-surface text-foreground rounded-[24px]">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className="text-text-muted">{description}</DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4 pt-2">
          <div className="space-y-1">
            <Label htmlFor={isEdit ? "editOppTitle" : "oppTitle"} className="text-xs text-text-secondary font-bold uppercase">Titre du poste / Offre</Label>
            <Input id={isEdit ? "editOppTitle" : "oppTitle"} className="bg-background border-border text-foreground text-xs h-9" placeholder="Développeur Web Stagiaire" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor={isEdit ? "editOppType" : "oppType"} className="text-xs text-text-secondary font-bold uppercase">Type</Label>
              <select id={isEdit ? "editOppType" : "oppType"} className="w-full h-9 rounded-lg border border-border bg-background text-foreground text-xs px-3 focus:outline-none focus:ring-2 focus:ring-sky-400 cursor-pointer" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option value="internship">Stage</option>
                <option value="job">Offre d&apos;Emploi</option>
                <option value="scholarship">Bourse d&apos;Études</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label htmlFor={isEdit ? "editCompany" : "company"} className="text-xs text-text-secondary font-bold uppercase">Entreprise</Label>
              <Input id={isEdit ? "editCompany" : "company"} className="bg-background border-border text-foreground text-xs h-9" placeholder="Microsoft Maroc" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor={isEdit ? "editOppLocation" : "oppLocation"} className="text-xs text-text-secondary font-bold uppercase">Lieu</Label>
              <Input id={isEdit ? "editOppLocation" : "oppLocation"} className="bg-background border-border text-foreground text-xs h-9" placeholder="Tanger / Hybride" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label htmlFor={isEdit ? "editDeadline" : "deadline"} className="text-xs text-text-secondary font-bold uppercase">Date Limite</Label>
              <Input id={isEdit ? "editDeadline" : "deadline"} type="date" className="bg-background border-border text-foreground text-xs h-9 cursor-pointer" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor={isEdit ? "editApplyUrl" : "applyUrl"} className="text-xs text-text-secondary font-bold uppercase">Lien pour postuler (URL)</Label>
            <Input id={isEdit ? "editApplyUrl" : "applyUrl"} className="bg-background border-border text-foreground text-xs h-9" placeholder="https://example.com/apply" value={form.applyUrl} onChange={(e) => setForm({ ...form, applyUrl: e.target.value })} />
          </div>

          <div className="space-y-1">
            <Label htmlFor={isEdit ? "editOppDescription" : "oppDescription"} className="text-xs text-text-secondary font-bold uppercase">Description / Profil Recherché</Label>
            <textarea id={isEdit ? "editOppDescription" : "oppDescription"} className="w-full bg-background border border-border rounded-lg text-foreground text-xs p-3.5 focus:outline-none focus:ring-2 focus:ring-sky-400 min-h-[80px]" placeholder="Spécifiez les prérequis..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>

          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)} className="border-border text-text-muted hover:text-foreground">Annuler</Button>
            <Button type="submit" size="sm" className="font-bold">{isEdit ? "Enregistrer" : "Publier"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
