"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { opportunitiesService, Opportunity } from "@/services/opportunitiesService";
import {
  Search,
  MapPin,
  Calendar,
  Plus,
  Trash2,
  Loader2,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

interface OpportunitiesClientProps {
  initialOpportunities: Opportunity[];
}

export default function OpportunitiesClient({ initialOpportunities }: OpportunitiesClientProps) {
  const { profile } = useAuth();
  const supabase = createClient();
  const [opportunities, setOpportunities] = useState<Opportunity[]>(initialOpportunities);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [loading, setLoading] = useState(false);

  // Modal Dialogs
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [selectedOpp, setSelectedOpp] = useState<Opportunity | null>(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    type: "internship",
    company: "",
    location: "",
    applyUrl: "",
    status: "active",
    deadline: "",
  });

  const loadOpportunities = useCallback(async () => {
    setLoading(true);
    try {
      const data = await opportunitiesService.list(supabase, {
        search: search || undefined,
        type: typeFilter || undefined,
      });
      setOpportunities(data);
    } catch (err: unknown) {
      toast.error("Erreur de chargement: " + (err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [search, supabase, typeFilter]);

  useEffect(() => {
    Promise.resolve().then(() => {
      loadOpportunities();
    });
  }, [loadOpportunities]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadOpportunities();
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;

    try {
      await opportunitiesService.create(supabase, {
        title: form.title,
        description: form.description || null,
        type: form.type,
        company: form.company || null,
        location: form.location || null,
        apply_url: form.applyUrl || null,
        status: form.status || "active",
        deadline: form.deadline ? new Date(form.deadline).toISOString() : null,
      });
      toast.success("Opportunité publiée !");
      setCreateOpen(false);
      setForm({ title: "", description: "", type: "internship", company: "", location: "", applyUrl: "", status: "active", deadline: "" });
      loadOpportunities();
    } catch (err: unknown) {
      toast.error("Erreur de publication: " + (err as Error).message);
    }
  };

  const handleEditClick = (opp: Opportunity) => {
    setSelectedOpp(opp);
    setForm({
      title: opp.title,
      description: opp.description || "",
      type: opp.type,
      company: opp.company || "",
      location: opp.location || "",
      applyUrl: opp.apply_url || "",
      status: opp.status || "active",
      deadline: opp.deadline ? new Date(opp.deadline).toISOString().split("T")[0] : "",
    });
    setEditOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOpp || !form.title.trim()) return;

    try {
      await opportunitiesService.update(supabase, selectedOpp.id, {
        title: form.title,
        description: form.description || null,
        type: form.type,
        company: form.company || null,
        location: form.location || null,
        apply_url: form.applyUrl || null,
        status: form.status || "active",
        deadline: form.deadline ? new Date(form.deadline).toISOString() : null,
      });
      toast.success("Opportunité mise à jour !");
      setEditOpen(false);
      setSelectedOpp(null);
      setForm({ title: "", description: "", type: "internship", company: "", location: "", applyUrl: "", status: "active", deadline: "" });
      loadOpportunities();
    } catch (err: unknown) {
      toast.error("Erreur de modification: " + (err as Error).message);
    }
  };

  const handleDeleteClick = async (id: number) => {
    if (!window.confirm("Voulez-vous supprimer cette opportunité ?")) return;
    try {
      await opportunitiesService.delete(supabase, id);
      toast.success("Opportunité supprimée.");
      loadOpportunities();
    } catch (err: unknown) {
      toast.error("Erreur de suppression: " + (err as Error).message);
    }
  };

  const isEditor = profile?.role === "admin" || profile?.role === "trainer";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Portail des Opportunités
          </h1>
<p className="text-slate-500 dark:text-slate-400 text-sm mt-1 font-medium">
            Découvrez des stages, des bourses d{`'`}études et des offres d{`'`}emploi destinées aux stagiaires de l{`'`}ISTA.
          </p>
        </div>
        {isEditor && (
          <Button onClick={() => setCreateOpen(true)} size="sm" className="font-bold select-none cursor-pointer">
            <Plus size={16} className="mr-1.5" /> Publier une Offre
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white/85 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-850 p-4 rounded-2xl flex flex-col sm:flex-row gap-4 items-center justify-between shadow-sm backdrop-blur-md">
        <form onSubmit={handleSearchSubmit} className="flex gap-2 max-w-sm w-full">
          <div className="relative w-full">
            <Search className="absolute left-3 top-2.5 text-slate-400 w-4 h-4" />
            <Input
              placeholder="Rechercher par titre, entreprise..."
              className="pl-9 h-9 text-xs"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button type="submit" size="sm" className="h-9 font-bold text-xs">Rechercher</Button>
        </form>

        <div className="flex gap-3 items-center w-full sm:w-auto justify-end">
          <select
            className="h-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-xs px-3 focus:outline-none focus:ring-2 focus:ring-sky-400 cursor-pointer w-full sm:w-48"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="">Tous les Types</option>
            <option value="internship">Stages</option>
            <option value="job">Offre d{`'`}Emploi</option>
            <option value="scholarship">Bourse d{`'`}Études</option>
          </select>
        </div>
      </div>

      {/* Grid list */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 text-slate-400">
          <Loader2 className="w-8 h-8 animate-spin text-sky-500 mb-2" />
          <p className="text-xs font-semibold">Chargement des offres...</p>
        </div>
      ) : opportunities.length === 0 ? (
        <div className="text-center py-16 text-slate-500 text-sm font-semibold select-none">
          Aucune opportunité trouvée.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {opportunities.map((o) => (
            <div
              key={o.id}
              className="bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-850 rounded-[28px] p-6 shadow-sm flex flex-col justify-between backdrop-blur-md group hover:-translate-y-1 hover:border-slate-350 dark:hover:border-slate-750 transition-all duration-300 relative overflow-hidden"
            >
              <div>
                <div className="flex justify-between items-start gap-3">
                  <Badge
                    variant="secondary"
                    className="text-[9px] font-bold px-2 py-0.5 rounded-lg capitalize border border-sky-400/20 text-sky-650 dark:text-sky-450 bg-sky-500/10"
                  >
                    {o.type === "internship" ? "Stage" : o.type === "job" ? "Emploi" : "Bourse"}
                  </Badge>

                  {isEditor && (
                    <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 w-8 p-0 cursor-pointer border-slate-200"
                        onClick={() => handleEditClick(o)}
                      >
                        <span className="text-sky-500 text-xs">✏️</span>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 w-8 p-0 cursor-pointer border-slate-200 hover:border-red-200"
                        onClick={() => handleDeleteClick(o.id)}
                      >
                        <Trash2 className="w-3.5 h-3.5 text-red-500" />
                      </Button>
                    </div>
                  )}
                </div>

                <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-4">{o.title}</h3>
                <p className="text-xs text-indigo-500 font-extrabold mt-1">{o.company || "Entreprise Partenaire"}</p>

                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 font-medium leading-relaxed min-h-[40px] line-clamp-3">
                  {o.description || "Aucune description de l'offre."}
                </p>

                <div className="mt-4 space-y-2 border-t border-slate-100 dark:border-slate-850/60 pt-3 text-xs font-semibold text-slate-650 dark:text-slate-350">
                  <p className="flex items-center gap-2">
                    <MapPin size={14} className="text-slate-400" />
                    {o.location || "Distance / Tanger"}
                  </p>
                  {o.deadline && (
                    <p className="flex items-center gap-2">
                      <Calendar size={14} className="text-slate-400" />
                      Limite: {new Date(o.deadline).toLocaleDateString("fr-FR")}
                    </p>
                  )}
                </div>
              </div>

              {o.apply_url && (
                <div className="pt-4 mt-6 border-t border-slate-100 dark:border-slate-850/60 flex justify-end">
                  <a href={o.apply_url} target="_blank" rel="noopener noreferrer">
                    <Button size="sm" className="h-8 text-xs font-bold select-none cursor-pointer">
                      Postuler <ExternalLink size={12} className="ml-1.5" />
                    </Button>
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Create Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-md border-white/10 bg-slate-900 text-white rounded-[24px]">
          <DialogHeader>
            <DialogTitle>Publier une Opportunité</DialogTitle>
            <DialogDescription className="text-slate-400">
              Remplissez les détails pour partager un stage, bourse, ou emploi.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateSubmit} className="space-y-4 pt-2">
            <div className="space-y-1">
              <Label htmlFor="oppTitle" className="text-xs text-slate-300 font-bold uppercase">Titre du poste / Offre</Label>
              <Input
                id="oppTitle"
                className="bg-slate-950 border-white/10 text-white text-xs h-9"
                placeholder="Développeur Web Stagiaire"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="oppType" className="text-xs text-slate-300 font-bold uppercase">Type</Label>
                <select
                  id="oppType"
                  className="w-full h-9 rounded-lg border border-white/10 bg-slate-950 text-white text-xs px-3 focus:outline-none focus:ring-2 focus:ring-sky-400 cursor-pointer"
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                >
                  <option value="internship">Stage</option>
                  <option value="job">Offre d{`'`}Emploi</option>
                  <option value="scholarship">Bourse d{`'`}Études</option>
                </select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="company" className="text-xs text-slate-300 font-bold uppercase">Entreprise</Label>
                <Input
                  id="company"
                  className="bg-slate-950 border-white/10 text-white text-xs h-9"
                  placeholder="Microsoft Maroc"
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="oppLocation" className="text-xs text-slate-300 font-bold uppercase">Lieu</Label>
                <Input
                  id="oppLocation"
                  className="bg-slate-950 border-white/10 text-white text-xs h-9"
                  placeholder="Tanger / Hybride"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="deadline" className="text-xs text-slate-300 font-bold uppercase">Date Limite</Label>
                <Input
                  id="deadline"
                  type="date"
                  className="bg-slate-950 border-white/10 text-white text-xs h-9 cursor-pointer"
                  value={form.deadline}
                  onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="applyUrl" className="text-xs text-slate-300 font-bold uppercase">Lien pour postuler (URL)</Label>
              <Input
                id="applyUrl"
                className="bg-slate-950 border-white/10 text-white text-xs h-9"
                placeholder="https://example.com/apply"
                value={form.applyUrl}
                onChange={(e) => setForm({ ...form, applyUrl: e.target.value })}
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="oppDescription" className="text-xs text-slate-300 font-bold uppercase">Description / Profil Recherché</Label>
              <textarea
                id="oppDescription"
                className="w-full bg-slate-950 border border-white/10 rounded-lg text-white text-xs p-3.5 focus:outline-none focus:ring-2 focus:ring-sky-400 min-h-[80px]"
                placeholder="Spécifiez les prérequis, compétences techniques attendues, et modalités..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setCreateOpen(false)} className="border-white/15 text-slate-400 hover:text-white">
                Annuler
              </Button>
              <Button type="submit" size="sm" className="font-bold">
                Publier
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-md border-white/10 bg-slate-900 text-white rounded-[24px]">
          <DialogHeader>
            <DialogTitle>Modifier l{`'`}Opportunité</DialogTitle>
            <DialogDescription className="text-slate-400">
              Mettez à jour les informations de cette offre.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleEditSubmit} className="space-y-4 pt-2">
            <div className="space-y-1">
              <Label htmlFor="editOppTitle" className="text-xs text-slate-300 font-bold uppercase">Titre du poste / Offre</Label>
              <Input
                id="editOppTitle"
                className="bg-slate-950 border-white/10 text-white text-xs h-9"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="editOppType" className="text-xs text-slate-300 font-bold uppercase">Type</Label>
                <select
                  id="editOppType"
                  className="w-full h-9 rounded-lg border border-white/10 bg-slate-950 text-white text-xs px-3 focus:outline-none focus:ring-2 focus:ring-sky-400 cursor-pointer"
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                >
                  <option value="internship">Stage</option>
                  <option value="job">Offre d{`'`}Emploi</option>
                  <option value="scholarship">Bourse d{`'`}Études</option>
                </select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="editCompany" className="text-xs text-slate-300 font-bold uppercase">Entreprise</Label>
                <Input
                  id="editCompany"
                  className="bg-slate-950 border-white/10 text-white text-xs h-9"
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="editOppLocation" className="text-xs text-slate-300 font-bold uppercase">Lieu</Label>
                <Input
                  id="editOppLocation"
                  className="bg-slate-950 border-white/10 text-white text-xs h-9"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="editDeadline" className="text-xs text-slate-300 font-bold uppercase">Date Limite</Label>
                <Input
                  id="editDeadline"
                  type="date"
                  className="bg-slate-950 border-white/10 text-white text-xs h-9 cursor-pointer"
                  value={form.deadline}
                  onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="editApplyUrl" className="text-xs text-slate-300 font-bold uppercase">Lien pour postuler (URL)</Label>
              <Input
                id="editApplyUrl"
                className="bg-slate-950 border-white/10 text-white text-xs h-9"
                value={form.applyUrl}
                onChange={(e) => setForm({ ...form, applyUrl: e.target.value })}
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="editOppDescription" className="text-xs text-slate-300 font-bold uppercase">Description / Profil Recherché</Label>
              <textarea
                id="editOppDescription"
                className="w-full bg-slate-950 border border-white/10 rounded-lg text-white text-xs p-3.5 focus:outline-none focus:ring-2 focus:ring-sky-400 min-h-[80px]"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setEditOpen(false)} className="border-white/15 text-slate-400 hover:text-white">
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