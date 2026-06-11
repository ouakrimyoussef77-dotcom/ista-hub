import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { profilesService } from "@/services/profilesService";

export async function POST(request: Request) {
  try {
    const { userId, action } = await request.json();

    const supabase = await createClient();

    // 1. Get calling user details and verify admin permissions
    const {
      data: { user: caller },
    } = await supabase.auth.getUser();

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

    // Don't allow admins to change their own role or status
    if (userId === caller.id) {
      return NextResponse.json(
        { error: "Vous ne pouvez pas modifier votre propre compte administrateur." },
        { status: 400 }
      );
    }

    // 2. Perform actions
    switch (action) {
      case "promote_trainer":
        await profilesService.update(supabase, userId, { role: "trainer" });
        break;
      case "promote_admin":
        await profilesService.update(supabase, userId, { role: "admin" });
        break;
      case "demote_student":
        await profilesService.update(supabase, userId, { role: "student" });
        break;
      case "suspend":
        await profilesService.update(supabase, userId, { department: "Suspended" });
        break;
      case "activate":
        await profilesService.update(supabase, userId, { department: "Active" });
        break;
      case "delete":
        await profilesService.delete(supabase, userId);
        break;
      default:
        return NextResponse.json({ error: "Action inconnue." }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("Admin action API error:", err);
    return NextResponse.json(
      { error: err.message || "Une erreur interne est survenue." },
      { status: 500 }
    );
  }
}
