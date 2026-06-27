"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";

interface ProfileFormProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  form: {
    fullName: string; city: string; center: string; specialization: string; department: string; bio: string;
  };
  setForm: (f: any) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function ProfileForm({ open, onOpenChange, form, setForm, onSubmit }: ProfileFormProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md border-border bg-surface text-foreground rounded-[24px]">
        <DialogHeader>
          <DialogTitle>Modifier le Profil</DialogTitle>
          <DialogDescription className="text-text-muted">Mettez à jour les informations de cet utilisateur.</DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4 pt-2">
          <div className="space-y-1">
            <Label htmlFor="fullName" className="text-xs text-text-secondary font-bold uppercase">Nom Complet</Label>
            <Input id="fullName" className="bg-background border-border text-foreground text-xs h-9" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="city" className="text-xs text-text-secondary font-bold uppercase">Ville</Label>
              <Input id="city" className="bg-background border-border text-foreground text-xs h-9" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="department" className="text-xs text-text-secondary font-bold uppercase">Département</Label>
              <Input id="department" className="bg-background border-border text-foreground text-xs h-9" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="center" className="text-xs text-text-secondary font-bold uppercase">Centre</Label>
              <Input id="center" className="bg-background border-border text-foreground text-xs h-9" value={form.center} onChange={(e) => setForm({ ...form, center: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="specialization" className="text-xs text-text-secondary font-bold uppercase">Spécialisation</Label>
              <Input id="specialization" className="bg-background border-border text-foreground text-xs h-9" value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} />
            </div>
          </div>
          <div className="space-y-1">
            <Label htmlFor="bio" className="text-xs text-text-secondary font-bold uppercase">Biographie</Label>
            <textarea id="bio" className="w-full bg-background border border-border rounded-lg text-foreground text-xs p-3.5 focus:outline-none focus:ring-2 focus:ring-sky-400 min-h-[80px]" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
          </div>
          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)} className="border-border text-text-muted hover:text-foreground">Annuler</Button>
            <Button type="submit" size="sm" className="font-bold">Enregistrer</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
