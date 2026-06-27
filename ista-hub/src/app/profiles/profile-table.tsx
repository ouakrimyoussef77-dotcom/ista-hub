"use client";

import { Search, Trash2, Users, ChevronLeft, ChevronRight, Loader2, Building, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";
import type { Profile } from "@/services/profilesService";

interface ProfileTableProps {
  loading: boolean;
  profiles: Profile[];
  page: number;
  totalPages: number;
  search: string;
  setSearch: (v: string) => void;
  roleFilter: string;
  setRoleFilter: (v: string) => void;
  onSearch: (e: React.FormEvent) => void;
  onPrevPage: () => void;
  onNextPage: () => void;
  onEdit: (profile: Profile) => void;
  onDelete: (profileId: string) => void;
  isCurrentAdmin: boolean;
  currentProfileId?: string;
}

export function ProfileTable({
  loading, profiles, page, totalPages, search, setSearch,
  roleFilter, setRoleFilter,   onSearch, onPrevPage, onNextPage, onEdit, onDelete,
  isCurrentAdmin, currentProfileId,
}: ProfileTableProps) {
  return (
    <>
      {/* Filters & Search */}
      <div className="bg-surface/85 border border-border p-4 rounded-2xl flex flex-col sm:flex-row gap-4 items-center justify-between shadow-sm backdrop-blur-md">
        <form onSubmit={onSearch} className="flex gap-2 max-w-sm w-full">
          <div className="relative w-full">
            <Search className="absolute left-3 top-2.5 text-text-muted w-4 h-4" />
            <Input placeholder="Rechercher par nom, email..." className="pl-9 h-9 text-xs" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Button type="submit" size="sm" className="h-9 font-bold text-xs select-none">Rechercher</Button>
        </form>
        <div className="flex items-center gap-4 w-full sm:w-auto">
          <select className="h-9 rounded-lg border border-border bg-surface text-xs px-3 focus:outline-none focus:ring-2 focus:ring-sky-400 cursor-pointer w-full sm:w-40" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
            <option value="">Tous les Rôles</option>
            <option value="student">Stagiaire</option>
            <option value="trainer">Formateur</option>
            <option value="admin">Administrateur</option>
          </select>
        </div>
      </div>

      {/* Data Grid Table */}
      <div className="bg-surface/90 border border-border rounded-[24px] overflow-hidden shadow-sm backdrop-blur-md">
        <div className="overflow-x-auto w-full">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 text-text-muted">
              <Loader2 className="w-8 h-8 animate-spin text-sky-500 mb-2" />
              <p className="text-xs font-semibold select-none">Chargement des profils...</p>
            </div>
          ) : profiles.length === 0 ? (
            <EmptyState icon={<Users />} title="Aucun profil" description="Aucun profil trouvé." compact />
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
                      <Badge variant="secondary" className={cn("text-[9px] font-bold px-2 py-0.5 rounded-lg", p.role === "admin" && "bg-rose-500/10 text-rose-500 border border-rose-500/20", p.role === "trainer" && "bg-indigo-500/10 text-indigo-500 border border-indigo-500/20", p.role === "student" && "bg-sky-500/10 text-sky-500 border border-sky-500/20")}>
                        {p.role}
                      </Badge>
                    </td>
                    <td className="py-4 px-6">
                      <div className="space-y-0.5 text-text-secondary">
                        <p className="flex items-center gap-1 font-semibold">
                          <Building className="w-3.5 h-3.5 text-text-muted shrink-0" />
                          {p.center || "Non configuré"}
                        </p>
                        {p.department && <p className="text-[10px] text-text-muted">{p.department}</p>}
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
                        {(isCurrentAdmin || currentProfileId === p.id) && (
                          <Button variant="outline" size="sm" className="h-8 w-8 p-0 cursor-pointer border-border" onClick={() => onEdit(p)}>
                            <span className="text-sky-500">✏️</span>
                          </Button>
                        )}
                        {isCurrentAdmin && currentProfileId !== p.id && (
                          <Button variant="outline" size="sm" className="h-8 w-8 p-0 cursor-pointer border-border hover:border-red-200" onClick={() => onDelete(p.id)}>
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
            <span>Affichage de la page {page} sur {totalPages}</span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="h-8 font-bold border-border" onClick={onPrevPage} disabled={page === 1}>
                <ChevronLeft size={16} className="mr-1" /> Précédent
              </Button>
              <Button variant="outline" size="sm" className="h-8 font-bold border-border" onClick={onNextPage} disabled={page === totalPages}>
                Suivant <ChevronRight size={16} className="ml-1" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
