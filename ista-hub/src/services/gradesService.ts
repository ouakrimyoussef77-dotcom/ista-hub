import { SupabaseClient } from "@supabase/supabase-js";
import { Database } from "@/lib/supabase/types";

export type Grade = Database["public"]["Tables"]["grades"]["Row"];
export type GradeInsert = Database["public"]["Tables"]["grades"]["Insert"];
export type GradeUpdate = Database["public"]["Tables"]["grades"]["Update"];

export type GradeWithStudent = Grade & {
  profiles?: Database["public"]["Tables"]["profiles"]["Row"] | null;
};

export const gradesService = {
  async list(
    supabase: SupabaseClient<Database>,
    params?: {
      studentId?: string;
      module?: string;
    }
  ): Promise<GradeWithStudent[]> {
    let query = supabase
      .from("grades")
      .select("*, profiles:student_id(*)")
      .order("created_at", { ascending: false });

    if (params?.studentId) {
      query = query.eq("student_id", params.studentId);
    }
    if (params?.module) {
      query = query.eq("module", params.module);
    }

    const { data, error } = await query;
    if (error) throw error;
    return (data || []) as GradeWithStudent[];
  },

  async create(supabase: SupabaseClient<Database>, grade: GradeInsert): Promise<Grade> {
    const { data, error } = await (supabase.from("grades") as any)
      .insert([grade])
      .select()
      .single();

    if (error) throw error;
    return data as Grade;
  },

  async update(supabase: SupabaseClient<Database>, id: string, grade: GradeUpdate): Promise<Grade> {
    const { data, error } = await (supabase.from("grades") as any)
      .update(grade)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return data as Grade;
  },

  async delete(supabase: SupabaseClient<Database>, id: string): Promise<boolean> {
    const { error } = await supabase
      .from("grades")
      .delete()
      .eq("id", id);

    if (error) throw error;
    return true;
  }
};
