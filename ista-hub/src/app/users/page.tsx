import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { profilesService } from "@/services/profilesService";
import DashboardShell from "@/components/layout/DashboardShell";
import UsersClient from "./UsersClient";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Utilisateurs",
  description: "Gestion des utilisateurs : stagiaires, formateurs et administrateurs.",
};

export default async function UsersPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Load user profile information
  const profile = (await profilesService.getById(supabase, user.id)) as any;
  if (!profile || profile.role !== "admin") {
    redirect("/dashboard");
  }

  // Load initial paginated profiles
  const initialData = await profilesService.list(supabase, {
    page: 1,
    limit: 10,
  });

  return (
    <DashboardShell>
      <UsersClient initialData={initialData} />
    </DashboardShell>
  );
}
