import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { profilesService } from "@/services/profilesService";
import DashboardShell from "@/components/layout/DashboardShell";
import GradesClient from "./GradesClient";

export const metadata: Metadata = {
  title: "Notes",
  description: "Consultez vos notes par module, moyennes générales et classement académique.",
};

export default async function GradesPage() {
  const supabase = await createClient();

  // Load students for selection lists
  const { data: students } = await profilesService.list(supabase, {
    role: "student",
    limit: 200,
  });

  return (
    <DashboardShell>
      <GradesClient students={students || []} />
    </DashboardShell>
  );
}
