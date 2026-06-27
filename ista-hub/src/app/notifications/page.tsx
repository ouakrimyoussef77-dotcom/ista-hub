import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { notificationsService } from "@/services/notificationsService";
import DashboardShell from "@/components/layout/DashboardShell";
import NotificationsClient from "./NotificationsClient";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Notifications",
  description: "Centre de notifications : messages, alertes et mises à jour académiques.",
};

export default async function NotificationsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Load initial notifications for the user
  const initialNotifications = await notificationsService.listByUser(supabase, user.id);

  return (
    <DashboardShell>
      <NotificationsClient initialNotifications={initialNotifications} />
    </DashboardShell>
  );
}
