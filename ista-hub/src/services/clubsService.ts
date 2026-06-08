import { SupabaseClient } from "@supabase/supabase-js";
import { Database } from "@/lib/supabase/types";

export type Club = Database["public"]["Tables"]["clubs"]["Row"];
export type ClubInsert = Database["public"]["Tables"]["clubs"]["Insert"];
export type ClubUpdate = Database["public"]["Tables"]["clubs"]["Update"];

export const clubsService = {
  async list(supabase: SupabaseClient<Database>, params?: { search?: string }) {
    let query = supabase
      .from("clubs")
      .select("*")
      .order("created_at", { ascending: false });

    if (params?.search) {
      query = query.ilike("name", `%${params.search}%`);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  },

  async getById(supabase: SupabaseClient<Database>, id: number) {
    const { data, error } = await supabase
      .from("clubs")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  async create(supabase: SupabaseClient<Database>, club: ClubInsert) {
    const { data, error } = await (supabase.from("clubs") as unknown as {
      insert: (values: ClubInsert) => {
        select: () => { single: () => Promise<{ data: Club | null; error: unknown }> };
      };
    })
      .insert(club)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async update(supabase: SupabaseClient<Database>, id: number, club: ClubUpdate) {
    const { data, error } = await (supabase.from("clubs") as unknown as {
      update: (values: ClubUpdate) => {
        eq: (column: "id", value: number) => {
          select: () => { single: () => Promise<{ data: Club | null; error: unknown }> };
        };
      };
    })
      .update(club)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async delete(supabase: SupabaseClient<Database>, id: number) {
    const { error } = await supabase
      .from("clubs")
      .delete()
      .eq("id", id);

    if (error) throw error;
    return true;
  },
};
