import { createClient } from "@/lib/supabase/server";
import { clubsService } from "@/services/clubsService";
import DashboardShell from "@/components/layout/DashboardShell";
import ClubMembersClient from "./ClubMembersClient";

export default async function ClubMembersPage() {
  const supabase = await createClient();

  // Load all clubs for selector dropdown
  const initialClubs = await clubsService.list(supabase);

  return (
    <DashboardShell>
      <ClubMembersClient initialClubs={initialClubs} />
    </DashboardShell>
  );
}
