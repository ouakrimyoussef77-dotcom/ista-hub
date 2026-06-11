import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { profilesService } from "@/services/profilesService";

export async function POST(request: Request) {
  try {
    const { fullName, email, password, center, specialization } = await request.json();

    // 1. Server-side validation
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

    // Validate center selection
    const allowedCenters = [
      "ISTA Kasba Tadla",
      "ISTA Beni Mellal",
      "ISTA Khouribga",
      "ISTA Fquih Ben Salah",
      "ISTA Azilal",
      "ISTA Khenifra"
    ];
    if (!allowedCenters.includes(center)) {
      return NextResponse.json({ error: "Centre selectionné invalide." }, { status: 400 });
    }

    // Validate specialization selection
    const allowedSpecs = [
      "Développement Digital",
      "Infrastructure Digitale",
      "Gestion des Entreprises",
      "Administration Réseaux",
      "Électromécanique",
      "Électricité de Maintenance Industrielle",
      "Génie Civil"
    ];
    if (!allowedSpecs.includes(specialization)) {
      return NextResponse.json({ error: "Filière selectionnée invalide." }, { status: 400 });
    }

    // 2. Instantiate Supabase server client
    const supabase = await createClient();

    // 3. Create user in Supabase Auth (hardcode role metadata to 'student' representing Stagiaire)
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${new URL(request.url).origin}/auth/callback`,
        data: {
          full_name: fullName,
          role: "student" // Hardcoded role in JWT metadata
        }
      }
    });

    if (authError) {
      return NextResponse.json({ error: authError.message }, { status: 400 });
    }

    if (!authData.user) {
      return NextResponse.json({ error: "Erreur lors de la création de l'utilisateur." }, { status: 400 });
    }

    // 4. Create or update profile entry in database
    // Using upsert to handle the case where a database trigger on auth.users
    // may have already created a profiles row for this user.
    await profilesService.upsert(supabase, {
      id: authData.user.id,
      email,
      full_name: fullName,
      role: "student", // Force role in DB profile
      center,
      specialization,
      bio: "",
      avatar_url: null,
      department: "Active" // Repurpose department column to store account status
    });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("Registration API error:", err);

    // Handle duplicate key / unique constraint violations gracefully
    if (err?.code === "23505" || err?.message?.includes?.(("duplicate key"))) {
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
