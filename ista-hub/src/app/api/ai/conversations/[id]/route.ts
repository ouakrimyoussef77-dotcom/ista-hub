import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { applyRateLimit, RATE_LIMITS, logRateLimitEvent } from "@/lib/rate-limit";
import { getConversationMessages, updateConversationTitle, deleteConversation } from "@/services/aiService";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single() as unknown as { data: { role: string } | null };

    const rateCheck = await applyRateLimit(request, user.id, profile?.role, RATE_LIMITS.moderate);
    if (!rateCheck.passed) {
      await logRateLimitEvent(rateCheck.identifier, `/api/ai/conversations/${id}`, "blocked", user.id);
      return rateCheck.response!;
    }

    const messages = await getConversationMessages(supabase, id);
    return NextResponse.json({ messages });
  } catch {
    return NextResponse.json(
      { error: "Une erreur interne est survenue." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

    const payload = await request.json();
    if (!payload.title?.trim()) {
      return NextResponse.json({ error: "Titre requis" }, { status: 400 });
    }

    await updateConversationTitle(supabase, id, payload.title.trim());
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Une erreur interne est survenue." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

    await deleteConversation(supabase, id);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Une erreur interne est survenue." },
      { status: 500 }
    );
  }
}
