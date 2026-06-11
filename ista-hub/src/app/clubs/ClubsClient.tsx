"use client";

import { useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { clubsService, Club } from "@/services/clubsService";
import { clubMembersService } from "@/services/clubMembersService";
import { Search, Trash2, Plus, Users, UserMinus, Loader2 } from "lucide-react";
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

interface ClubsClientProps {
  initialClubs: Club[];
  initialMemberships: number[]; // Array of club IDs the user is a member of
}

export default function ClubsClient({ initialClubs, initialMemberships }: ClubsClientProps) {
  const { profile, user } = useAuth();
  const supabase = createClient();
  const [clubs, setClubs] = useState<Club[]>(initialClubs);
  const [memberships, setMemberships] = useState<number[]>(initialMemberships);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  // Modal Dialogs State
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [selectedClub, setSelectedClub] = useState<Club | null>(null);
  
  const [form, setForm] = useState({
    name: "",
    description: "",
    logoUrl: "",
  });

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

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadClubs();
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    try {
      await clubsService.create(supabase, {
        name: form.name,
        description: form.description || null,
        logo_url: form.logoUrl || null,
      });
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
    setForm({
      name: club.name,
      description: club.description || "",
      logoUrl: club.logo_url || "",
    });
    setEditOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClub) return;

    try {
      await clubsService.update(supabase, selectedClub.id, {
        name: form.name,
        description: form.description || null,
        logo_url: form.logoUrl || null,
      });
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
        description="Découvrez nos clubs d&apos;activités techniques, créatives et sportives ou créez-en de nouveaux."
        actions={
          isAdmin && (
            <Button onClick={() => setCreateOpen(true)} size="sm" className="font-bold select-none cursor-pointer">
              <Plus size={16} className="mr-1.5" /> Nouveau Club
            </Button>
          )
        }
      />

      {/* Search Bar */}
      <div className="bg-surface/85 border border-border p-4 rounded-2xl flex gap-3 items-center justify-between shadow-sm backdrop-blur-md">
        <form onSubmit={handleSearchSubmit} className="flex gap-2 max-w-sm w-full">
          <div className="relative w-full">
            <Search className="absolute left-3 top-2.5 text-text-muted w-4 h-4" />
            <Input
              placeholder="Rechercher un club..."
              className="pl-9 h-9 text-xs"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button type="submit" size="sm" className="h-9 font-bold text-xs">Rechercher</Button>
        </form>
      </div>

      {/* Grid List */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 text-text-muted">
          <Loader2 className="w-8 h-8 animate-spin text-sky-500 mb-2" />
          <p className="text-xs font-semibold">Chargement des clubs...</p>
        </div>
      ) : clubs.length === 0 ? (
        <div className="text-center py-16 text-text-secondary text-sm font-semibold select-none">
          Aucun club disponible pour le moment.
        </div>
      ) : (
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{
            hidden: { opacity: 0 },
            visible: { transition: { staggerChildren: 0.05 } }
          }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {clubs.map((c) => {
            const isMember = memberships.includes(c.id);
            return (
              <motion.div
                key={c.id}
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { opacity: 1, y: 0 }
                }}
                className="bg-surface/80 border border-border rounded-[28px] p-6 shadow-sm flex flex-col justify-between backdrop-blur-md group hover:-translate-y-1 hover:border-slate-350 transition-all duration-300 relative overflow-hidden"
              >
                <div>
                  <div className="flex justify-between items-start gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-sky-400 to-indigo-500 text-white flex items-center justify-center font-black shadow-md border border-white/20 select-none">
                      {c.logo_url ? (
                        <>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={c.logo_url} alt={c.name} className="w-full h-full object-cover rounded-2xl" />
                        </>
                      ) : (
                        c.name.substring(0, 2).toUpperCase()
                      )}
                    </div>
                    {isAdmin && (
                      <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 w-8 p-0 cursor-pointer border-border"
                          onClick={() => handleEditClick(c)}
                        >
                          <span className="text-sky-500 text-xs">✏️</span>
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 w-8 p-0 cursor-pointer border-border hover:border-red-200"
                          onClick={() => handleDeleteClick(c.id)}
                        >
                          <Trash2 className="w-3.5 h-3.5 text-red-500" />
                        </Button>
                      </div>
                    )}
                  </div>

                  <h3 className="text-lg font-bold text-foreground mt-4">{c.name}</h3>
                  <p className="text-xs text-text-secondary mt-2 font-medium leading-relaxed min-h-[40px] line-clamp-3">
                    {c.description || "Aucune description fournie pour ce club."}
                  </p>
                </div>

                <div className="pt-4 mt-6 border-t border-border flex items-center justify-between">
                  <div className="text-[10px] text-text-muted font-bold flex items-center gap-1.5">
                    <Users size={14} />
                    Membres actifs
                  </div>
                  <Button
                    size="sm"
                    variant={isMember ? "outline" : "default"}
                    className="h-8 text-xs font-bold cursor-pointer"
                    onClick={() => toggleJoin(c.id)}
                  >
                    {isMember ? (
                      <>
                        <UserMinus size={14} className="mr-1.5" /> Quitter
                      </>
                    ) : (
                      <>
                        <Plus size={14} className="mr-1.5" /> Rejoindre
                      </>
                    )}
                  </Button>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      )}

      {/* Create Modal */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-md border-border bg-surface text-foreground rounded-[24px]">
          <DialogHeader>
            <DialogTitle>Créer un Nouveau Club</DialogTitle>
            <DialogDescription className="text-text-muted">
              Configurez le profil du nouveau club étudiant.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateSubmit} className="space-y-4 pt-2">
            <div className="space-y-1">
              <Label htmlFor="name" className="text-xs text-text-secondary font-bold uppercase">Nom du Club</Label>
              <Input
                id="name"
                className="bg-background border-border text-foreground text-xs h-9"
                placeholder="Club d'Innovation Digitale"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="logoUrl" className="text-xs text-text-secondary font-bold uppercase">Lien du Logo (URL)</Label>
              <Input
                id="logoUrl"
                className="bg-background border-border text-foreground text-xs h-9"
                placeholder="https://example.com/logo.png"
                value={form.logoUrl}
                onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="description" className="text-xs text-text-secondary font-bold uppercase">Description</Label>
              <textarea
                id="description"
                className="w-full bg-background border border-border rounded-lg text-foreground text-xs p-3.5 focus:outline-none focus:ring-2 focus:ring-sky-400 min-h-[100px]"
                placeholder="Partagez le but, les activités et les réunions de ce club..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setCreateOpen(false)} className="border-border text-text-muted hover:text-foreground">
                Annuler
              </Button>
              <Button type="submit" size="sm" className="font-bold">
                Créer
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Modal */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-md border-border bg-surface text-foreground rounded-[24px]">
          <DialogHeader>
            <DialogTitle>Modifier le Club</DialogTitle>
            <DialogDescription className="text-text-muted">
              Mettez à jour les détails de ce club.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleEditSubmit} className="space-y-4 pt-2">
            <div className="space-y-1">
              <Label htmlFor="editName" className="text-xs text-text-secondary font-bold uppercase">Nom du Club</Label>
              <Input
                id="editName"
                className="bg-background border-border text-foreground text-xs h-9"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="editLogoUrl" className="text-xs text-text-secondary font-bold uppercase">Lien du Logo (URL)</Label>
              <Input
                id="editLogoUrl"
                className="bg-background border-border text-foreground text-xs h-9"
                value={form.logoUrl}
                onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="editDescription" className="text-xs text-text-secondary font-bold uppercase">Description</Label>
              <textarea
                id="editDescription"
                className="w-full bg-background border border-border rounded-lg text-foreground text-xs p-3.5 focus:outline-none focus:ring-2 focus:ring-sky-400 min-h-[100px]"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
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
