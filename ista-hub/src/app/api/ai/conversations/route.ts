import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { applyRateLimit, RATE_LIMITS, logRateLimitEvent } from "@/lib/rate-limit";
import { logger } from "@/lib/logger";
import { listConversations, createConversation } from "@/services/aiService";

export async function GET(request: Request) {
  try {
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
      await logRateLimitEvent(rateCheck.identifier, "/api/ai/conversations", "blocked", user.id);
      return rateCheck.response!;
    }

    const conversations = await listConversations(supabase, user.id);
    return NextResponse.json({ conversations });
  } catch {
    return NextResponse.json(
      { error: "Une erreur interne est survenue." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single() as unknown as { data: { role: string } | null };

    const rateCheck = await applyRateLimit(request, user.id, profile?.role, RATE_LIMITS.generous);
    if (!rateCheck.passed) {
      await logRateLimitEvent(rateCheck.identifier, "/api/ai/conversations", "blocked", user.id);
      return rateCheck.response!;
    }

    const payload = await request.json();
    if (!payload.title?.trim()) {
      return NextResponse.json({ error: "Titre requis" }, { status: 400 });
    }

    const id = await createConversation(supabase, user.id, payload.title);

    if (!id) return NextResponse.json({ error: "Erreur de création" }, { status: 500 });
    return NextResponse.json({ id }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Une erreur interne est survenue." },
      { status: 500 }
    );
  }
}
