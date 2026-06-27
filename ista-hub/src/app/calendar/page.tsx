import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import DashboardShell from "@/components/layout/DashboardShell";
import CalendarClient from "./CalendarClient";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Calendrier",
  description: "Calendrier intelligent des cours, événements et échéances académiques.",
};

export default async function CalendarPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [
    { data: events },
    { data: schedules }
  ] = await Promise.all([
    (supabase.from("events") as any).select("id, title, description, location, event_date, category").order("event_date", { ascending: true }),
    (supabase.from("schedules") as any).select("id, module, room, day, start_time, end_time, profiles:trainer_id(full_name)").order("day", { ascending: true })
  ]);

  return (
    <DashboardShell>
      <CalendarClient
        initialEvents={events || []}
        initialSchedules={schedules || []}
        initialDate={new Date().toISOString()}
      />
    </DashboardShell>
  );
}
