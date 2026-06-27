"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

interface EventFormProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  title: string;
  description: string;
  form: {
    title: string;
    description: string;
    location: string;
    imageUrl: string;
    eventDate: string;
    category: string;
  };
  setForm: (f: any) => void;
  onSubmit: (e: React.FormEvent) => void;
  isEdit?: boolean;
}

export function EventForm({ open, onOpenChange, title, description: desc, form, setForm, onSubmit, isEdit }: EventFormProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md border-border bg-surface text-foreground rounded-[24px]">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className="text-text-muted">{desc}</DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4 pt-2">
          <div className="space-y-1">
            <Label htmlFor={isEdit ? "editTitle" : "title"} className="text-xs text-text-secondary font-bold uppercase">Titre de l&apos;événement</Label>
            <Input
              id={isEdit ? "editTitle" : "title"}
              className="bg-background border-border text-foreground text-xs h-9"
              placeholder="Hackathon OFPPT 2026"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor={isEdit ? "editCategory" : "category"} className="text-xs text-text-secondary font-bold uppercase">Catégorie</Label>
              <select
                id={isEdit ? "editCategory" : "category"}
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
              <Label htmlFor={isEdit ? "editEventDate" : "eventDate"} className="text-xs text-text-secondary font-bold uppercase">Date de l&apos;événement</Label>
              <Input
                id={isEdit ? "editEventDate" : "eventDate"}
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
              <Label htmlFor={isEdit ? "editLocation" : "location"} className="text-xs text-text-secondary font-bold uppercase">Lieu / Salle</Label>
              <Input
                id={isEdit ? "editLocation" : "location"}
                className="bg-background border-border text-foreground text-xs h-9"
                placeholder="Grand Amphithéâtre"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor={isEdit ? "editImageUrl" : "imageUrl"} className="text-xs text-text-secondary font-bold uppercase">Image (URL)</Label>
              <Input
                id={isEdit ? "editImageUrl" : "imageUrl"}
                className="bg-background border-border text-foreground text-xs h-9"
                placeholder="https://example.com/image.jpg"
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor={isEdit ? "editDescription" : "description"} className="text-xs text-text-secondary font-bold uppercase">Description</Label>
            <textarea
              id={isEdit ? "editDescription" : "description"}
              className="w-full bg-background border border-border rounded-lg text-foreground text-xs p-3.5 focus:outline-none focus:ring-2 focus:ring-sky-400 min-h-[80px]"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)} className="border-border text-text-muted hover:text-foreground">
              Annuler
            </Button>
            <Button type="submit" size="sm" className="font-bold">{isEdit ? "Enregistrer" : "Créer"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
