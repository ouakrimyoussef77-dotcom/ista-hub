import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { profilesService } from "@/services/profilesService";
import { logger } from "@/lib/logger";
import { rateLimit, getClientIp, getRateLimitKey, RATE_LIMITS } from "@/lib/rate-limit";
import { logAuditEvent } from "@/lib/audit";

function parseTimeToMinutes(timeStr: string): number {
  const [hours, minutes] = timeStr.split(":").map(Number);
  return hours * 60 + minutes;
}

function hasOverlap(start1: string, end1: string, start2: string, end2: string): boolean {
  const s1 = parseTimeToMinutes(start1), e1 = parseTimeToMinutes(end1);
  const s2 = parseTimeToMinutes(start2), e2 = parseTimeToMinutes(end2);
  return Math.max(s1, s2) < Math.min(e1, e2);
}

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
    }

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
        logger.warn(`Invalid trainer filter (not a UUID): ${trainer}`);
        return NextResponse.json({ error: "Invalid trainer ID format" }, { status: 400 });
      }
      query = query.eq("trainer_id", trainer);
    }

    const { data, error } = await query;
    if (error) throw error;

    const list = (data || []).map((s: any) => ({
      ...s, center: s.centre, group: s.group_name, trainer: s.profiles?.full_name || "Formateur"
    }));

    return NextResponse.json(list);
  } catch {
    return NextResponse.json({ error: "Une erreur interne est survenue." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const { allowed } = await rateLimit(getRateLimitKey(ip, "schedules"), RATE_LIMITS.moderate);
    if (!allowed) {
      return NextResponse.json({ error: "Trop de requêtes. Veuillez ralentir." }, { status: 429 });
    }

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

    const { data: currentSchedules, error: fetchError } = await supabase
      .from("schedules")
      .select("*, profiles:trainer_id(*)")
      .eq("day", day)
      .eq("centre", center);

    if (fetchError) throw fetchError;

    for (const item of (currentSchedules as any[] || [])) {
      if (id && item.id === id) continue;

      if (item.room === room && hasOverlap(start_time, end_time, item.start_time, item.end_time)) {
        return NextResponse.json({
          error: `Conflit de salle: La salle ${room} est déjà réservée de ${item.start_time} à ${item.end_time} pour le module "${item.module}"`
        }, { status: 400 });
      }

      if (item.trainer_id === trainer && hasOverlap(start_time, end_time, item.start_time, item.end_time)) {
        const trainerName = item.profiles?.full_name || "Le formateur";
        return NextResponse.json({
          error: `Conflit de formateur: ${trainerName} est déjà programmé(e) de ${item.start_time} à ${item.end_time} pour le groupe ${item.group_name}`
        }, { status: 400 });
      }

      if (item.group_name === group && item.filiere === filiere && hasOverlap(start_time, end_time, item.start_time, item.end_time)) {
        return NextResponse.json({
          error: `Conflit de classe: Le groupe ${group} a déjà un cours programmé de ${item.start_time} à ${item.end_time} (${item.module})`
        }, { status: 400 });
      }
    }

    const scheduleData = {
      centre: center, filiere, group_name: group, module,
      trainer_id: trainer, room, day, start_time, end_time,
      updated_at: new Date().toISOString()
    };

    if (id) {
      const { data, error } = await (supabase.from("schedules") as any)
        .update(scheduleData)
        .eq("id", id)
        .select("*, profiles:trainer_id(*)")
        .single();

      if (error) throw error;

      logAuditEvent({ userId: user.id, action: "schedule.update", entityType: "schedule", entityId: id, details: { module, day, start_time }, ipAddress: ip });

      return NextResponse.json({
        success: true, schedule: { ...data, center: data.centre, group: data.group_name, trainer: data.profiles?.full_name || "Formateur" }
      });
    } else {
      const { data, error } = await (supabase.from("schedules") as any)
        .insert([scheduleData])
        .select("*, profiles:trainer_id(*)")
        .single();

      if (error) throw error;

      logAuditEvent({ userId: user.id, action: "schedule.create", entityType: "schedule", entityId: data?.id, details: { module, day, start_time }, ipAddress: ip });

      return NextResponse.json({
        success: true, schedule: { ...data, center: data.centre, group: data.group_name, trainer: data.profiles?.full_name || "Formateur" }
      });
    }
  } catch {
    return NextResponse.json({ error: "Une erreur interne est survenue." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const ip = getClientIp(request);
    const { allowed } = await rateLimit(getRateLimitKey(ip, "schedules"), RATE_LIMITS.moderate);
    if (!allowed) {
      return NextResponse.json({ error: "Trop de requêtes. Veuillez ralentir." }, { status: 429 });
    }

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

    const { error } = await supabase.from("schedules").delete().eq("id", id);
    if (error) throw error;

    logAuditEvent({ userId: user.id, action: "schedule.delete", entityType: "schedule", entityId: id, ipAddress: ip });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Une erreur interne est survenue." }, { status: 500 });
  }
}
