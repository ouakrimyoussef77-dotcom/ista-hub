import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import DashboardShell from "@/components/layout/DashboardShell";
import InsightsClient from "./InsightsClient";
import { getAdminInsights } from "@/services/analyticsService";

export const metadata: Metadata = {
  title: "Analytiques",
  description: "Tableau de bord administrateur : métriques, tendances et indicateurs de performance.",
};

export default async function InsightsPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await (supabase
    .from("profiles") as any)
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile || profile.role !== "admin") {
    redirect("/dashboard");
  }

  const insights = await getAdminInsights(supabase);

  return (
    <DashboardShell>
      <InsightsClient insights={insights} />
    </DashboardShell>
  );
}
