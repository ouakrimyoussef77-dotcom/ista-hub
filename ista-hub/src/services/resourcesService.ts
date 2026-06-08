import { SupabaseClient } from "@supabase/supabase-js";
import { Database } from "@/lib/supabase/types";

export type Resource = Database["public"]["Tables"]["resources"]["Row"];
export type ResourceInsert = Database["public"]["Tables"]["resources"]["Insert"];
export type ResourceUpdate = Database["public"]["Tables"]["resources"]["Update"];

export type ResourceWithProfile = Resource & {
  profiles: Database["public"]["Tables"]["profiles"]["Row"] | null;
};

export const resourcesService = {
  async list(
    supabase: SupabaseClient<Database>,
    params?: {
      search?: string;
      category?: string;
    }
  ): Promise<ResourceWithProfile[]> {
    let query = supabase
      .from("resources")
      .select("*, profiles:uploaded_by(*)")
      .order("created_at", { ascending: false });

    if (params?.search) {
      query = query.or(`title.ilike.%${params.search}%,description.ilike.%${params.search}%`);
    }

    if (params?.category) {
      query = query.eq("category", params.category);
    }

    const { data, error } = await query;
    if (error) throw error;
    return (data ?? []) as ResourceWithProfile[];
  },

  async getById(supabase: SupabaseClient<Database>, id: number) {
    const { data, error } = await supabase
      .from("resources")
      .select("*, profiles:uploaded_by(*)")
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  async create(supabase: SupabaseClient<Database>, resource: ResourceInsert) {
    const res = await (supabase.from("resources") as unknown as {
      insert: (values: ResourceInsert[]) => {
        select: () => {
          single: () => Promise<{ data: Resource | null; error: unknown }>;
        };
      };
    })
      .insert([resource])
      .select()
      .single();

    if (res.error) throw res.error;
    return res.data;
  },

  async update(
    supabase: SupabaseClient<Database>,
    id: number,
    resource: ResourceUpdate
  ) {
    const res = await (supabase.from("resources") as unknown as {
      update: (values: ResourceUpdate) => {
        eq: (column: "id", value: number) => {
          select: () => {
            single: () => Promise<{ data: Resource | null; error: unknown }>;
          };
        };
      };
    })
      .update(resource)
      .eq("id", id)
      .select()
      .single();

    if (res.error) throw res.error;
    return res.data;
  },

  async delete(supabase: SupabaseClient<Database>, id: number) {
    const { error } = await supabase
      .from("resources")
      .delete()
      .eq("id", id);

    if (error) throw error;
    return true;
  },
};
