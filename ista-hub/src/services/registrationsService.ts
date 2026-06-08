import { SupabaseClient } from "@supabase/supabase-js";
import { Database } from "@/lib/supabase/types";

export type Registration = Database["public"]["Tables"]["registrations"]["Row"];
export type RegistrationInsert = Database["public"]["Tables"]["registrations"]["Insert"];
export type RegistrationUpdate = Database["public"]["Tables"]["registrations"]["Update"];

export type RegistrationWithDetails = Registration & {
  events: Database["public"]["Tables"]["events"]["Row"] | null;
  profiles: Database["public"]["Tables"]["profiles"]["Row"] | null;
};

export const registrationsService = {
  async list(supabase: SupabaseClient<Database>, params?: { status?: string }): Promise<RegistrationWithDetails[]> {
    let query = supabase
      .from("registrations")
      .select("*, events:event_id(*), profiles:user_id(*)")
      .order("created_at", { ascending: false });

    if (params?.status) {
      query = query.eq("status", params.status);
    }

    const { data, error } = await query;
    if (error) throw error;
    return (data ?? []) as RegistrationWithDetails[];
  },

  async listByUser(
    supabase: SupabaseClient<Database>,
    userId: string
  ): Promise<{ event_id: number }[]> {
    const { data, error } = await supabase
      .from("registrations")
      .select("event_id")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return (data ?? []) as { event_id: number }[];
  },

  async listByEvent(supabase: SupabaseClient<Database>, eventId: number) {
    const { data, error } = await supabase
      .from("registrations")
      .select("*, profiles:user_id(*)")
      .eq("event_id", eventId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async create(
    supabase: SupabaseClient<Database>,
    registration: RegistrationInsert
  ) {
    const res = await (supabase.from("registrations") as unknown as {
      insert: (values: RegistrationInsert[]) => {
        select: () => {
          single: () => Promise<{ data: Registration | null; error: unknown }>;
        };
      };
    })
      .insert([registration])
      .select()
      .single();

    if (res.error) throw res.error;
    return res.data;
  },

  async updateStatus(
    supabase: SupabaseClient<Database>,
    id: number,
    status: string
  ) {
    const res = await (supabase.from("registrations") as unknown as {
      update: (values: { status: string }) => {
        eq: (column: "id", value: number) => {
          select: () => {
            single: () => Promise<{ data: Registration | null; error: unknown }>;
          };
        };
      };
    })
      .update({ status })
      .eq("id", id)
      .select()
      .single();

    if (res.error) throw res.error;
    return res.data;
  },

  async delete(supabase: SupabaseClient<Database>, id: number) {
    const { error } = await supabase
      .from("registrations")
      .delete()
      .eq("id", id);

    if (error) throw error;
    return true;
  },
};
