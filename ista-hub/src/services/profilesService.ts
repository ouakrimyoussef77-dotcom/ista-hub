import { SupabaseClient } from "@supabase/supabase-js";
import { Database } from "@/lib/supabase/types";

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type ProfileInsert = Database["public"]["Tables"]["profiles"]["Insert"];
export type ProfileUpdate = Database["public"]["Tables"]["profiles"]["Update"];

export const profilesService = {
  async list(
    supabase: SupabaseClient<Database>,
    params?: {
      search?: string;
      role?: string | string[];
      page?: number;
      limit?: number;
    }
  ) {
    const page = params?.page || 1;
    const limit = params?.limit || 10;
    const offset = (page - 1) * limit;

    let query = supabase
      .from("profiles")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false });

    if (params?.search) {
      query = query.or(
        `full_name.ilike.%${params.search}%,email.ilike.%${params.search}%,center.ilike.%${params.search}%`
      );
    }

    if (params?.role) {
      if (Array.isArray(params.role)) {
        query = query.in("role", params.role);
      } else {
        query = query.eq("role", params.role);
      }
    }

    const { data, error, count } = await query.range(offset, offset + limit - 1);

    if (error) throw error;

    return {
      data: data || [],
      count: count || 0,
      page,
      limit,
      totalPages: Math.ceil((count || 0) / limit),
    };
  },

  async getById(supabase: SupabaseClient<Database>, id: string) {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  async getByEmail(supabase: SupabaseClient<Database>, email: string) {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("email", email)
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  async create(supabase: SupabaseClient<Database>, profile: ProfileInsert) {
    const { data, error } = await (supabase.from("profiles") as unknown as {
      insert: (values: ProfileInsert) => {
        select: () => {
          single: () => Promise<{ data: Profile | null; error: null }>;
        };
      };
    }).insert(profile).select().single();

    if (error) throw error;
    return data;
  },

  async upsert(supabase: SupabaseClient<Database>, profile: ProfileInsert) {
    const existing = await this.getById(supabase, profile.id);
    if (existing) {
      return this.update(supabase, profile.id, profile);
    }
    return this.create(supabase, profile);
  },

  async update(supabase: SupabaseClient<Database>, id: string, profile: ProfileUpdate) {
    const { data, error } = await (supabase.from("profiles") as unknown as {
      update: (values: ProfileUpdate) => {
        eq: (column: "id", value: string) => {
          select: () => {
          single: () => Promise<{ data: Profile | null; error: unknown }>;
          };
        };
      };
    }).update(profile).eq("id", id).select().single();

    if (error) throw error;
    return data;
  },

  async delete(supabase: SupabaseClient<Database>, id: string) {
    const { error } = await supabase
      .from("profiles")
      .delete()
      .eq("id", id);

    if (error) throw error;
    return true;
  },
};
