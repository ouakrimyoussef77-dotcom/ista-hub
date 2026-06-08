import { SupabaseClient } from "@supabase/supabase-js";
import { Database } from "@/lib/supabase/types";

export type DbNotification = Database["public"]["Tables"]["notifications"]["Row"];
export type DbNotificationInsert = Database["public"]["Tables"]["notifications"]["Insert"];

export const notificationsService = {
  async listByUser(supabase: SupabaseClient<Database>, userId: string) {
    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async getUnreadCount(supabase: SupabaseClient<Database>, userId: string) {
    const { count, error } = await supabase
      .from("notifications")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("is_read", false);

    if (error) throw error;
    return count || 0;
  },

  async markAsRead(supabase: SupabaseClient<Database>, id: number) {
    const { data, error } = await (supabase.from("notifications") as unknown as {
      update: (values: { is_read: boolean }) => {
        eq: (column: "id", value: number) => {
          select: () => {
            single: () => Promise<{ data: DbNotification | null; error: unknown }>;
          };
        };
      };
    }).update({ is_read: true }).eq("id", id).select().single();

    if (error) throw error;
    return data;
  },

  async markAllAsRead(supabase: SupabaseClient<Database>, userId: string) {
    const res = await (supabase.from("notifications") as unknown as {
      update: (values: { is_read: boolean }) => {
        eq: (column: "user_id", value: string) => {
          eq: (column2: "is_read", value2: boolean) => {
            select: () => Promise<{ data: DbNotification[] | null; error: unknown }>;
          };
        };
      };
    })
      .update({ is_read: true })
      .eq("user_id", userId)
      .eq("is_read", false)
      .select();

    if (res.error) throw res.error;
    return res.data || [];
  },

  async create(supabase: SupabaseClient<Database>, notification: DbNotificationInsert) {
    const res = await (supabase.from("notifications") as unknown as {
      insert: (values: DbNotificationInsert[]) => {
        select: () => {
          single: () => Promise<{ data: DbNotification | null; error: unknown }>;
        };
      };
    })
      .insert([notification])
      .select()
      .single();

    if (res.error) throw res.error;
    return res.data;
  },
};
