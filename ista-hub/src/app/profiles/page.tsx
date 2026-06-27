import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import DashboardShell from "@/components/layout/DashboardShell";
import ProfilesClient from "./ProfilesClient";
import { profilesService } from "@/services/profilesService";

export const metadata: Metadata = {
  title: "Profils",
  description: "Consultez les profils des stagiaires, formateurs et administrateurs.",
};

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
