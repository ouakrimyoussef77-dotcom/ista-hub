import { SupabaseClient } from "@supabase/supabase-js";
import { Database } from "@/lib/supabase/types";

export type Opportunity = Database["public"]["Tables"]["opportunities"]["Row"];
export type OpportunityInsert = Database["public"]["Tables"]["opportunities"]["Insert"];
export type OpportunityUpdate = Database["public"]["Tables"]["opportunities"]["Update"];

export const opportunitiesService = {
  async list(
    supabase: SupabaseClient<Database>,
    params?: {
      search?: string;
      type?: string;
      status?: string;
    }
  ) {
    let query = supabase
      .from("opportunities")
      .select("*")
      .order("created_at", { ascending: false });

    if (params?.search) {
      query = query.or(
        `title.ilike.%${params.search}%,description.ilike.%${params.search}%,company.ilike.%${params.search}%,location.ilike.%${params.search}%`
      );
    }

    if (params?.type) {
      query = query.eq("type", params.type);
    }

    if (params?.status) {
      query = query.eq("status", params.status);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  },

  async getById(supabase: SupabaseClient<Database>, id: number) {
    const { data, error } = await supabase
      .from("opportunities")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  async create(supabase: SupabaseClient<Database>, opportunity: OpportunityInsert) {
    const res = await (supabase.from("opportunities") as unknown as {
      insert: (values: OpportunityInsert[]) => {
        select: () => {
          single: () => Promise<{ data: Opportunity | null; error: unknown }>;
        };
      };
    })
      .insert([opportunity])
      .select()
      .single();

    if (res.error) throw res.error;
    return res.data;
  },

  async update(
    supabase: SupabaseClient<Database>,
    id: number,
    opportunity: OpportunityUpdate
  ) {
    const res = await (supabase.from("opportunities") as unknown as {
      update: (values: OpportunityUpdate) => {
        eq: (column: "id", value: number) => {
          select: () => {
            single: () => Promise<{ data: Opportunity | null; error: unknown }>;
          };
        };
      };
    })
      .update(opportunity)
      .eq("id", id)
      .select()
      .single();

    if (res.error) throw res.error;
    return res.data;
  },

  async delete(supabase: SupabaseClient<Database>, id: number) {
    const { error } = await supabase
      .from("opportunities")
      .delete()
      .eq("id", id);

    if (error) throw error;
    return true;
  },
};
