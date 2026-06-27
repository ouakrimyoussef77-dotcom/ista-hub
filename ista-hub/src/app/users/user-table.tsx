"use client";

import { Search, ChevronLeft, ChevronRight, Loader2, Building, GraduationCap, Calendar, Trash2, UserCheck, UserX, ShieldAlert, GraduationCap as GradCapIcon, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";
import type { Profile } from "@/services/profilesService";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";

interface UserTableProps {
  profiles: Profile[];
  totalPages: number;
  totalCount: number;
  page: number;
  setPage: React.Dispatch<React.SetStateAction<number>>;
  loading: boolean;
  search: string;
  setSearch: (v: string) => void;
  roleFilter: string;
  setRoleFilter: (v: string) => void;
  centerFilter: string;
  setCenterFilter: (v: string) => void;
  specializationFilter: string;
  setSpecializationFilter: (v: string) => void;
  currentProfile: Profile | null;
  onSearch: (e: React.FormEvent) => void;
  onTriggerAction: (profile: Profile, action: string) => void;
  confirmOpen: boolean;
  setConfirmOpen: (v: boolean) => void;
  actionDetails: { title: string; description: string; variant: string };
  currentAction: string;
  actionLoading: boolean;
  onExecuteAction: () => void;
}

export function UserTable({
  profiles, totalPages, totalCount, page, setPage, loading,
  search, setSearch, roleFilter, setRoleFilter, centerFilter, setCenterFilter,
  specializationFilter, setSpecializationFilter, currentProfile,
  onSearch, onTriggerAction,
  confirmOpen, setConfirmOpen, actionDetails, currentAction, actionLoading, onExecuteAction,
}: UserTableProps) {
  return (
    <div className="space-y-6">
      {/* Search & Filters */}
      <div className="bg-surface p-5 rounded-[22px] border border-border shadow-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <form onSubmit={onSearch} className="md:col-span-4 flex gap-2 w-full">
            <div className="relative w-full">
              <Search className="absolute left-3 top-2.5 text-text-muted w-4 h-4" />
              <Input placeholder="Rechercher par nom, email..." className="pl-9 h-9 text-xs border-slate-250 focus-visible:ring-sky-500 rounded-lg" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <Button type="submit" size="sm" className="h-9 font-bold text-xs select-none">Rechercher</Button>
          </form>
          <div className="md:col-span-2">
            <Select value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}>
              <option value="">Tous les Rôles</option>
              <option value="student">Stagiaire</option>
              <option value="trainer">Formateur</option>
              <option value="club_leader">Club Leader</option>
              <option value="admin">Administrateur</option>
            </Select>
          </div>
          <div className="md:col-span-3">
            <Select value={centerFilter} onChange={(e) => { setCenterFilter(e.target.value); setPage(1); }}>
              <option value="">Tous les Centres</option>
              <option value="ISTA Kasba Tadla">ISTA Kasba Tadla</option>
              <option value="ISTA Beni Mellal">ISTA Beni Mellal</option>
              <option value="ISTA Khouribga">ISTA Khouribga</option>
              <option value="ISTA Fquih Ben Salah">ISTA Fquih Ben Salah</option>
              <option value="ISTA Azilal">ISTA Azilal</option>
              <option value="ISTA Khenifra">ISTA Khenifra</option>
            </Select>
          </div>
          <div className="md:col-span-3">
            <Select value={specializationFilter} onChange={(e) => { setSpecializationFilter(e.target.value); setPage(1); }}>
              <option value="">Toutes les Filières</option>
              <option value="Développement Digital">Développement Digital</option>
              <option value="Infrastructure Digitale">Infrastructure Digitale</option>
              <option value="Gestion des Entreprises">Gestion des Entreprises</option>
              <option value="Administration Réseaux">Administration Réseaux</option>
              <option value="Électromécanique">Électromécanique</option>
              <option value="Électricité de Maintenance Industrielle">Électricité de M.I.</option>
              <option value="Génie Civil">Génie Civil</option>
            </Select>
          </div>
        </div>
      </div>

      {/* Data Grid */}
      <div className="bg-surface border border-border rounded-[24px] overflow-hidden shadow-sm">
        <div className="overflow-x-auto w-full">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-text-muted">
              <Loader2 className="w-8 h-8 animate-spin text-primary mb-2" />
              <p className="text-xs font-semibold select-none">Récupération des comptes...</p>
            </div>
          ) : profiles.length === 0 ? (
            <div className="py-8">
              <EmptyState icon={<Search size={24} />} title="Aucun utilisateur trouvé" description="Aucun utilisateur ne correspond à vos filtres." />
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border text-[10px] text-text-muted uppercase tracking-widest font-extrabold bg-surface select-none">
                  <th className="py-4 px-6">Identité</th>
                  <th className="py-4 px-6">Rôle</th>
                  <th className="py-4 px-6">Centre & Filière</th>
                  <th className="py-4 px-6">Date d'inscription</th>
                  <th className="py-4 px-6">Statut</th>
                  <th className="py-4 px-6 text-right">Actions Administrateur</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-xs">
                {profiles.map((p) => {
                  const isSuspended = p.department === "Suspended";
                  const isSelf = p.id === currentProfile?.id;
                  return (
                    <tr key={p.id} className="hover:bg-surface/50 transition-colors">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8.5 h-8.5 rounded-full bg-surface text-foreground border border-border flex items-center justify-center font-extrabold select-none shrink-0">
                            {p.full_name ? p.full_name.charAt(0).toUpperCase() : "U"}
                          </div>
                          <div className="min-w-0">
                            <p className="font-extrabold text-foreground truncate">{p.full_name || "Sans Nom"}</p>
                            <p className="text-[10px] text-text-muted truncate mt-0.5">{p.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6 capitalize">
                        <Badge variant="secondary" className={cn("text-[9px] font-extrabold px-2.5 py-0.5 rounded-lg border uppercase tracking-wider select-none", p.role === "admin" && "bg-rose-50 text-rose-600 border-rose-250", p.role === "trainer" && "bg-emerald-50 text-emerald-600 border-emerald-250", p.role === "student" && "bg-sky-50 text-sky-600 border-sky-250", p.role === "club_leader" && "bg-violet-50 text-violet-600 border-violet-250")}>
                          {p.role === "student" ? "Stagiaire" : p.role === "trainer" ? "Formateur" : p.role === "club_leader" ? "Club Leader" : "Admin"}
                        </Badge>
                      </td>
                      <td className="py-4 px-6">
                        <div className="space-y-0.5 text-text-secondary">
                          <p className="flex items-center gap-1 font-semibold"><Building className="w-3.5 h-3.5 text-text-muted shrink-0" />{p.center || "Non configuré"}</p>
                          {p.specialization && <p className="flex items-center gap-1 text-[10px] text-text-muted"><GraduationCap className="w-3 h-3 shrink-0" />{p.specialization}</p>}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span className="flex items-center gap-1 font-semibold text-text-secondary"><Calendar className="w-3.5 h-3.5 text-text-muted shrink-0" />{new Date(p.created_at).toLocaleDateString("fr-FR", { year: "numeric", month: "short", day: "numeric" })}</span>
                      </td>
                      <td className="py-4 px-6">
                        <Badge variant={isSuspended ? "destructive" : "success"} className={cn("text-[9px] font-bold px-2 py-0.5 rounded-lg select-none", isSuspended ? "bg-red-50 text-red-600 border border-red-200" : "bg-green-50 text-green-700 border border-green-200")}>
                          {isSuspended ? "Suspendu" : "Actif"}
                        </Badge>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {isSelf ? (
                            <span className="text-[10px] text-text-muted font-bold select-none italic mr-2">Mon compte</span>
                          ) : (
                            <>
                              {p.role === "student" && (
                                <div className="flex gap-1">
                                  <Button variant="outline" size="sm" className="h-8 text-[10px] font-bold border-border text-text-secondary hover:text-violet-600 hover:border-violet-200 cursor-pointer" onClick={() => onTriggerAction(p, "promote_club_leader")}>+ Club Leader</Button>
                                  <Button variant="outline" size="sm" className="h-8 text-[10px] font-bold border-border text-text-secondary hover:text-emerald-600 hover:border-emerald-200 cursor-pointer" onClick={() => onTriggerAction(p, "promote_trainer")}>+ Formateur</Button>
                                </div>
                              )}
                              {p.role === "club_leader" && (
                                <div className="flex gap-1">
                                  <Button variant="outline" size="sm" className="h-8 text-[10px] font-bold border-border text-text-secondary hover:text-emerald-600 hover:border-emerald-200 cursor-pointer" onClick={() => onTriggerAction(p, "promote_trainer")}>+ Formateur</Button>
                                  <Button variant="outline" size="sm" className="h-8 text-[10px] font-bold border-border text-text-secondary hover:text-blue-600 hover:border-blue-200 cursor-pointer" onClick={() => onTriggerAction(p, "demote_student")}>- Stagiaire</Button>
                                </div>
                              )}
                              {p.role === "trainer" && (
                                <div className="flex gap-1">
                                  <Button variant="outline" size="sm" className="h-8 text-[10px] font-bold border-border text-text-secondary hover:text-rose-600 hover:border-rose-200 cursor-pointer" onClick={() => onTriggerAction(p, "promote_admin")}>+ Admin</Button>
                                  <Button variant="outline" size="sm" className="h-8 text-[10px] font-bold border-border text-text-secondary hover:text-violet-600 hover:border-violet-200 cursor-pointer" onClick={() => onTriggerAction(p, "demote_student")}>- Stagiaire</Button>
                                </div>
                              )}
                              {p.role === "admin" && (
                                <Button variant="outline" size="sm" className="h-8 text-[10px] font-bold border-border text-text-secondary hover:text-blue-600 hover:border-blue-200 cursor-pointer" onClick={() => onTriggerAction(p, "demote_student")}>- Stagiaire</Button>
                              )}
                              {isSuspended ? (
                                <Button variant="outline" size="sm" className="h-8 text-[10px] font-bold border-border text-green-600 hover:bg-green-50/50 cursor-pointer" onClick={() => onTriggerAction(p, "activate")}>Activer</Button>
                              ) : (
                                <Button variant="outline" size="sm" className="h-8 text-[10px] font-bold border-border text-amber-600 hover:bg-amber-50/50 cursor-pointer" onClick={() => onTriggerAction(p, "suspend")}>Suspendre</Button>
                              )}
                              <Button variant="outline" size="sm" className="h-8 w-8 p-0 border-border text-red-500 hover:border-red-200 hover:bg-red-50/50 cursor-pointer" onClick={() => onTriggerAction(p, "delete")}>
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-border flex justify-between items-center select-none text-xs font-semibold text-text-secondary">
            <span>Affichage de la page {page} sur {totalPages}</span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="h-8 font-bold border-border" onClick={() => setPage(p => Math.max(p - 1, 1))} disabled={page === 1}>
                <ChevronLeft size={16} className="mr-1" /> Précédent
              </Button>
              <Button variant="outline" size="sm" className="h-8 font-bold border-border" onClick={() => setPage(p => Math.min(p + 1, totalPages))} disabled={page === totalPages}>
                Suivant <ChevronRight size={16} className="ml-1" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Confirmation Dialog */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="max-w-md border-border bg-surface text-foreground rounded-[24px]">
          <DialogHeader className="flex flex-col items-center text-center">
            <div className={cn("p-3 rounded-full text-white mb-2 shadow-md", actionDetails.variant)}>
              {currentAction === "promote_club_leader" ? <ShieldAlert className="w-6 h-6 animate-pulse" /> :
               currentAction === "promote_trainer" || currentAction === "promote_admin" ? <ShieldAlert className="w-6 h-6 animate-pulse" /> :
               currentAction === "delete" ? <Trash2 className="w-6 h-6 animate-pulse" /> :
               currentAction === "suspend" ? <UserX className="w-6 h-6 animate-pulse" /> :
               currentAction === "activate" ? <UserCheck className="w-6 h-6 animate-pulse" /> :
               currentAction === "demote_student" ? <GradCapIcon className="w-6 h-6 animate-pulse" /> :
               <AlertTriangle className="w-6 h-6 animate-pulse" />}
            </div>
            <DialogTitle className="text-xl font-extrabold">{actionDetails.title}</DialogTitle>
            <DialogDescription className="text-text-secondary text-xs font-medium mt-1 max-w-sm">{actionDetails.description}</DialogDescription>
          </DialogHeader>
          <DialogFooter className="pt-4 flex items-center justify-center gap-3 w-full border-t border-border mt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setConfirmOpen(false)} className="border-border text-text-secondary hover:bg-surface cursor-pointer h-9 px-4 font-semibold text-xs rounded-xl" disabled={actionLoading}>
              Annuler
            </Button>
            <Button type="button" size="sm" onClick={onExecuteAction} className={cn("text-white h-9 px-4 font-bold text-xs rounded-xl cursor-pointer shadow-sm hover:scale-[1.01] transition-transform", actionDetails.variant)} disabled={actionLoading}>
              {actionLoading ? <><Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />Traitement...</> : "Confirmer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
