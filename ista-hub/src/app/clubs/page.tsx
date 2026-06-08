import { createClient } from "@/lib/supabase/server";
import { clubsService } from "@/services/clubsService";
import { clubMembersService } from "@/services/clubMembersService";
import DashboardShell from "@/components/layout/DashboardShell";
import ClubsClient from "./ClubsClient";

export default async function ClubsPage() {
  const supabase = await createClient();

  // Load initial clubs
  const initialClubs = await clubsService.list(supabase);

  // Load user memberships if logged in
  let initialMemberships: number[] = [];
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const userClubs = await clubMembersService.listUserClubs(supabase, user.id);
    initialMemberships = userClubs.map((m) => m.club_id);
  }

  return (
    <DashboardShell>
      <ClubsClient
        initialClubs={initialClubs}
        initialMemberships={initialMemberships}
      />
    </DashboardShell>
  );
}
