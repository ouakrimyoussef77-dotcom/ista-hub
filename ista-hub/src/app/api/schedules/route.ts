import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { profilesService } from "@/services/profilesService";

// Helper to parse time string into minutes from midnight for easy comparison
function parseTimeToMinutes(timeStr: string): number {
  const [hours, minutes] = timeStr.split(":").map(Number);
  return hours * 60 + minutes;
}

// Overlap check
function hasOverlap(
  start1: string,
  end1: string,
  start2: string,
  end2: string
): boolean {
  const s1 = parseTimeToMinutes(start1);
  const e1 = parseTimeToMinutes(end1);
  const s2 = parseTimeToMinutes(start2);
  const e2 = parseTimeToMinutes(end2);
  return Math.max(s1, s2) < Math.min(e1, e2);
}

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    const { searchParams } = new URL(request.url);
    const centre = searchParams.get("center");
    const filiere = searchParams.get("filiere");
    const group = searchParams.get("group");
    const trainer = searchParams.get("trainer");

    let query = supabase
      .from("schedules")
      .select("id, centre, filiere, group_name, module, trainer_id, room, day, start_time, end_time, created_at, profiles:trainer_id(full_name)")
      .order("start_time", { ascending: true });

    if (centre) query = query.eq("centre", centre);
    if (filiere) query = query.eq("filiere", filiere);
    if (group) query = query.eq("group_name", group);
    if (trainer) {
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(trainer)) {
        console.warn(`Invalid trainer filter (not a UUID): ${trainer}`);
        return NextResponse.json([]);
      }
      query = query.eq("trainer_id", trainer);
    }

    const { data, error } = await query;
    if (error) throw error;

    // Map the database names to match schedules expectation (e.g. group to group_name)
    const list = (data || []).map((s: any) => ({
      ...s,
      center: s.centre,
      group: s.group_name,
      trainer: s.profiles?.full_name || "Formateur"
    }));

    return NextResponse.json(list);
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
    if (!profile || !["admin", "trainer"].includes(profile.role)) {
      return NextResponse.json({ error: "Action réservée aux administrateurs" }, { status: 403 });
    }

    const payload = await request.json();
    const { id, center, filiere, group, module, trainer, room, day, start_time, end_time } = payload;

    if (!center || !filiere || !group || !module || !trainer || !room || !day || !start_time || !end_time) {
      return NextResponse.json({ error: "Tous les champs sont requis" }, { status: 400 });
    }

    if (parseTimeToMinutes(start_time) >= parseTimeToMinutes(end_time)) {
      return NextResponse.json({ error: "L'heure de début doit être antérieure à l'heure de fin" }, { status: 400 });
    }

    // Fetch existing schedules to check for overlaps
    const { data: currentSchedules, error: fetchError } = await supabase
      .from("schedules")
      .select("*, profiles:trainer_id(*)")
      .eq("day", day)
      .eq("centre", center);

    if (fetchError) throw fetchError;

    // Conflict detection
    for (const item of (currentSchedules as any[] || [])) {
      // Skip editing self
      if (id && item.id === id) continue;

      // Room conflict check
      if (item.room === room && hasOverlap(start_time, end_time, item.start_time, item.end_time)) {
        return NextResponse.json({
          error: `Conflit de salle: La salle ${room} est déjà réservée de ${item.start_time} à ${item.end_time} pour le module "${item.module}"`
        }, { status: 400 });
      }

      // Trainer conflict check
      if (item.trainer_id === trainer && hasOverlap(start_time, end_time, item.start_time, item.end_time)) {
        const trainerName = item.profiles?.full_name || "Le formateur";
        return NextResponse.json({
          error: `Conflit de formateur: ${trainerName} est déjà programmé(e) de ${item.start_time} à ${item.end_time} pour le groupe ${item.group_name}`
        }, { status: 400 });
      }

      // Group conflict check
      if (item.group_name === group && item.filiere === filiere && hasOverlap(start_time, end_time, item.start_time, item.end_time)) {
        return NextResponse.json({
          error: `Conflit de classe: Le groupe ${group} a déjà un cours programmé de ${item.start_time} à ${item.end_time} (${item.module})`
        }, { status: 400 });
      }
    }

    const scheduleData = {
      centre: center,
      filiere,
      group_name: group,
      module,
      trainer_id: trainer,
      room,
      day,
      start_time,
      end_time,
      updated_at: new Date().toISOString()
    };

    if (id) {
      // Edit mode
      const { data, error } = await (supabase.from("schedules") as any)
        .update(scheduleData)
        .eq("id", id)
        .select("*, profiles:trainer_id(*)")
        .single();

      if (error) throw error;
      
      const mapped = {
        ...data,
        center: data.centre,
        group: data.group_name,
        trainer: data.profiles?.full_name || "Formateur"
      };
      
      return NextResponse.json({ success: true, schedule: mapped });
    } else {
      // Add mode
      const { data, error } = await (supabase.from("schedules") as any)
        .insert([scheduleData])
        .select("*, profiles:trainer_id(*)")
        .single();

      if (error) throw error;
      
      const mapped = {
        ...data,
        center: data.centre,
        group: data.group_name,
        trainer: data.profiles?.full_name || "Formateur"
      };

      return NextResponse.json({ success: true, schedule: mapped });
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
    if (!profile || !["admin", "trainer"].includes(profile.role)) {
      return NextResponse.json({ error: "Action réservée aux administrateurs" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Identifiant manquant" }, { status: 400 });
    }

    const { error } = await supabase
      .from("schedules")
      .delete()
      .eq("id", id);

    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
