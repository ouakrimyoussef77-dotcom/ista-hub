import { createClient } from "@/lib/supabase/server";
import DashboardShell from "@/components/layout/DashboardShell";
import DashboardClient from "./DashboardClient";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = (await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle()) as { data: any };

  const tables = ["profiles", "clubs", "events", "registrations", "opportunities", "resources"] as const;
  const countsQueries = tables.map((t) =>
    supabase.from(t).select("*", { count: "exact", head: true })
  );
  const countsResults = await Promise.all(countsQueries);

  const initialCounts = {
    profiles: countsResults[0].count || 0,
    clubs: countsResults[1].count || 0,
    events: countsResults[2].count || 0,
    registrations: countsResults[3].count || 0,
    opportunities: countsResults[4].count || 0,
    resources: countsResults[5].count || 0,
  };

  let adminStats = null;

  if (profile?.role === "admin") {
    const [studentsRes, trainersRes] = await Promise.all([
      supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "student"),
      supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "trainer"),
    ]);

    adminStats = {
      totalStudents: studentsRes.count || 0,
      totalTrainers: trainersRes.count || 0,
    };
  }

  return (
    <DashboardShell>
      <DashboardClient
        initialCounts={initialCounts}
        profile={profile}
        user={user}
        adminStats={adminStats}
      />
    </DashboardShell>
  );
}
