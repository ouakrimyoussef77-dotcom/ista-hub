import { createClient } from "@/lib/supabase/server";
import { registrationsService } from "@/services/registrationsService";
import DashboardShell from "@/components/layout/DashboardShell";
import RegistrationsClient from "./RegistrationsClient";

export default async function RegistrationsPage() {
  const supabase = await createClient();

  // Load initial registrations list
  const initialRegistrations = await registrationsService.list(supabase);

  return (
    <DashboardShell>
      <RegistrationsClient initialRegistrations={initialRegistrations} />
    </DashboardShell>
  );
}
