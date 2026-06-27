import { SupabaseClient } from "@supabase/supabase-js";
import { Database } from "./supabase/types";

export type TableName = keyof Database["public"]["Tables"];

export function from<T extends TableName>(
  supabase: SupabaseClient<Database>,
  table: T
) {
  return supabase.from(table);
}
