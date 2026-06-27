import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { clubsService } from "@/services/clubsService";
import DashboardShell from "@/components/layout/DashboardShell";
import ClubMembersClient from "./ClubMembersClient";

export const metadata: Metadata = {
  title: "Membres des Clubs",
  description: "Gestion des membres des clubs de l'ISTA Kasba Tadla.",
};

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
