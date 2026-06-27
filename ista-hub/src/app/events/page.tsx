import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { eventsService } from "@/services/eventsService";
import { registrationsService } from "@/services/registrationsService";
import DashboardShell from "@/components/layout/DashboardShell";
import EventsClient from "./EventsClient";

export const metadata: Metadata = {
  title: "Événements",
  description: "Découvrez les événements, séminaires et ateliers organisés à l'ISTA Kasba Tadla.",
};

export default async function EventsPage() {
  const supabase = await createClient();

  // Load initial events list and user concurrently
  const [initialEvents, { data: { user } }] = await Promise.all([
    eventsService.list(supabase),
    supabase.auth.getUser()
  ]);

  let initialRegistrations: any[] = [];
  if (user) {
    const userRegs = await registrationsService.listByUser(supabase, user.id);
    initialRegistrations = userRegs.map((r) => r.event_id);
  }

  return (
    <DashboardShell>
      <EventsClient
        initialEvents={initialEvents}
        initialRegistrations={initialRegistrations}
      />
    </DashboardShell>
  );
}
