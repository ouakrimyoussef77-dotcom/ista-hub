"use client";

import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { resourcesService, ResourceWithProfile } from "@/services/resourcesService";
import {
  Search,
  FileText,
  Download,
  Plus,
  Trash2,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { motion } from "framer-motion";
import { PageHeader } from "@/components/ui/page-header";

interface ResourcesClientProps {
  initialResources: ResourceWithProfile[];
}

export default function ResourcesClient({ initialResources }: ResourcesClientProps) {
  const { profile, user } = useAuth();
  const supabase = createClient();
  const [resources, setResources] = useState<ResourceWithProfile[]>(initialResources);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [loading, setLoading] = useState(false);

  // Dialog State
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "Cours",
    fileUrl: "",
  });

  const searchRef = useRef(search);
  const categoryFilterRef = useRef(categoryFilter);

  const loadResources = () => {
    const s = searchRef.current;
    const cf = categoryFilterRef.current;
    setLoading(true);
    resourcesService.list(supabase, {
      search: s || undefined,
      category: cf || undefined,
    }).then(setResources).catch((err: unknown) => {
      toast.error("Erreur de chargement: " + (err as Error).message);
    }).finally(() => setLoading(false));
  };

  const loadResourcesRef = useRef(loadResources);

  useEffect(() => {
    searchRef.current = search;
    categoryFilterRef.current = categoryFilter;
    loadResourcesRef.current = loadResources;
  });

  useEffect(() => {
    loadResourcesRef.current();
  }, [categoryFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadResources();
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.fileUrl.trim()) return;

    try {
      await resourcesService.create(supabase, {
        title: form.title,
        description: form.description || null,
        category: form.category || null,
        file_url: form.fileUrl,
        uploaded_by: user?.id || null,
      });
      toast.success("Ressource ajoutée avec succès !");
      setCreateOpen(false);
      setForm({ title: "", description: "", category: "Cours", fileUrl: "" });
      loadResources();
    } catch (err: unknown) {
      toast.error("Erreur d'ajout: " + (err as Error).message);
    }
  };

  const handleDeleteClick = async (id: number) => {
    if (!window.confirm("Voulez-vous supprimer cette ressource de la médiathèque ?")) return;
    try {
      await resourcesService.delete(supabase, id);
      toast.success("Ressource supprimée.");
      loadResources();
    } catch (err: unknown) {
      toast.error("Erreur de suppression: " + (err as Error).message);
    }
  };

  const isUploader = profile?.role === "admin" || profile?.role === "trainer";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Médiathèque & Ressources"
        description="Accédez à la bibliothèque partagée, téléchargez des guides, supports de cours et examens."
        actions={
          isUploader && (
            <Button onClick={() => setCreateOpen(true)} size="sm" className="font-bold select-none cursor-pointer">
              <Plus size={16} className="mr-1.5" /> Ajouter un document
            </Button>
          )
        }
      />

      {/* Filters bar */}
      <div className="bg-surface/85 border border-border p-4 rounded-2xl flex flex-col sm:flex-row gap-4 items-center justify-between shadow-sm backdrop-blur-md">
        <form onSubmit={handleSearchSubmit} className="flex gap-2 max-w-sm w-full">
          <div className="relative w-full">
            <Search className="absolute left-3 top-2.5 text-text-muted w-4 h-4" />
            <Input
              placeholder="Rechercher par titre, description..."
              className="pl-9 h-9 text-xs"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button type="submit" size="sm" className="h-9 font-bold text-xs">Rechercher</Button>
        </form>

        <div className="flex gap-3 items-center w-full sm:w-auto justify-end">
          <select
            className="h-9 rounded-lg border border-border bg-surface text-xs px-3 focus:outline-none focus:ring-2 focus:ring-sky-400 cursor-pointer w-full sm:w-48"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="">Toutes les catégories</option>
            <option value="Cours">Cours & Supports</option>
            <option value="Examens">Sujets d{`'`}Examens</option>
            <option value="Outils">Outils & Logiciels</option>
            <option value="Autres">Documents Utiles</option>
          </select>
        </div>
      </div>

      {/* Table list */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="bg-surface/90 border border-border rounded-[24px] overflow-hidden shadow-sm backdrop-blur-md"
      >
        <div className="overflow-x-auto w-full">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 text-text-secondary">
              <Loader2 className="w-8 h-8 animate-spin text-sky-500 mb-2" />
              <p className="text-xs font-semibold select-none">Chargement...</p>
            </div>
          ) : resources.length === 0 ? (
            <div className="text-center py-16 text-text-secondary text-sm font-semibold select-none">
              Aucune ressource disponible.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border text-[10px] text-text-muted uppercase tracking-widest font-extrabold bg-surface select-none">
                  <th className="py-4 px-6">Document</th>
                  <th className="py-4 px-6">Catégorie</th>
                  <th className="py-4 px-6">Description</th>
                  <th className="py-4 px-6">Ajouté par</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-xs">
                {resources.map((r) => (
                  <tr key={r.id} className="hover:bg-surface/50 transition-colors">
                    <td className="py-4 px-6 font-bold text-foreground">
                      <div className="flex items-center gap-2.5">
                        <FileText size={16} className="text-sky-500 shrink-0" />
                        {r.title}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-lg border border-indigo-400/20 text-indigo-500 bg-indigo-500/10">
                        {r.category || "Autres"}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-text-secondary font-medium max-w-xs truncate">
                      {r.description || "Aucune description."}
                    </td>
                    <td className="py-4 px-6 text-text-secondary font-semibold">
                      {r.profiles ? r.profiles.full_name : "Chargement..."}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {r.file_url && (
                          <a href={r.file_url} target="_blank" rel="noopener noreferrer">
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-8 w-8 p-0 cursor-pointer border-border"
                            >
                              <Download className="w-3.5 h-3.5 text-sky-500" />
                            </Button>
                          </a>
                        )}
                        {isUploader && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 w-8 p-0 cursor-pointer border-border hover:border-red-200"
                            onClick={() => handleDeleteClick(r.id)}
                          >
                            <Trash2 className="w-3.5 h-3.5 text-red-500" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </motion.div>

      {/* Create Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-md border-border bg-surface text-foreground rounded-[24px]">
          <DialogHeader>
            <DialogTitle>Ajouter une Ressource</DialogTitle>
            <DialogDescription className="text-text-muted">
              Renseignez les détails du fichier à ajouter à la médiathèque.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateSubmit} className="space-y-4 pt-2">
            <div className="space-y-1">
              <Label htmlFor="resTitle" className="text-xs text-text-secondary font-bold uppercase">Titre du document</Label>
              <Input
                id="resTitle"
                className="bg-background border-border text-foreground text-xs h-9"
                placeholder="Support Cours Next.js 15"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="resCategory" className="text-xs text-text-secondary font-bold uppercase">Catégorie</Label>
                <select
                  id="resCategory"
                  className="w-full h-9 rounded-lg border border-border bg-background text-foreground text-xs px-3 focus:outline-none focus:ring-2 focus:ring-sky-400 cursor-pointer"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  <option value="Cours">Cours & Supports</option>
                  <option value="Examens">Sujets d{`'`}Examens</option>
                  <option value="Outils">Outils & Logiciels</option>
                  <option value="Autres">Documents Utiles</option>
                </select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="fileUrl" className="text-xs text-text-secondary font-bold uppercase">Lien du document (URL)</Label>
                <Input
                  id="fileUrl"
                  className="bg-background border-border text-foreground text-xs h-9"
                  placeholder="https://example.com/file.pdf"
                  value={form.fileUrl}
                  onChange={(e) => setForm({ ...form, fileUrl: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="resDescription" className="text-xs text-text-secondary font-bold uppercase">Description</Label>
              <textarea
                id="resDescription"
                className="w-full bg-background border border-border rounded-lg text-foreground text-xs p-3.5 focus:outline-none focus:ring-2 focus:ring-sky-400 min-h-[80px]"
                placeholder="Spécifiez de quoi parle le document..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setCreateOpen(false)} className="border-border text-text-muted hover:text-foreground">
                Annuler
              </Button>
              <Button type="submit" size="sm" className="font-bold">
                Ajouter
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
