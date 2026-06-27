import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { resourcesService } from "@/services/resourcesService";
import DashboardShell from "@/components/layout/DashboardShell";
import ResourcesClient from "./ResourcesClient";

export const metadata: Metadata = {
  title: "Médiathèque",
  description: "Ressources pédagogiques : cours, TD, TP et présentations à télécharger.",
};

export default async function ResourcesPage() {
  const supabase = await createClient();

  // Load initial shared resources
  const initialResources = await resourcesService.list(supabase);

  return (
    <DashboardShell>
      <ResourcesClient initialResources={initialResources} />
    </DashboardShell>
  );
}
