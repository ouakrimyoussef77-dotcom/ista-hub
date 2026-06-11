import { SupabaseClient } from "@supabase/supabase-js";
import { Database } from "@/lib/supabase/types";

export type Schedule = Database["public"]["Tables"]["schedules"]["Row"];
export type ScheduleInsert = Database["public"]["Tables"]["schedules"]["Insert"];
export type ScheduleUpdate = Database["public"]["Tables"]["schedules"]["Update"];

export type ScheduleWithTrainer = Schedule & {
  profiles?: Database["public"]["Tables"]["profiles"]["Row"] | null;
};

export const schedulesService = {
  async list(
    supabase: SupabaseClient<Database>,
    params?: {
      center?: string;
      filiere?: string;
      group?: string;
      trainer?: string;
    }
  ): Promise<ScheduleWithTrainer[]> {
    let query = supabase
      .from("schedules")
      .select("id, centre, filiere, group_name, module, trainer_id, room, day, start_time, end_time, created_at, profiles:trainer_id(full_name)")
      .order("start_time", { ascending: true });

    if (params?.center) {
      query = query.eq("centre", params.center);
    }
    if (params?.filiere) {
      query = query.eq("filiere", params.filiere);
    }
    if (params?.group) {
      query = query.eq("group_name", params.group);
    }
    if (params?.trainer) {
      query = query.eq("trainer_id", params.trainer);
    }

    const { data, error } = await query;
    if (error) throw error;
    return (data || []) as ScheduleWithTrainer[];
  },

  async create(supabase: SupabaseClient<Database>, schedule: ScheduleInsert): Promise<Schedule> {
    const { data, error } = await (supabase.from("schedules") as any)
      .insert([schedule])
      .select()
      .single();

    if (error) throw error;
    return data as Schedule;
  },

  async update(supabase: SupabaseClient<Database>, id: string, schedule: ScheduleUpdate): Promise<Schedule> {
    const { data, error } = await (supabase.from("schedules") as any)
      .update(schedule)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return data as Schedule;
  },

  async delete(supabase: SupabaseClient<Database>, id: string): Promise<boolean> {
    const { error } = await supabase
      .from("schedules")
      .delete()
      .eq("id", id);

    if (error) throw error;
    return true;
  }
};
