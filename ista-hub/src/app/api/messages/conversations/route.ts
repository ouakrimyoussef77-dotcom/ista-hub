import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { rateLimit, getClientIp, getRateLimitKey, RATE_LIMITS } from "@/lib/rate-limit";
import { logAuditEvent } from "@/lib/audit";
import { messagingService } from "@/services/messagingService";


export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const { allowed } = await rateLimit(
      getRateLimitKey(ip, "conversations"),
      RATE_LIMITS.moderate
    );
    if (!allowed) {
      return NextResponse.json({ error: "Trop de requêtes. Réessayez plus tard." }, { status: 429 });
    }

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

    const payload = await request.json();
    const { member_ids, title, is_group, club_id } = payload;

    if (!member_ids || !Array.isArray(member_ids) || member_ids.length < 2) {
      return NextResponse.json(
        { error: "Au moins 2 participants sont requis" },
        { status: 400 }
      );
    }

    if (!member_ids.includes(user.id)) {
      member_ids.push(user.id);
    }

    const allMemberIds = [...new Set<string>(member_ids)];

    if (!is_group && allMemberIds.length === 2) {
      const existing = await messagingService.findDirectMessage(
        supabase,
        allMemberIds[0],
        allMemberIds[1]
      );
      if (existing) {
        return NextResponse.json({ conversation: existing, exists: true });
      }
    }

    const conversation = await messagingService.createConversation(supabase, {
      created_by: user.id,
      member_ids: allMemberIds,
      title: title ?? null,
      is_group: is_group ?? allMemberIds.length > 2,
      club_id: club_id ?? null,
    });

    if (!conversation) {
      return NextResponse.json({ error: "Erreur lors de la création" }, { status: 500 });
    }

    logAuditEvent({
      userId: user.id,
      action: "conversation.create",
      entityType: "conversation",
      entityId: conversation.id,
      details: { member_count: allMemberIds.length, is_group: !!is_group },
      ipAddress: ip,
    });

    return NextResponse.json({ conversation, exists: false }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Une erreur interne est survenue." },
      { status: 500 }
    );
  }
}
