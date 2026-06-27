"use client";

import { useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { clubsService, Club } from "@/services/clubsService";
import { clubMembersService } from "@/services/clubMembersService";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { PageHeader } from "@/components/ui/page-header";
import { ClubList } from "./club-list";
import { ClubForm } from "./club-form";

interface ClubsClientProps {
  initialClubs: Club[];
  initialMemberships: number[];
}

export default function ClubsClient({ initialClubs, initialMemberships }: ClubsClientProps) {
  const { profile, user } = useAuth();
  const supabase = createClient();
  const [clubs, setClubs] = useState<Club[]>(initialClubs);
  const [memberships, setMemberships] = useState<number[]>(initialMemberships);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [selectedClub, setSelectedClub] = useState<Club | null>(null);
  const [form, setForm] = useState({ name: "", description: "", logoUrl: "" });

  const loadClubs = async () => {
    setLoading(true);
    try {
      const data = await clubsService.list(supabase, { search: search || undefined });
      setClubs(data);
      if (user) {
        const userClubs = await clubMembersService.listUserClubs(supabase, user.id);
        setMemberships(userClubs.map(m => m.club_id));
      }
    } catch (err: unknown) {
      toast.error("Erreur de chargement: " + (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => { e.preventDefault(); loadClubs(); };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    try {
      await clubsService.create(supabase, { name: form.name, description: form.description || null, logo_url: form.logoUrl || null });
      toast.success("Club créé avec succès !");
      setCreateOpen(false);
      setForm({ name: "", description: "", logoUrl: "" });
      loadClubs();
    } catch (err: unknown) {
      toast.error("Erreur de création: " + (err as Error).message);
    }
  };

  const handleEditClick = (club: Club) => {
    setSelectedClub(club);
    setForm({ name: club.name, description: club.description || "", logoUrl: club.logo_url || "" });
    setEditOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClub) return;
    try {
      await clubsService.update(supabase, selectedClub.id, { name: form.name, description: form.description || null, logo_url: form.logoUrl || null });
      toast.success("Club mis à jour !");
      setEditOpen(false);
      setSelectedClub(null);
      setForm({ name: "", description: "", logoUrl: "" });
      loadClubs();
    } catch (err: unknown) {
      toast.error("Erreur de mise à jour: " + (err as Error).message);
    }
  };

  const handleDeleteClick = async (id: number) => {
    if (!window.confirm("Voulez-vous vraiment supprimer ce club ? Tous ses membres seront retirés.")) return;
    try {
      await clubsService.delete(supabase, id);
      toast.success("Club supprimé.");
      loadClubs();
    } catch (err: unknown) {
      toast.error("Erreur de suppression: " + (err as Error).message);
    }
  };

  const toggleJoin = async (clubId: number) => {
    if (!user) return;
    const isMember = memberships.includes(clubId);
    try {
      if (isMember) {
        await clubMembersService.leaveClub(supabase, clubId, user.id);
        setMemberships(memberships.filter(id => id !== clubId));
        toast.info("Vous avez quitté le club.");
      } else {
        await clubMembersService.joinClub(supabase, clubId, user.id);
        setMemberships([...memberships, clubId]);
        toast.success("Vous avez rejoint le club !");
      }
    } catch (err: unknown) {
      toast.error("Erreur de modification: " + (err as Error).message);
    }
  };

  const isAdmin = profile?.role === "admin";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Clubs Étudiants"
        description="Découvrez nos clubs d'activités techniques, créatives et sportives ou créez-en de nouveaux."
        actions={isAdmin && <Button onClick={() => setCreateOpen(true)} size="sm" className="font-bold select-none cursor-pointer"><Plus size={16} className="mr-1.5" /> Nouveau Club</Button>}
      />

      <ClubList loading={loading} clubs={clubs} search={search} setSearch={setSearch} isAdmin={isAdmin} memberships={memberships} onSearch={handleSearchSubmit} onEdit={handleEditClick} onDelete={handleDeleteClick} onToggleJoin={toggleJoin} />

      <ClubForm open={createOpen} onOpenChange={setCreateOpen} title="Créer un Nouveau Club" description="Configurez le profil du nouveau club étudiant." form={form} setForm={setForm} onSubmit={handleCreateSubmit} submitLabel="Créer" />
      <ClubForm open={editOpen} onOpenChange={setEditOpen} title="Modifier le Club" description="Mettez à jour les détails de ce club." form={form} setForm={setForm} onSubmit={handleEditSubmit} submitLabel="Enregistrer" />
    </div>
  );
}
