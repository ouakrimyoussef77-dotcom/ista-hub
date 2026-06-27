import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import DashboardShell from "@/components/layout/DashboardShell";
import DashboardClient from "./DashboardClient";
import { redirect } from "next/navigation";
import { getAnalyticsData } from "@/services/analyticsService";

export const metadata: Metadata = {
  title: "Tableau de Bord",
  description: "Vue d'ensemble de votre parcours académique : notes, présence, clubs et activités.",
};

export default async function DashboardPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const tables = ["profiles", "clubs", "events", "resources"] as const;
  const countsQueries = tables.map((t) =>
    supabase.from(t).select("*", { count: "exact", head: true })
  );

  const results = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    ...countsQueries
  ]) as any[];

  const profile = results[0]?.data;
  const countsResults = results.slice(1);

  const initialCounts = {
    profiles: countsResults[0].count || 0,
    clubs: countsResults[1].count || 0,
    events: countsResults[2].count || 0,
    resources: countsResults[3].count || 0,
    registrations: 0,
    opportunities: 0,
  };

  let adminStats = null;

  const [adminStatsResult, analytics] = await Promise.all([
    (async () => {
      if (profile?.role === "admin") {
        const [studentsRes, trainersRes] = await Promise.all([
          supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "student"),
          supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "trainer"),
        ]);
        return {
          totalStudents: studentsRes.count || 0,
          totalTrainers: trainersRes.count || 0,
        };
      }
      return null;
    })(),
    getAnalyticsData(supabase, user.id, profile?.role || "student")
  ]);

  adminStats = adminStatsResult;

  return (
    <DashboardShell>
      <DashboardClient
        initialCounts={initialCounts}
        profile={profile}
        user={user}
        adminStats={adminStats}
        analytics={analytics}
      />
    </DashboardShell>
  );
}
