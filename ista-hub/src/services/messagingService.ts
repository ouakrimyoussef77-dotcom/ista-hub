import { SupabaseClient } from "@supabase/supabase-js";
import { Database } from "@/lib/supabase/types";
import { withContext } from "@/lib/logger";

const log = withContext("Messaging");

export type Conversation = Database["public"]["Tables"]["conversations"]["Row"];
export type ConversationInsert = Database["public"]["Tables"]["conversations"]["Insert"];
export type ConversationMember = Database["public"]["Tables"]["conversation_members"]["Row"];
export type Message = Database["public"]["Tables"]["messages"]["Row"];
export type MessageInsert = Database["public"]["Tables"]["messages"]["Insert"];
export type Attachment = Database["public"]["Tables"]["attachments"]["Row"];
export type MessageRead = Database["public"]["Tables"]["message_reads"]["Row"];

export interface ConversationWithLastMessage extends Conversation {
  members: Pick<ConversationMember, "user_id" | "last_read_at" | "is_admin">[];
  last_message: Pick<Message, "id" | "content" | "created_at" | "sender_id"> | null;
  unread_count: number;
  other_member: { id: string; full_name: string | null; avatar_url: string | null; role: string } | null;
}

export interface MessageWithSender extends Message {
  sender: { id: string; full_name: string | null; avatar_url: string | null; role: string } | null;
  attachments: Pick<Attachment, "id" | "file_name" | "file_size" | "file_type" | "file_url">[];
  reply_to_message: Pick<Message, "id" | "content" | "sender_id"> & {
    sender: { full_name: string | null } | null;
  } | null;
  read_by: { user_id: string; read_at: string }[];
}

export interface Profile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  role: string;
  email?: string;
  department?: string | null;
}

function isTableNotFound(err: unknown): boolean {
  const e = err as { code?: string; message?: string };
  return e?.code === "PGRST205" || e?.code === "42P01" || e?.message?.includes?.("does not exist") || e?.message?.includes?.("relation") || false;
}

export const messagingService = {
  async getConversations(
    supabase: SupabaseClient<Database>,
    userId: string
  ): Promise<ConversationWithLastMessage[]> {
    try {
      const { data, error } = await (supabase as any).rpc("get_user_conversations_v2", { user_uuid: userId });
      if (error) {
        log.warn("get_user_conversations_v2 RPC failed, running JS fallback:", error.message);
        return this.getConversationsFallback(supabase, userId);
      }
      return (data as any) || [];
    } catch (err) {
      log.error("RPC exception, running JS fallback:", err);
      return this.getConversationsFallback(supabase, userId);
    }
  },

  async getConversationsFallback(
    supabase: SupabaseClient<Database>,
    userId: string
  ): Promise<ConversationWithLastMessage[]> {
    try {
      const { data: memberships, error: memError } = await (supabase
        .from("conversation_members") as any)
        .select("conversation_id, last_read_at, is_admin, user_id")
        .eq("user_id", userId);

      if (memError) {
        if (isTableNotFound(memError)) return [];
        throw memError;
      }

      if (!memberships?.length) return [];
      const conversationIds = memberships.map((m: any) => m.conversation_id);

      const { data: conversations, error: convError } = await (supabase
        .from("conversations") as any)
        .select("*")
        .in("id", conversationIds)
        .order("last_message_at", { ascending: false });

      if (convError) throw convError;

      const result = await Promise.all((conversations ?? []).map(async (conv: any) => {
        const membership = memberships.find((m: any) => m.conversation_id === conv.id);
        const lastReadAt = membership?.last_read_at ?? conv.created_at;

        const [unreadRes, messageRes, membersRes] = await Promise.all([
          supabase.from("messages").select("*", { count: "exact", head: true }).eq("conversation_id", conv.id).gt("created_at", lastReadAt),
          supabase.from("messages").select("id, content, created_at, sender_id").eq("conversation_id", conv.id).eq("is_deleted", false).order("created_at", { ascending: false }).limit(1),
          supabase.from("conversation_members").select("user_id, last_read_at, is_admin").eq("conversation_id", conv.id)
        ]);

        let otherMember = null;
        if (!conv.is_group && membersRes.data) {
          const other = (membersRes.data as any[]).find((m: any) => m.user_id !== userId);
          if (other) {
            const { data: prof } = await supabase.from("profiles").select("id, full_name, avatar_url, role").eq("id", other.user_id).maybeSingle();
            otherMember = prof;
          }
        }

        return {
          ...conv,
          members: membersRes.data ?? [],
          last_message: messageRes.data?.[0] ?? null,
          unread_count: unreadRes.count ?? 0,
          other_member: otherMember,
        };
      }));

      return result.sort(
        (a, b) =>
          new Date(b.last_message_at ?? b.created_at).getTime() -
          new Date(a.last_message_at ?? a.created_at).getTime()
      );
    } catch (err: unknown) {
      log.error("getConversationsFallback error:", err);
      return [];
    }
  },

  async getMessages(
    supabase: SupabaseClient<Database>,
    conversationId: string,
    options?: { before?: string; limit?: number }
  ): Promise<MessageWithSender[]> {
    try {
      const msgLimit = options?.limit ?? 50;
      let query = (supabase
        .from("messages") as any)
        .select(`
          *,
          sender:profiles!sender_id(id, full_name, avatar_url, role),
          attachments(id, file_name, file_size, file_type, file_url),
          reply_to_message:messages!reply_to(id, content, sender_id, sender:profiles!sender_id(full_name)),
          read_by:message_reads(user_id, read_at)
        `)
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: false })
        .limit(msgLimit);

      if (options?.before) {
        query = query.lt("created_at", options.before);
      }

      const { data, error } = await query;

      if (error) {
        if (isTableNotFound(error)) return [];
        throw error;
      }

      return (data as MessageWithSender[])?.reverse() ?? [];
    } catch (err: unknown) {
      log.error("getMessages error:", err);
      return [];
    }
  },

  async sendMessage(
    supabase: SupabaseClient<Database>,
    params: {
      conversation_id: string;
      sender_id: string;
      content: string;
      reply_to?: string | null;
    }
  ): Promise<Message | null> {
    try {
      const { data, error } = await (supabase
        .from("messages") as any)
        .insert({
          conversation_id: params.conversation_id,
          sender_id: params.sender_id,
          content: params.content,
          reply_to: params.reply_to ?? null,
        })
        .select()
        .single();

      if (error) throw error;

      await (supabase
        .from("conversations") as any)
        .update({
          last_message_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", params.conversation_id);

      return data as Message | null;
    } catch (err: unknown) {
      log.error("sendMessage error:", err);
      throw err;
    }
  },

  async createConversation(
    supabase: SupabaseClient<Database>,
    params: {
      created_by: string;
      member_ids: string[];
      title?: string | null;
      is_group?: boolean;
      club_id?: number | null;
    }
  ): Promise<Conversation | null> {
    try {
      const isGroup = params.is_group ?? params.member_ids.length > 2;
      let title = params.title ?? null;

      if (!isGroup && !title) {
        const otherId = params.member_ids.find((id) => id !== params.created_by) ?? "";
        const { data: otherProf } = await (supabase
          .from("profiles") as any)
          .select("full_name")
          .eq("id", otherId)
          .single();
        title = otherProf?.full_name ?? "Discussion";
      }

      const conversationId = crypto.randomUUID();

      const { error: convError } = await (supabase
        .from("conversations") as any)
        .insert({
          id: conversationId,
          title,
          is_group: isGroup,
          club_id: params.club_id ?? null,
          created_by: params.created_by,
        });

      if (convError) throw convError;

      const memberRows = params.member_ids.map((userId) => ({
        conversation_id: conversationId,
        user_id: userId,
        is_admin: userId === params.created_by,
      }));

      const { error: memError } = await (supabase
        .from("conversation_members") as any)
        .insert(memberRows);

      if (memError) throw memError;

      const now = new Date().toISOString();
      return {
        id: conversationId,
        title,
        is_group: isGroup,
        club_id: params.club_id ?? null,
        created_by: params.created_by,
        created_at: now,
        updated_at: now,
        last_message_at: now,
      } as Conversation;
    } catch (err: unknown) {
      log.error("createConversation error:", err);
      throw err;
    }
  },

  async markAsRead(
    supabase: SupabaseClient<Database>,
    conversationId: string,
    userId: string,
    messageIds?: string[]
  ): Promise<void> {
    try {
      const now = new Date().toISOString();

      await (supabase
        .from("conversation_members") as any)
        .update({ last_read_at: now })
        .eq("conversation_id", conversationId)
        .eq("user_id", userId);

      if (messageIds?.length) {
        const { data: existing } = await (supabase
          .from("message_reads") as any)
          .select("message_id")
          .eq("user_id", userId)
          .in("message_id", messageIds);

        const existingIds = new Set((existing ?? []).map((r: any) => r.message_id));
        const newReads = messageIds
          .filter((mid) => !existingIds.has(mid))
          .map((message_id) => ({ message_id, user_id: userId }));

        if (newReads.length) {
          await (supabase.from("message_reads") as any).insert(newReads);
        }
      }
    } catch (err: unknown) {
      log.error("markAsRead error:", err);
    }
  },

  async getUnreadCount(
    supabase: SupabaseClient<Database>,
    userId: string
  ): Promise<number> {
    try {
      const { data, error } = await (supabase as any).rpc("get_unread_message_count", { user_uuid: userId });
      if (error) {
        log.warn("get_unread_message_count RPC failed, running JS fallback:", error.message);
        return this.getUnreadCountFallback(supabase, userId);
      }
      return (data as number) || 0;
    } catch (err) {
      log.error("getUnreadCount exception, running JS fallback:", err);
      return this.getUnreadCountFallback(supabase, userId);
    }
  },

  async getUnreadCountFallback(
    supabase: SupabaseClient<Database>,
    userId: string
  ): Promise<number> {
    try {
      const { data: memberships, error: memError } = await (supabase
        .from("conversation_members") as any)
        .select("conversation_id, last_read_at")
        .eq("user_id", userId);

      if (memError) {
        if (isTableNotFound(memError)) return 0;
        throw memError;
      }

      if (!memberships?.length) return 0;

      const counts = await Promise.all(memberships.map(async (mem: any) => {
        const { count } = await (supabase
          .from("messages") as any)
          .select("*", { count: "exact", head: true })
          .eq("conversation_id", mem.conversation_id)
          .gt("created_at", mem.last_read_at);
        return count ?? 0;
      }));

      return counts.reduce((acc, c) => acc + c, 0);
    } catch (err: unknown) {
      log.error("getUnreadCountFallback error:", err);
      return 0;
    }
  },

  async searchMessages(
    supabase: SupabaseClient<Database>,
    userId: string,
    query: string
  ): Promise<MessageWithSender[]> {
    try {
      const { data: memberships } = await (supabase
        .from("conversation_members") as any)
        .select("conversation_id")
        .eq("user_id", userId);

      if (!memberships?.length) return [];

      const convIds = memberships.map((m: any) => m.conversation_id);

      const { data, error } = await (supabase
        .from("messages") as any)
        .select(`
          *,
          sender:profiles!sender_id(id, full_name, avatar_url, role),
          attachments(id, file_name, file_size, file_type, file_url),
          read_by:message_reads(user_id, read_at)
        `)
        .in("conversation_id", convIds)
        .eq("is_deleted", false)
        .ilike("content", `%${query}%`)
        .order("created_at", { ascending: false })
        .limit(30);

      if (error) {
        if (isTableNotFound(error)) return [];
        throw error;
      }

      return (data as MessageWithSender[]) ?? [];
    } catch (err: unknown) {
      log.error("searchMessages error:", err);
      return [];
    }
  },

  async findDirectMessage(
    supabase: SupabaseClient<Database>,
    userId1: string,
    userId2: string
  ): Promise<Conversation | null> {
    try {
      // Try RPC first (requires migration 20260627000001 to be applied)
      const { data, error } = await (supabase as any)
        .rpc("find_direct_conversation", { user_a: userId1, user_b: userId2 });

      if (!error && data) {
        return data as Conversation | null;
      }

      // Fallback: use get_user_conversations_v2 (already SECURITY DEFINER)
      log.warn("find_direct_conversation RPC unavailable, using get_user_conversations_v2 fallback");
      return this.findDirectMessageFallback(supabase, userId1, userId2);
    } catch (err: unknown) {
      log.error("findDirectMessage error:", err);
      return null;
    }
  },

  async findDirectMessageFallback(
    supabase: SupabaseClient<Database>,
    userId1: string,
    userId2: string
  ): Promise<Conversation | null> {
    try {
      const { data, error } = await (supabase as any)
        .rpc("get_user_conversations_v2", { user_uuid: userId1 });

      if (error) {
        log.warn("get_user_conversations_v2 fallback failed:", error.message);
        return null;
      }

      const convs: any[] = data || [];
      const shared = convs.find((c: any) =>
        !c.is_group &&
        c.members?.some((m: any) => m.user_id === userId2)
      );

      if (!shared) return null;

      return {
        id: shared.id,
        title: shared.title,
        is_group: shared.is_group,
        club_id: shared.club_id,
        created_by: shared.created_by,
        created_at: shared.created_at,
        updated_at: shared.updated_at,
        last_message_at: shared.last_message_at,
      } as Conversation;
    } catch (err: unknown) {
      log.error("findDirectMessageFallback error:", err);
      return null;
    }
  },

  async deleteMessage(
    supabase: SupabaseClient<Database>,
    messageId: string,
    userId: string
  ): Promise<boolean> {
    try {
      const { error } = await (supabase
        .from("messages") as any)
        .update({
          is_deleted: true,
          content: "",
          edited_at: new Date().toISOString(),
        })
        .eq("id", messageId)
        .eq("sender_id", userId);

      if (error) throw error;
      return true;
    } catch (err: unknown) {
      log.error("deleteMessage error:", err);
      return false;
    }
  },

  async getProfiles(
    supabase: SupabaseClient<Database>,
    search?: string
  ): Promise<Profile[]> {
    try {
      let query = (supabase.from("public_profiles") as any)
        .select("id, full_name, avatar_url, role, department")
        .limit(20);
      if (search) {
        query = query.ilike("full_name", `%${search}%`);
      }
      const { data, error } = await query;
      if (error) throw error;
      return (data ?? []) as Profile[];
    } catch (err: unknown) {
      log.error("getProfiles error:", err);
      return [];
    }
  },
};
