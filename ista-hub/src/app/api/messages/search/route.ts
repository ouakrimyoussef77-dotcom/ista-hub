import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { messagingService } from "@/services/messagingService";

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q");

    if (!q || q.trim().length < 2) {
      return NextResponse.json({ results: [] });
    }

    const results = await messagingService.searchMessages(supabase, user.id, q.trim());

    return NextResponse.json({ results });
  } catch {
    return NextResponse.json(
      { error: "Une erreur interne est survenue." },
      { status: 500 }
    );
  }
}
