import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { opportunitiesService } from "@/services/opportunitiesService";
import DashboardShell from "@/components/layout/DashboardShell";
import OpportunitiesClient from "./OpportunitiesClient";

export const metadata: Metadata = {
  title: "Opportunités",
  description: "Stages, emplois et bourses disponibles pour les stagiaires de l'ISTA Kasba Tadla.",
};

export default async function OpportunitiesPage() {
  const supabase = await createClient();

  // Load initial opportunities list
  const initialOpportunities = await opportunitiesService.list(supabase);

  return (
    <DashboardShell>
      <OpportunitiesClient initialOpportunities={initialOpportunities} />
    </DashboardShell>
  );
}
