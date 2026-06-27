"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { opportunitiesService, Opportunity } from "@/services/opportunitiesService";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { PageHeader } from "@/components/ui/page-header";
import { OpportunityList } from "./opportunity-list";
import { OpportunityForm } from "./opportunity-form";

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

  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [selectedOpp, setSelectedOpp] = useState<Opportunity | null>(null);

  const [form, setForm] = useState({
    title: "", description: "", type: "internship", company: "", location: "", applyUrl: "", status: "active", deadline: "",
  });

  const loadOpportunities = useCallback(async () => {
    setLoading(true);
    try {
      const data = await opportunitiesService.list(supabase, { search: search || undefined, type: typeFilter || undefined });
      setOpportunities(data);
    } catch (err: unknown) {
      toast.error("Erreur de chargement: " + (err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [search, supabase, typeFilter]);

  useEffect(() => { Promise.resolve().then(() => loadOpportunities()); }, [loadOpportunities]);

  const handleSearchSubmit = (e: React.FormEvent) => { e.preventDefault(); loadOpportunities(); };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    try {
      await opportunitiesService.create(supabase, {
        title: form.title, description: form.description || null, type: form.type, company: form.company || null,
        location: form.location || null, apply_url: form.applyUrl || null, status: form.status || "active",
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
      title: opp.title, description: opp.description || "", type: opp.type, company: opp.company || "",
      location: opp.location || "", applyUrl: opp.apply_url || "", status: opp.status || "active",
      deadline: opp.deadline ? new Date(opp.deadline).toISOString().split("T")[0] : "",
    });
    setEditOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOpp || !form.title.trim()) return;
    try {
      await opportunitiesService.update(supabase, selectedOpp.id, {
        title: form.title, description: form.description || null, type: form.type, company: form.company || null,
        location: form.location || null, apply_url: form.applyUrl || null, status: form.status || "active",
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
      <PageHeader
        title="Portail des Opportunités"
        description="Découvrez des stages, des bourses d'études et des offres d'emploi destinées aux stagiaires de l'ISTA."
        actions={
          isEditor && (
            <Button onClick={() => setCreateOpen(true)} size="sm" className="font-bold select-none cursor-pointer">
              <Plus size={16} className="mr-1.5" /> Publier une Offre
            </Button>
          )
        }
      />

      <OpportunityList
        loading={loading}
        opportunities={opportunities}
        search={search}
        setSearch={setSearch}
        typeFilter={typeFilter}
        setTypeFilter={setTypeFilter}
        isEditor={isEditor}
        onSearch={handleSearchSubmit}
        onEdit={handleEditClick}
        onDelete={handleDeleteClick}
      />

      <OpportunityForm open={createOpen} onOpenChange={setCreateOpen} title="Publier une Opportunité" description="Remplissez les détails pour partager un stage, bourse, ou emploi." form={form} setForm={setForm} onSubmit={handleCreateSubmit} />
      <OpportunityForm open={editOpen} onOpenChange={setEditOpen} title="Modifier l'Opportunité" description="Mettez à jour les informations de cette offre." form={form} setForm={setForm} onSubmit={handleEditSubmit} isEdit />
    </div>
  );
}
