"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { clubMembersService, ClubMemberWithProfile } from "@/services/clubMembersService";
import { Club } from "@/services/clubsService";
import {
  Compass,
  Trash2,
  Calendar,
  Loader2,
  GraduationCap,
  Building,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { PageHeader } from "@/components/ui/page-header";

interface ClubMembersClientProps {
  initialClubs: Club[];
}

export default function ClubMembersClient({ initialClubs }: ClubMembersClientProps) {
  const { profile } = useAuth();
  const supabase = createClient();
  const [clubs] = useState<Club[]>(initialClubs);
  const [selectedClubId, setSelectedClubId] = useState<number | "">(
    initialClubs.length > 0 ? initialClubs[0].id : ""
  );
  const [members, setMembers] = useState<ClubMemberWithProfile[]>([]);
  const [loading, setLoading] = useState(false);

  const loadMembers = async (clubId: number) => {
    setLoading(true);
    try {
      const data = await clubMembersService.listMembers(supabase, clubId);
      setMembers(data);
    } catch (err: unknown) {
      toast.error("Erreur de chargement: " + (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedClubId !== "") {
      Promise.resolve().then(() => {
        loadMembers(Number(selectedClubId));
      });
    } else {
      Promise.resolve().then(() => {
        setMembers([]);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedClubId]);

  const handleRemoveMember = async (userId: string) => {
    if (selectedClubId === "") return;
    if (!window.confirm("Voulez-vous vraiment retirer ce membre du club ?")) return;

    try {
      await clubMembersService.leaveClub(supabase, Number(selectedClubId), userId);
      toast.success("Membre retiré du club.");
      loadMembers(Number(selectedClubId));
    } catch (err: unknown) {
      toast.error("Erreur lors de la suppression: " + (err as Error).message);
    }
  };

  const isAdmin = profile?.role === "admin";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Membres des Clubs"
        description="Sélectionnez un club pour afficher et gérer sa liste de membres."
      />

      {/* Club Selector */}
      <div className="bg-surface/85 border border-border p-4 rounded-2xl flex flex-col sm:flex-row gap-4 items-center justify-between shadow-sm backdrop-blur-md">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <Compass className="text-sky-500 shrink-0" size={20} />
          <span className="text-xs font-extrabold text-foreground uppercase tracking-wider">Club Actif :</span>
          <select
            className="h-9 rounded-lg border border-border bg-surface text-xs px-3 focus:outline-none focus:ring-2 focus:ring-sky-400 cursor-pointer w-full sm:w-64"
            value={selectedClubId}
            onChange={(e) => setSelectedClubId(e.target.value ? Number(e.target.value) : "")}
          >
            {clubs.length === 0 ? (
              <option value="">Aucun club créé</option>
            ) : (
              clubs.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))
            )}
          </select>
        </div>
        <div className="text-xs font-bold text-text-secondary uppercase tracking-widest select-none">
          Total: {members.length} {members.length > 1 ? "Membres" : "Membre"}
        </div>
      </div>

      {/* Grid List */}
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
              <p className="text-xs font-semibold">Chargement des membres...</p>
            </div>
          ) : selectedClubId === "" ? (
            <div className="text-center py-16 text-text-secondary text-sm font-semibold select-none">
              Veuillez sélectionner un club pour charger les membres.
            </div>
          ) : members.length === 0 ? (
            <div className="text-center py-16 text-text-secondary text-sm font-semibold select-none">
              Aucun membre inscrit dans ce club pour le moment.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border text-[10px] text-text-muted uppercase tracking-widest font-extrabold bg-surface select-none">
                  <th className="py-4 px-6">Nom Complet</th>
                  <th className="py-4 px-6">Centre & Ville</th>
                  <th className="py-4 px-6">Filière / Rôle</th>
                  <th className="py-4 px-6">Date d&apos;inscription</th>
                  {isAdmin && <th className="py-4 px-6 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-xs">
                {members.map((m) => {
                  const p = m.profiles; // profiles join
                  if (!p) return null;
                  return (
                    <tr key={m.id} className="hover:bg-surface/50 transition-colors">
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
                      <td className="py-4 px-6">
                        <div className="space-y-0.5 text-text-secondary">
                          <p className="flex items-center gap-1 font-semibold">
                            <Building className="w-3.5 h-3.5 text-text-muted shrink-0" />
                            {p.center || "Non spécifié"}
                          </p>
                          {p.city && (
                            <p className="text-[10px] text-text-muted">{p.city}</p>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="space-y-0.5 text-text-secondary">
                          <p className="flex items-center gap-1 font-semibold">
                            <GraduationCap className="w-3.5 h-3.5 text-text-muted shrink-0" />
                            {p.specialization || "Non spécifié"}
                          </p>
                          <p className="text-[10px] text-text-muted capitalize">{p.role}</p>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-text-secondary font-semibold">
                        <span className="flex items-center gap-1">
                          <Calendar size={13} className="text-text-muted" />
                          {new Date(m.joined_at).toLocaleDateString("fr-FR")}
                        </span>
                      </td>
                      {isAdmin && (
                        <td className="py-4 px-6 text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 w-8 p-0 cursor-pointer border-border hover:border-red-200"
                            onClick={() => handleRemoveMember(p.id)}
                          >
                            <Trash2 className="w-3.5 h-3.5 text-red-500" />
                          </Button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </motion.div>
    </div>
  );
}
