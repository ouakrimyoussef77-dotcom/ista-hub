import { createClient } from "@/lib/supabase/server";
import { eventsService } from "@/services/eventsService";
import { registrationsService } from "@/services/registrationsService";
import DashboardShell from "@/components/layout/DashboardShell";
import EventsClient from "./EventsClient";

export default async function EventsPage() {
  const supabase = await createClient();

  // Load initial events list
  const initialEvents = await eventsService.list(supabase);

  // Load user registrations if logged in
  let initialRegistrations: number[] = [];
  const {
    data: { user },
  } = await supabase.auth.getUser();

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
