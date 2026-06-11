"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { profilesService, Profile } from "@/services/profilesService";
import {
  Search,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Building,
  GraduationCap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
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

interface ProfilesClientProps {
  initialData: {
    data: Profile[];
    count: number;
    totalPages: number;
  };
}

export default function ProfilesClient({ initialData }: ProfilesClientProps) {
  const { profile: currentProfile } = useAuth();
  const supabase = createClient();
  const [profiles, setProfiles] = useState<Profile[]>(initialData.data);
  const [totalPages, setTotalPages] = useState(initialData.totalPages);
  
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  // Edit Modal State
  const [editOpen, setEditOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState<Profile | null>(null);
  const [editForm, setEditForm] = useState({
    fullName: "",
    city: "",
    center: "",
    specialization: "",
    department: "",
    bio: "",
  });

  const loadData = async (currentPage: number, searchVal: string, roleVal: string) => {
    setLoading(true);
    try {
      const res = await profilesService.list(supabase, {
        page: currentPage,
        search: searchVal || undefined,
        role: roleVal || undefined,
        limit: 10,
      });
      setProfiles(res.data);
      setTotalPages(res.totalPages);
    } catch (err: unknown) {
      toast.error("Erreur de chargement: " + (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    Promise.resolve().then(() => {
      loadData(page, search, roleFilter);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, roleFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    loadData(1, search, roleFilter);
  };

  const handleEditClick = (profile: Profile) => {
    setEditingProfile(profile);
    setEditForm({
      fullName: profile.full_name || "",
      city: profile.city || "",
      center: profile.center || "",
      specialization: profile.specialization || "",
      department: profile.department || "",
      bio: profile.bio || "",
    });
    setEditOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProfile) return;

    try {
      await profilesService.update(supabase, editingProfile.id, {
        full_name: editForm.fullName,
        city: editForm.city,
        center: editForm.center,
        specialization: editForm.specialization,
        department: editForm.department,
        bio: editForm.bio,
      });
      toast.success("Profil mis à jour avec succès !");
      setEditOpen(false);
      loadData(page, search, roleFilter);
    } catch (err: unknown) {
      toast.error("Erreur de modification: " + (err as Error).message);
    }
  };

  const handleDeleteClick = async (profileId: string) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer ce profil ?")) return;
    try {
      await profilesService.delete(supabase, profileId);
      toast.success("Profil supprimé.");
      loadData(page, search, roleFilter);
    } catch (err: unknown) {
      toast.error("Erreur de suppression: " + (err as Error).message);
    }
  };

  const isCurrentAdmin = currentProfile?.role === "admin";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Gestion des Profils"
        description="Consultez et gérez les informations des stagiaires, formateurs, et administrateurs."
      />

      {/* Filters & Search */}
      <div className="bg-surface/85 border border-border p-4 rounded-2xl flex flex-col sm:flex-row gap-4 items-center justify-between shadow-sm backdrop-blur-md">
        <form onSubmit={handleSearchSubmit} className="flex gap-2 max-w-sm w-full">
          <div className="relative w-full">
            <Search className="absolute left-3 top-2.5 text-text-muted w-4 h-4" />
            <Input
              placeholder="Rechercher par nom, email..."
              className="pl-9 h-9 text-xs"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button type="submit" size="sm" className="h-9 font-bold text-xs select-none">Rechercher</Button>
        </form>

        <div className="flex items-center gap-4 w-full sm:w-auto">
          <select
            className="h-9 rounded-lg border border-border bg-surface text-xs px-3 focus:outline-none focus:ring-2 focus:ring-sky-400 cursor-pointer w-full sm:w-40"
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Tous les Rôles</option>
            <option value="student">Stagiaire</option>
            <option value="trainer">Formateur</option>
            <option value="admin">Administrateur</option>
          </select>
        </div>
      </div>

      {/* Data Grid Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="bg-surface/90 border border-border rounded-[24px] overflow-hidden shadow-sm backdrop-blur-md"
      >
        <div className="overflow-x-auto w-full">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 text-text-muted">
              <Loader2 className="w-8 h-8 animate-spin text-sky-500 mb-2" />
              <p className="text-xs font-semibold select-none">Chargement des profils...</p>
            </div>
          ) : profiles.length === 0 ? (
            <div className="text-center py-16 text-text-secondary text-sm font-semibold select-none">
              Aucun profil trouvé.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border text-[10px] text-text-muted uppercase tracking-widest font-extrabold bg-surface select-none">
                  <th className="py-4 px-6">Membre</th>
                  <th className="py-4 px-6">Rôle</th>
                  <th className="py-4 px-6">Établissement & Centre</th>
                  <th className="py-4 px-6">Spécialisation</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-xs">
                {profiles.map((p) => (
                  <tr key={p.id} className="hover:bg-surface/50 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-sky-500/10 text-sky-500 border border-sky-400/20 flex items-center justify-center font-extrabold select-none">
                          {p.full_name ? p.full_name.charAt(0).toUpperCase() : "U"}
                        </div>
                        <div>
                          <p className="font-extrabold text-foreground">{p.full_name || "Sans Nom"}</p>
                          <p className="text-[10px] text-text-muted mt-0.5">{p.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6 capitalize">
                      <Badge
                        variant="secondary"
                        className={cn(
                          "text-[9px] font-bold px-2 py-0.5 rounded-lg",
                          p.role === "admin" && "bg-rose-500/10 text-rose-500 border border-rose-500/20",
                          p.role === "trainer" && "bg-indigo-500/10 text-indigo-500 border border-indigo-500/20",
                          p.role === "student" && "bg-sky-500/10 text-sky-500 border border-sky-500/20"
                        )}
                      >
                        {p.role}
                      </Badge>
                    </td>
                    <td className="py-4 px-6">
                      <div className="space-y-0.5 text-text-secondary">
                        <p className="flex items-center gap-1 font-semibold">
                          <Building className="w-3.5 h-3.5 text-text-muted shrink-0" />
                          {p.center || "Non configuré"}
                        </p>
                        {p.department && (
                          <p className="text-[10px] text-text-muted">{p.department}</p>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className="flex items-center gap-1 font-semibold text-text-secondary">
                        <GraduationCap className="w-3.5 h-3.5 text-text-muted shrink-0" />
                        {p.specialization || "Non configuré"}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {(isCurrentAdmin || currentProfile?.id === p.id) && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 w-8 p-0 cursor-pointer border-border"
                            onClick={() => handleEditClick(p)}
                          >
                            <span className="text-sky-500">✏️</span>
                          </Button>
                        )}
                        {isCurrentAdmin && currentProfile?.id !== p.id && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 w-8 p-0 cursor-pointer border-border hover:border-red-200"
                            onClick={() => handleDeleteClick(p.id)}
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

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-border flex justify-between items-center select-none text-xs font-semibold text-text-secondary">
            <span>
              Affichage de la page {page} sur {totalPages}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="h-8 font-bold border-border"
                onClick={() => setPage(p => Math.max(p - 1, 1))}
                disabled={page === 1}
              >
                <ChevronLeft size={16} className="mr-1" /> Précédent
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-8 font-bold border-border"
                onClick={() => setPage(p => Math.min(p + 1, totalPages))}
                disabled={page === totalPages}
              >
                Suivant <ChevronRight size={16} className="ml-1" />
              </Button>
            </div>
          </div>
        )}
      </motion.div>

      {/* Edit Dialog Modal */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-md border-border bg-surface text-foreground rounded-[24px]">
          <DialogHeader>
            <DialogTitle>Modifier le Profil</DialogTitle>
            <DialogDescription className="text-text-muted">
              Mettez à jour les informations de cet utilisateur.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleEditSubmit} className="space-y-4 pt-2">
            <div className="space-y-1">
              <Label htmlFor="fullName" className="text-xs text-text-secondary font-bold uppercase">Nom Complet</Label>
              <Input
                id="fullName"
                className="bg-background border-border text-foreground text-xs h-9"
                value={editForm.fullName}
                onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="city" className="text-xs text-text-secondary font-bold uppercase">Ville</Label>
                <Input
                  id="city"
                  className="bg-background border-border text-foreground text-xs h-9"
                  value={editForm.city}
                  onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="department" className="text-xs text-text-secondary font-bold uppercase">Département</Label>
                <Input
                  id="department"
                  className="bg-background border-border text-foreground text-xs h-9"
                  value={editForm.department}
                  onChange={(e) => setEditForm({ ...editForm, department: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="center" className="text-xs text-text-secondary font-bold uppercase">Centre</Label>
                <Input
                  id="center"
                  className="bg-background border-border text-foreground text-xs h-9"
                  value={editForm.center}
                  onChange={(e) => setEditForm({ ...editForm, center: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="specialization" className="text-xs text-text-secondary font-bold uppercase">Spécialisation</Label>
                <Input
                  id="specialization"
                  className="bg-background border-border text-foreground text-xs h-9"
                  value={editForm.specialization}
                  onChange={(e) => setEditForm({ ...editForm, specialization: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="bio" className="text-xs text-text-secondary font-bold uppercase">Biographie</Label>
              <textarea
                id="bio"
                className="w-full bg-background border border-border rounded-lg text-foreground text-xs p-3.5 focus:outline-none focus:ring-2 focus:ring-sky-400 min-h-[80px]"
                value={editForm.bio}
                onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
              />
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setEditOpen(false)} className="border-border text-text-muted hover:text-foreground">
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
