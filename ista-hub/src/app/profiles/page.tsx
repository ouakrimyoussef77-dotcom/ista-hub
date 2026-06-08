import { createClient } from "@/lib/supabase/server";
import { profilesService } from "@/services/profilesService";
import DashboardShell from "@/components/layout/DashboardShell";
import ProfilesClient from "./ProfilesClient";

export default async function ProfilesPage() {
  const supabase = await createClient();

  // Load initial paginated profiles
  const initialData = await profilesService.list(supabase, {
    page: 1,
    limit: 10,
  });

  return (
    <DashboardShell>
      <ProfilesClient initialData={initialData} />
    </DashboardShell>
  );
}
