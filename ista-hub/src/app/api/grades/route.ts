import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { profilesService } from "@/services/profilesService";

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get("studentId");
    const moduleName = searchParams.get("module");

    let query = supabase
      .from("grades")
      .select("*, profiles:student_id(*)")
      .order("created_at", { ascending: false });

    if (studentId) query = query.eq("student_id", studentId);
    if (moduleName) query = query.eq("module", moduleName);

    const { data, error } = await query;
    if (error) throw error;

    return NextResponse.json(data || []);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
    }

    const profile = (await profilesService.getById(supabase, user.id)) as any;
    if (!profile || (profile.role !== "admin" && profile.role !== "trainer")) {
      return NextResponse.json({ error: "Action réservée aux formateurs et administrateurs" }, { status: 403 });
    }

    const payload = await request.json();
    const { id, student_id, module, cc1, cc2, exam, remark } = payload;

    if (!student_id || !module || cc1 === undefined || cc2 === undefined || exam === undefined) {
      return NextResponse.json({ error: "Tous les champs de notes sont requis" }, { status: 400 });
    }

    const valCC1 = Number(cc1);
    const valCC2 = Number(cc2);
    const valExam = Number(exam);

    if (isNaN(valCC1) || valCC1 < 0 || valCC1 > 20 ||
        isNaN(valCC2) || valCC2 < 0 || valCC2 > 20 ||
        isNaN(valExam) || valExam < 0 || valExam > 20) {
      return NextResponse.json({ error: "Les notes doivent être des nombres compris entre 0 et 20" }, { status: 400 });
    }

    if (id) {
      // Edit mode (Average is computed dynamically on DB generated column)
      const { data, error } = await (supabase.from("grades") as any)
        .update({
          cc1: valCC1,
          cc2: valCC2,
          exam: valExam,
          remark: remark || "",
          updated_at: new Date().toISOString()
        })
        .eq("id", id)
        .select("*, profiles:student_id(*)")
        .single();

      if (error) throw error;
      return NextResponse.json({ success: true, grade: data });
    } else {
      // Check if grade already exists for this student and module
      const { data: existing, error: fetchError } = await supabase
        .from("grades")
        .select("id")
        .eq("student_id", student_id)
        .eq("module", module.trim())
        .maybeSingle();

      if (fetchError) throw fetchError;

      if (existing) {
        return NextResponse.json({ error: "Une note existe déjà pour ce module et cet élève. Veuillez la modifier." }, { status: 400 });
      }

      // Add mode (Average is computed dynamically on DB generated column)
      const { data, error } = await (supabase.from("grades") as any)
        .insert([{
          student_id,
          module: module.trim(),
          cc1: valCC1,
          cc2: valCC2,
          exam: valExam,
          remark: remark || ""
        }])
        .select("*, profiles:student_id(*)")
        .single();

      if (error) throw error;
      return NextResponse.json({ success: true, grade: data });
    }
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
    }

    const profile = (await profilesService.getById(supabase, user.id)) as any;
    if (!profile || (profile.role !== "admin" && profile.role !== "trainer")) {
      return NextResponse.json({ error: "Action réservée aux formateurs et administrateurs" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Identifiant manquant" }, { status: 400 });
    }

    const { error } = await supabase
      .from("grades")
      .delete()
      .eq("id", id);

    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
