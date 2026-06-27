import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { profilesService } from "@/services/profilesService";
import DashboardShell from "@/components/layout/DashboardShell";
import SchedulesClient from "./SchedulesClient";

export const metadata: Metadata = {
  title: "Emploi du Temps",
  description: "Consultez l'emploi du temps des cours par filière, groupe et formateur.",
};

export default async function SchedulesPage() {
  const supabase = await createClient();

  // Load trainers for selection lists (profiles with role admin or trainer)
  const { data: trainers } = await profilesService.list(supabase, {
    role: ["admin", "trainer"],
    limit: 200,
  });

  return (
    <DashboardShell>
      <SchedulesClient trainers={trainers || []} />
    </DashboardShell>
  );
}
