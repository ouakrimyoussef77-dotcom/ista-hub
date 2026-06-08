import { SupabaseClient } from "@supabase/supabase-js";
import { Database } from "@/lib/supabase/types";

export type Event = Database["public"]["Tables"]["events"]["Row"];
export type EventInsert = Database["public"]["Tables"]["events"]["Insert"];
export type EventUpdate = Database["public"]["Tables"]["events"]["Update"];

export const eventsService = {
  async list(
    supabase: SupabaseClient<Database>,
    params?: {
      search?: string;
      category?: string;
      upcomingOnly?: boolean;
    }
  ) {
    let query = supabase
      .from("events")
      .select("*")
      .order("event_date", { ascending: true });

    if (params?.search) {
      query = query.or(`title.ilike.%${params.search}%,description.ilike.%${params.search}%,location.ilike.%${params.search}%`);
    }

    if (params?.category) {
      query = query.eq("category", params.category);
    }

    if (params?.upcomingOnly) {
      const today = new Date().toISOString();
      query = query.gte("event_date", today);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  },

  async getById(supabase: SupabaseClient<Database>, id: number) {
    const { data, error } = await supabase
      .from("events")
      .select("*, profiles:created_by(*)")
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  async create(supabase: SupabaseClient<Database>, event: EventInsert) {
    const { data, error } = await (supabase.from("events") as unknown as {
      insert: (values: EventInsert[]) => {
        select: () => {
          single: () => Promise<{ data: Event | null; error: unknown }>;
        };
      };
    }).insert([event]).select().single();

    if (error) throw error;
    return data;
  },

  async update(supabase: SupabaseClient<Database>, id: number, event: EventUpdate) {
    const { data, error } = await (supabase.from("events") as unknown as {
      update: (values: EventUpdate) => {
        eq: (column: "id", value: number) => {
          select: () => {
            single: () => Promise<{ data: Event | null; error: unknown }>;
          };
        };
      };
    }).update(event).eq("id", id).select().single();

    if (error) throw error;
    return data;
  },

  async delete(supabase: SupabaseClient<Database>, id: number) {
    const { error } = await supabase
      .from("events")
      .delete()
      .eq("id", id);

    if (error) throw error;
    return true;
  },
};
