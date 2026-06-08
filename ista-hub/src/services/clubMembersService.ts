import { SupabaseClient } from "@supabase/supabase-js";
import { Database } from "@/lib/supabase/types";

export type ClubMember = Database["public"]["Tables"]["club_members"]["Row"];
export type ClubMemberInsert = Database["public"]["Tables"]["club_members"]["Insert"];
export type ClubMemberWithProfile = ClubMember & {
  profiles: Database["public"]["Tables"]["profiles"]["Row"] | null;
};

export const clubMembersService = {
  async listMembers(
    supabase: SupabaseClient<Database>,
    clubId: number
  ): Promise<Array<ClubMemberWithProfile>> {
    const { data, error } = await supabase
      .from("club_members")
      .select("*, profiles:user_id(*)")
      .eq("club_id", clubId);

    if (error) throw error;
    return (data as Array<ClubMemberWithProfile>) || [];
  },

  async listUserClubs(
    supabase: SupabaseClient<Database>,
    userId: string
  ): Promise<Array<{ club_id: number }>> {
    const { data, error } = await supabase
      .from("club_members")
      .select("club_id")
      .eq("user_id", userId);

    if (error) throw error;
    return (data as Array<{ club_id: number }>) || [];
  },

  async joinClub(supabase: SupabaseClient<Database>, clubId: number, userId: string) {
    const { data, error } = await (supabase.from("club_members") as unknown as {
      insert: (
        values: ClubMemberInsert[]
      ) => {
        select: () => {
          single: () => Promise<{
            data: ClubMember | null;
            error: { message: string } | null;
          }>;
        };
      };
    }).insert([
      {
        club_id: clubId,
        user_id: userId,
      } as unknown as ClubMemberInsert,
    ])
    .select()
    .single();

    if (error) throw error;
    return data;
  },

  async leaveClub(supabase: SupabaseClient<Database>, clubId: number, userId: string) {
    const { error } = await supabase
      .from("club_members")
      .delete()
      .eq("club_id", clubId)
      .eq("user_id", userId);

    if (error) throw error;
    return true;
  },

  async checkMembership(supabase: SupabaseClient<Database>, clubId: number, userId: string) {
    const { data, error } = await supabase
      .from("club_members")
      .select("id")
      .eq("club_id", clubId)
      .eq("user_id", userId)
      .maybeSingle();

    if (error) throw error;
    return !!data;
  },
};
