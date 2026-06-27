"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { profilesService, Profile } from "@/services/profilesService";
import { toast } from "sonner";
import { PageHeader } from "@/components/ui/page-header";
import { ProfileTable } from "./profile-table";
import { ProfileForm } from "./profile-form";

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

  const [editOpen, setEditOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState<Profile | null>(null);
  const [editForm, setEditForm] = useState({
    fullName: "", city: "", center: "", specialization: "", department: "", bio: "",
  });

  const loadData = async (currentPage: number, searchVal: string, roleVal: string) => {
    setLoading(true);
    try {
      const res = await profilesService.list(supabase, {
        page: currentPage, search: searchVal || undefined, role: roleVal || undefined, limit: 10,
      });
      setProfiles(res.data);
      setTotalPages(res.totalPages);
    } catch (err: unknown) {
      toast.error("Erreur de chargement: " + (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { Promise.resolve().then(() => loadData(page, search, roleFilter)); }, [page, roleFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    loadData(1, search, roleFilter);
  };

  const handleEditClick = (profile: Profile) => {
    setEditingProfile(profile);
    setEditForm({
      fullName: profile.full_name || "", city: profile.city || "", center: profile.center || "",
      specialization: profile.specialization || "", department: profile.department || "", bio: profile.bio || "",
    });
    setEditOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProfile) return;
    try {
      await profilesService.update(supabase, editingProfile.id, {
        full_name: editForm.fullName, city: editForm.city, center: editForm.center,
        specialization: editForm.specialization, department: editForm.department, bio: editForm.bio,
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
      <PageHeader title="Gestion des Profils" description="Consultez et gérez les informations des stagiaires, formateurs, et administrateurs." />

      <ProfileTable
        loading={loading}
        profiles={profiles}
        page={page}
        totalPages={totalPages}
        search={search}
        setSearch={setSearch}
        roleFilter={roleFilter}
        setRoleFilter={(v) => { setRoleFilter(v); setPage(1); }}
        onSearch={handleSearchSubmit}
        onPrevPage={() => setPage(p => Math.max(p - 1, 1))}
        onNextPage={() => setPage(p => Math.min(p + 1, totalPages))}
        onEdit={handleEditClick}
        onDelete={handleDeleteClick}
        isCurrentAdmin={isCurrentAdmin}
        currentProfileId={currentProfile?.id}
      />

      <ProfileForm open={editOpen} onOpenChange={setEditOpen} form={editForm} setForm={setEditForm} onSubmit={handleEditSubmit} />
    </div>
  );
}
