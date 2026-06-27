import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { profilesService } from "@/services/profilesService";
import { logger } from "@/lib/logger";
import { rateLimit, getClientIp, getRateLimitKey, RATE_LIMITS } from "@/lib/rate-limit";
import { logAuditEvent } from "@/lib/audit";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const { allowed } = await rateLimit(getRateLimitKey(ip, "admin-users"), RATE_LIMITS.moderate);
    if (!allowed) {
      return NextResponse.json(
        { error: "Trop de requêtes. Veuillez ralentir." },
        { status: 429 }
      );
    }

    const { userId, action } = await request.json();

    const supabase = await createClient();

    const { data: { user: caller } } = await supabase.auth.getUser();
    if (!caller) {
      return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
    }

    const callerProfile = (await profilesService.getById(supabase, caller.id)) as any;
    if (!callerProfile || callerProfile.role !== "admin") {
      return NextResponse.json({ error: "Accès refusé. Administrateur requis." }, { status: 403 });
    }

    if (!userId || !action) {
      return NextResponse.json({ error: "Paramètres manquants." }, { status: 400 });
    }

    if (userId === caller.id) {
      return NextResponse.json(
        { error: "Vous ne pouvez pas modifier votre propre compte administrateur." },
        { status: 400 }
      );
    }

    const targetProfile = (await profilesService.getById(supabase, userId)) as any;

    switch (action) {
      case "promote_trainer":
        await profilesService.update(supabase, userId, { role: "trainer" });
        logAuditEvent({ userId: caller.id, action: "user.promote", entityType: "user", entityId: userId, details: { from: targetProfile?.role, to: "trainer" }, ipAddress: ip });
        break;
      case "promote_club_leader":
        await profilesService.update(supabase, userId, { role: "club_leader" });
        logAuditEvent({ userId: caller.id, action: "user.promote", entityType: "user", entityId: userId, details: { from: targetProfile?.role, to: "club_leader" }, ipAddress: ip });
        break;
      case "promote_admin":
        await profilesService.update(supabase, userId, { role: "admin" });
        logAuditEvent({ userId: caller.id, action: "user.promote", entityType: "user", entityId: userId, details: { from: targetProfile?.role, to: "admin" }, ipAddress: ip });
        break;
      case "demote_student":
        await profilesService.update(supabase, userId, { role: "student" });
        logAuditEvent({ userId: caller.id, action: "user.demote", entityType: "user", entityId: userId, details: { from: targetProfile?.role, to: "student" }, ipAddress: ip });
        break;
      case "suspend":
        await profilesService.update(supabase, userId, { department: "Suspended" });
        logAuditEvent({ userId: caller.id, action: "user.suspend", entityType: "user", entityId: userId, details: { previousDepartment: targetProfile?.department }, ipAddress: ip });
        break;
      case "activate":
        await profilesService.update(supabase, userId, { department: "Active" });
        logAuditEvent({ userId: caller.id, action: "user.activate", entityType: "user", entityId: userId, details: { previousDepartment: targetProfile?.department }, ipAddress: ip });
        break;
      case "delete":
        try {
          if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
            const { createAdminClient } = await import("@/lib/supabase/admin");
            const adminClient = createAdminClient();
            const { error: deleteError } = await adminClient.auth.admin.deleteUser(userId);
            if (deleteError) throw deleteError;
            logger.info(`[Admin API] Successfully deleted auth user: ${userId}`);
          } else {
            logger.warn(`[Admin API] Service role key missing. Soft-deleting user: ${userId}`);
            await profilesService.update(supabase, userId, { department: "Deleted" });
          }
          logAuditEvent({
            userId: caller.id,
            action: "user.delete",
            entityType: "user",
            entityId: userId,
            details: { 
              deletedUserEmail: targetProfile?.email,
              method: process.env.SUPABASE_SERVICE_ROLE_KEY ? "hard_delete" : "soft_delete_fallback"
            },
            ipAddress: ip,
          });
        } catch (deleteErr: any) {
          logger.error("User deletion error, falling back to soft-delete:", deleteErr);
          await profilesService.update(supabase, userId, { department: "Deleted" });
          logAuditEvent({
            userId: caller.id,
            action: "user.delete",
            entityType: "user",
            entityId: userId,
            details: { deletedUserEmail: targetProfile?.email, error: deleteErr.message, fallback: true },
            ipAddress: ip,
          });
        }
        break;
      default:
        return NextResponse.json({ error: "Action inconnue." }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    logger.error("Admin action API error:", err);
    return NextResponse.json(
      { error: "Une erreur interne est survenue." },
      { status: 500 }
    );
  }
}
