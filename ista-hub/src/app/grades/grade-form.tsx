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
import { MODULES } from "./use-grades";

interface GradeFormProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  editingGrade: any | null;
  form: { module: string; cc1: string; cc2: string; exam: string; remark: string };
  setForm: (f: any) => void;
  formLoading: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export function GradeForm({ open, onOpenChange, editingGrade, form, setForm, formLoading, onSubmit }: GradeFormProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md border-border bg-surface text-foreground rounded-[24px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold text-foreground">
            {editingGrade ? "Modifier les notes" : "Enregistrer les notes"}
          </DialogTitle>
          <DialogDescription className="text-text-secondary text-xs font-medium">
            Veuillez saisir les notes sur 20. La moyenne générale sera calculée automatiquement.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4 pt-2">
          <div className="space-y-1">
            <Label htmlFor="gradeModule" className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Module pédagogique</Label>
            <select
              id="gradeModule"
              className="w-full h-9 rounded-lg border border-border bg-surface text-xs px-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500 cursor-pointer"
              value={form.module}
              onChange={(e) => setForm({ ...form, module: e.target.value })}
              disabled={!!editingGrade}
            >
              {MODULES.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1">
              <Label htmlFor="cc1" className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Note CC1</Label>
              <Input id="cc1" type="number" step="0.25" min="0" max="20" placeholder="Ex: 14" className="h-9 text-xs border-border" value={form.cc1} onChange={(e) => setForm({ ...form, cc1: e.target.value })} required />
            </div>
            <div className="space-y-1">
              <Label htmlFor="cc2" className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Note CC2</Label>
              <Input id="cc2" type="number" step="0.25" min="0" max="20" placeholder="Ex: 15.5" className="h-9 text-xs border-border" value={form.cc2} onChange={(e) => setForm({ ...form, cc2: e.target.value })} required />
            </div>
            <div className="space-y-1">
              <Label htmlFor="exam" className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Examen</Label>
              <Input id="exam" type="number" step="0.25" min="0" max="20" placeholder="Ex: 12.75" className="h-9 text-xs border-border" value={form.exam} onChange={(e) => setForm({ ...form, exam: e.target.value })} required />
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="remark" className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Appréciation / Remarque</Label>
            <Input id="remark" className="h-9 text-xs border-border" placeholder="Ex: Bon travail, à encourager..." value={form.remark} onChange={(e) => setForm({ ...form, remark: e.target.value })} />
          </div>

          <DialogFooter className="pt-4 border-t border-border mt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)} className="border-border text-text-secondary hover:bg-surface rounded-xl font-semibold text-xs cursor-pointer h-9 px-4">
              Annuler
            </Button>
            <Button type="submit" size="sm" disabled={formLoading} className="font-bold text-xs rounded-xl cursor-pointer h-9 px-4">
              {formLoading ? <><Loader2 className="w-3 h-3 mr-1.5 animate-spin" />Sauvegarde...</> : "Enregistrer"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
