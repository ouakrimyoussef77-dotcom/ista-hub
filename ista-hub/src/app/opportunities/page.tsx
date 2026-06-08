import { createClient } from "@/lib/supabase/server";
import { opportunitiesService } from "@/services/opportunitiesService";
import DashboardShell from "@/components/layout/DashboardShell";
import OpportunitiesClient from "./OpportunitiesClient";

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
