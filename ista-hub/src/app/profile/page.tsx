import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import DashboardShell from "@/components/layout/DashboardShell";
import ProfileDetailClient from "./ProfileDetailClient";

export const metadata: Metadata = {
  title: "Profil",
  description: "Votre profil académique complet : informations personnelles, notes et assiduité.",
};

export default async function ProfilePage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [
    { data: profile },
    { data: grades },
    { data: attendance },
    { data: clubMemberships },
    { data: registrations }
  ] = await Promise.all([
    (supabase.from("profiles") as any).select("*").eq("id", user.id).maybeSingle(),
    (supabase.from("grades") as any).select("module, cc1, cc2, exam, average").eq("student_id", user.id).order("created_at", { ascending: false }),
    (supabase.from("attendance") as any).select("session_date, status").eq("student_id", user.id).order("session_date", { ascending: false }).limit(100),
    (supabase.from("club_members") as any).select("club_id, joined_at, clubs(name)").eq("user_id", user.id),
    (supabase.from("registrations") as any).select("event_id, status, created_at, events(title, event_date)").eq("user_id", user.id).order("created_at", { ascending: false }).limit(10)
  ]);

  // Compute attendance stats
  const totalDays = attendance?.length || 0;
  const presentDays = attendance ? (attendance as any[]).filter((a: any) => a.status === "Present" || a.status === "Excused").length : 0;
  const attendanceRate = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 100;

  // Compute grade stats
  const totalModules = grades?.length || 0;
  const avgGrade = grades && grades.length > 0
    ? Math.round((grades as any[]).reduce((s: number, g: any) => s + g.average, 0) / grades.length * 10) / 10
    : 0;
  const passedModules = grades ? (grades as any[]).filter((g: any) => g.average >= 10).length : 0;

  return (
    <DashboardShell>
      <ProfileDetailClient
        profile={profile}
        grades={grades || []}
        attendanceStats={{ totalDays, presentDays, attendanceRate }}
        gradeStats={{ totalModules, avgGrade, passedModules }}
        clubMemberships={clubMemberships || []}
        registrations={registrations || []}
      />
    </DashboardShell>
  );
}
