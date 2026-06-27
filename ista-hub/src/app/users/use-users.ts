"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { Profile } from "@/services/profilesService";
import { toast } from "sonner";

export function useUsers(initialData: { data: Profile[]; count: number; totalPages: number }) {
  const { profile: currentProfile } = useAuth();
  const supabase = createClient();
  const [profiles, setProfiles] = useState<Profile[]>(initialData.data);
  const [totalPages, setTotalPages] = useState(initialData.totalPages);
  const [totalCount, setTotalCount] = useState(initialData.count);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [centerFilter, setCenterFilter] = useState("");
  const [specializationFilter, setSpecializationFilter] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);
  const [currentAction, setCurrentAction] = useState<string>("");
  const [actionLoading, setActionLoading] = useState(false);

  const loadData = async (currentPage: number, searchVal: string, roleVal: string, centerVal: string, specVal: string) => {
    setLoading(true);
    try {
      let query = supabase.from("profiles").select("*", { count: "exact" }).order("created_at", { ascending: false });
      if (searchVal) query = query.or(`full_name.ilike.%${searchVal}%,email.ilike.%${searchVal}%`);
      if (roleVal) query = query.eq("role", roleVal);
      if (centerVal) query = query.eq("center", centerVal);
      if (specVal) query = query.eq("specialization", specVal);
      const offset = (currentPage - 1) * 10;
      const { data, error, count } = await query.range(offset, offset + 9);
      if (error) throw error;
      setProfiles(data || []);
      setTotalCount(count || 0);
      setTotalPages(Math.ceil((count || 0) / 10));
    } catch (err: any) {
      toast.error("Erreur de chargement: " + (err.message || err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(page, search, roleFilter, centerFilter, specializationFilter); }, [page, roleFilter, centerFilter, specializationFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    loadData(1, search, roleFilter, centerFilter, specializationFilter);
  };

  const triggerAction = (profile: Profile, action: string) => {
    setSelectedProfile(profile);
    setCurrentAction(action);
    setConfirmOpen(true);
  };

  const executeAction = async () => {
    if (!selectedProfile || !currentAction) return;
    setActionLoading(true);
    try {
      const response = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: selectedProfile.id, action: currentAction }),
      });
      const resData = await response.json();
      if (!response.ok) throw new Error(resData.error || "Une erreur est survenue.");
      toast.success("Action exécutée avec succès !");
      setConfirmOpen(false);
      setSelectedProfile(null);
      setCurrentAction("");
      loadData(page, search, roleFilter, centerFilter, specializationFilter);
    } catch (err: any) {
      toast.error("Erreur: " + err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const getActionDetails = () => {
    const name = selectedProfile?.full_name;
    switch (currentAction) {
      case "promote_trainer": return { title: "Promouvoir en Formateur", description: `Êtes-vous sûr de vouloir promouvoir ${name} au rôle de Formateur ?`, variant: "bg-emerald-500" };
      case "promote_club_leader": return { title: "Promouvoir en Club Leader", description: `Êtes-vous sûr de vouloir promouvoir ${name} au rôle de Club Leader ?`, variant: "bg-violet-500" };
      case "promote_admin": return { title: "Promouvoir en Administrateur", description: `Êtes-vous sûr de vouloir promouvoir ${name} au rôle d'Administrateur ?`, variant: "bg-rose-500" };
      case "demote_student": return { title: "Rétrograder en Stagiaire", description: `Êtes-vous sûr de vouloir rétrograder ${name} au rôle de Stagiaire ?`, variant: "bg-blue-500" };
      case "suspend": return { title: "Suspendre l'utilisateur", description: `Êtes-vous sûr de vouloir suspendre le compte de ${name} ?`, variant: "bg-amber-500" };
      case "activate": return { title: "Activer l'utilisateur", description: `Êtes-vous sûr de vouloir réactiver le compte de ${name} ?`, variant: "bg-green-500" };
      case "delete": return { title: "Supprimer définitivement l'utilisateur", description: `ATTENTION: Êtes-vous sûr de vouloir supprimer définitivement le profil de ${name} ?`, variant: "bg-red-600" };
      default: return { title: "Confirmer l'action", description: "Êtes-vous sûr de vouloir effectuer cette opération ?", variant: "bg-sky-500" };
    }
  };

  return {
    profiles, totalPages, totalCount, search, setSearch, roleFilter, setRoleFilter,
    centerFilter, setCenterFilter, specializationFilter, setSpecializationFilter,
    page, setPage, loading, confirmOpen, setConfirmOpen, selectedProfile,
    currentAction, actionLoading, currentProfile,
    handleSearchSubmit, triggerAction, executeAction, getActionDetails, loadData,
  };
}
