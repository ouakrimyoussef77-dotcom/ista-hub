import { createClient } from "@/lib/supabase/server";
import { logger } from "@/lib/logger";

export type AuditAction =
  | "user.login"
  | "user.logout"
  | "user.register"
  | "user.promote"
  | "user.demote"
  | "user.suspend"
  | "user.activate"
  | "user.delete"
  | "grade.create"
  | "grade.update"
  | "grade.delete"
  | "schedule.create"
  | "schedule.update"
  | "schedule.delete"
  | "attendance.mark"
  | "event.create"
  | "event.update"
  | "event.delete"
  | "club.create"
  | "club.update"
  | "club.delete"
  | "resource.create"
  | "resource.update"
  | "resource.delete"
  | "opportunity.create"
  | "opportunity.update"
  | "opportunity.delete"
  | "password.reset"
  | "profile.update"
  | "conversation.create"
  | "message.send"
  | "message.delete";

export interface AuditEntry {
  userId: string;
  action: AuditAction;
  entityType: string;
  entityId?: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
}

export async function logAuditEvent(entry: AuditEntry) {
  try {
    const supabase = await createClient();
    const { error } = await supabase.from("activity_logs").insert({
      user_id: entry.userId,
      action: entry.action,
      entity_type: entry.entityType,
      entity_id: entry.entityId || null,
      details: entry.details || {},
      ip_address: entry.ipAddress || null,
    } as any);

    if (error) {
      logger.error("[Audit] Failed to log event:", error.message);
    }
  } catch (err) {
    logger.error("[Audit] Error logging event:", err);
  }
}

export async function getRecentActivity(
  limit = 20,
  filters?: { action?: string; userId?: string }
) {
  const supabase = await createClient();
  let query = supabase
    .from("activity_logs")
    .select("*, profiles:user_id(full_name, email, role)")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (filters?.action) query = query.eq("action", filters.action);
  if (filters?.userId) query = query.eq("user_id", filters.userId);

  const { data, error } = await query;
  if (error) throw error;
  return (data || []) as any[];
}
