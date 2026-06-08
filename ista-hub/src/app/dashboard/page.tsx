import { createClient } from "@/lib/supabase/server";
import DashboardShell from "@/components/layout/DashboardShell";
import DashboardClient from "./DashboardClient";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Load user profile information
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  // Load count statistics with graceful fallbacks
  const [
    profilesRes,
    clubsRes,
    eventsRes,
    registrationsRes,
    opportunitiesRes,
    resourcesRes
  ] = await Promise.all([
    supabase.from("profiles").select("*", { count: "exact", head: true }),
    supabase.from("clubs").select("*", { count: "exact", head: true }),
    supabase.from("events").select("*", { count: "exact", head: true }),
    supabase.from("registrations").select("*", { count: "exact", head: true }),
    supabase.from("opportunities").select("*", { count: "exact", head: true }),
    supabase.from("resources").select("*", { count: "exact", head: true }),
  ]);

  const initialCounts = {
    profiles: profilesRes.count || 0,
    clubs: clubsRes.count || 0,
    events: eventsRes.count || 0,
    registrations: registrationsRes.count || 0,
    opportunities: opportunitiesRes.count || 0,
    resources: resourcesRes.count || 0,
  };

  return (
    <DashboardShell>
      <DashboardClient
        initialCounts={initialCounts}
        profile={profile}
        user={user}
      />
    </DashboardShell>
  );
}
