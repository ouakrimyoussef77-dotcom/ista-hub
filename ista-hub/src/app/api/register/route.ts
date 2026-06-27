import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { profilesService } from "@/services/profilesService";
import { logger } from "@/lib/logger";
import { rateLimit, getClientIp, getRateLimitKey, RATE_LIMITS } from "@/lib/rate-limit";
import { logAuditEvent } from "@/lib/audit";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const { allowed } = await rateLimit(getRateLimitKey(ip, "register"), RATE_LIMITS.strict);
    if (!allowed) {
      return NextResponse.json(
        { error: "Trop de tentatives. Veuillez réessayer dans une minute." },
        { status: 429 }
      );
    }

    const { fullName, email, password, center, specialization } = await request.json();

    if (!fullName || fullName.trim().length < 3) {
      return NextResponse.json(
        { error: "Le nom complet doit contenir au moins 3 caractères." },
        { status: 400 }
      );
    }
    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Veuillez saisir une adresse email valide." },
        { status: 400 }
      );
    }
    if (!password || password.length < 6) {
      return NextResponse.json(
        { error: "Le mot de passe doit contenir au moins 6 caractères." },
        { status: 400 }
      );
    }

    const allowedCenters = [
      "ISTA Kasba Tadla", "ISTA Beni Mellal", "ISTA Khouribga",
      "ISTA Fquih Ben Salah", "ISTA Azilal", "ISTA Khenifra"
    ];
    if (!allowedCenters.includes(center)) {
      return NextResponse.json({ error: "Centre selectionné invalide." }, { status: 400 });
    }

    const allowedSpecs = [
      "Développement Digital", "Infrastructure Digitale", "Gestion des Entreprises",
      "Administration Réseaux", "Électromécanique",
      "Électricité de Maintenance Industrielle", "Génie Civil"
    ];
    if (!allowedSpecs.includes(specialization)) {
      return NextResponse.json({ error: "Filière selectionnée invalide." }, { status: 400 });
    }

    const supabase = await createClient();

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${new URL(request.url).origin}/auth/callback`,
        data: { full_name: fullName, role: "student" }
      }
    });

    if (authError) {
      return NextResponse.json({ error: authError.message }, { status: 400 });
    }

    if (!authData.user) {
      return NextResponse.json({ error: "Erreur lors de la création de l'utilisateur." }, { status: 400 });
    }

    await profilesService.upsert(supabase, {
      id: authData.user.id,
      email,
      full_name: fullName,
      role: "student",
      center,
      specialization,
      bio: "",
      avatar_url: null,
      department: "Active"
    });

    logAuditEvent({
      userId: authData.user.id,
      action: "user.register",
      entityType: "user",
      entityId: authData.user.id,
      details: { email, center, specialization },
      ipAddress: ip,
    });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    logger.error("Registration API error:", err);

    if (err?.code === "23505" || err?.message?.includes?.("duplicate key")) {
      return NextResponse.json(
        { error: "Un compte avec cette adresse email existe déjà." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: err?.message || "Une erreur interne est survenue." },
      { status: 500 }
    );
  }
}
