import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { logger } from "@/lib/logger";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
    }

    const subscription = await request.json();

    const { error } = await supabase.from("push_subscriptions").upsert(
      {
        user_id: user.id,
        subscription: JSON.stringify(subscription),
        updated_at: new Date().toISOString(),
      } as any,
      { onConflict: "user_id" }
    );

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (err) {
    logger.error("Failed to save push subscription:", err);
    return NextResponse.json(
      { error: "Une erreur interne est survenue." },
      { status: 500 }
    );
  }
}
