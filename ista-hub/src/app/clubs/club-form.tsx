"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";

interface ClubFormProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  title: string;
  description: string;
  form: { name: string; description: string; logoUrl: string };
  setForm: (f: any) => void;
  onSubmit: (e: React.FormEvent) => void;
  submitLabel: string;
}

export function ClubForm({ open, onOpenChange, title, description, form, setForm, onSubmit, submitLabel }: ClubFormProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md border-border bg-surface text-foreground rounded-[24px]">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className="text-text-muted">{description}</DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4 pt-2">
          <div className="space-y-1">
            <Label htmlFor="clubName" className="text-xs text-text-secondary font-bold uppercase">Nom du Club</Label>
            <Input id="clubName" className="bg-background border-border text-foreground text-xs h-9" placeholder="Club d'Innovation Digitale" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div className="space-y-1">
            <Label htmlFor="clubLogoUrl" className="text-xs text-text-secondary font-bold uppercase">Lien du Logo (URL)</Label>
            <Input id="clubLogoUrl" className="bg-background border-border text-foreground text-xs h-9" placeholder="https://example.com/logo.png" value={form.logoUrl} onChange={(e) => setForm({ ...form, logoUrl: e.target.value })} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="clubDescription" className="text-xs text-text-secondary font-bold uppercase">Description</Label>
            <textarea id="clubDescription" className="w-full bg-background border border-border rounded-lg text-foreground text-xs p-3.5 focus:outline-none focus:ring-2 focus:ring-sky-400 min-h-[100px]" placeholder="Partagez le but, les activités et les réunions de ce club..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)} className="border-border text-text-muted hover:text-foreground">Annuler</Button>
            <Button type="submit" size="sm" className="font-bold">{submitLabel}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
