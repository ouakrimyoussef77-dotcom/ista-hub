import { SupabaseClient } from "@supabase/supabase-js";
import { Database } from "@/lib/supabase/types";
import { withContext } from "@/lib/logger";

const log = withContext("AITools");

function isTableNotFound(err: unknown): boolean {
  const e = err as { code?: string; message?: string };
  return e?.code === "PGRST205" || e?.code === "42P01" || e?.message?.includes?.("does not exist") || e?.message?.includes?.("relation") || false;
}

export type ToolContext = {
  userId: string;
  role: string;
  fullName: string | null;
  email: string;
};

export async function getNextCourse(
  supabase: SupabaseClient<Database>,
  ctx: ToolContext
): Promise<string> {
  try {
    const dayNames = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
    const now = new Date();
    const today = now.toLocaleDateString("en-CA");
    const currentTime = now.toTimeString().slice(0, 5);

    if (ctx.role === "student") {
      const { data: profile } = await (supabase.from("profiles") as any)
        .select("center, specialization")
        .eq("id", ctx.userId)
        .single();

      if (!profile) return "Je ne trouve pas votre profil.";

      const { data: schedules } = await (supabase.from("schedules") as any)
        .select("module, room, start_time, end_time, day, trainer_id, group_name")
        .eq("centre", profile.center)
        .eq("filiere", profile.specialization)
        .gte("day", today)
        .order("day", { ascending: true })
        .order("start_time", { ascending: true });

      if (!schedules || schedules.length === 0) {
        return "Aucun cours à venir trouvé dans votre emploi du temps.";
      }

      const upcoming = schedules.find((s: any) => {
        const [h, m] = s.start_time.split(":").map(Number);
        const [ch, cm] = currentTime.split(":").map(Number);
        if (s.day === today && (h > ch || (h === ch && m > cm))) return true;
        return s.day > today;
      });

      if (!upcoming) return "Aucun cours à venir aujourd'hui. Consultez votre emploi du temps complet.";

      const dayLabel = upcoming.day === today ? "aujourd'hui" : dayNames[new Date(upcoming.day).getDay()];
      const dateLabel = upcoming.day === today ? "" : ` (${new Date(upcoming.day).toLocaleDateString("fr-FR")})`;

      return `Votre prochain cours est **${upcoming.module}** ${dayLabel}${dateLabel} à **${upcoming.start_time}** en salle **${upcoming.room}**.`;
    } else {
      const { data: schedules } = await (supabase.from("schedules") as any)
        .select("module, room, start_time, end_time, day, group_name")
        .eq("trainer_id", ctx.userId)
        .gte("day", today)
        .order("day", { ascending: true })
        .order("start_time", { ascending: true });

      if (!schedules || schedules.length === 0) {
        return "Aucun cours à venir trouvé.";
      }

      const upcoming = schedules.find((s: any) => {
        const [h, m] = s.start_time.split(":").map(Number);
        const [ch, cm] = currentTime.split(":").map(Number);
        if (s.day === today && (h > ch || (h === ch && m > cm))) return true;
        return s.day > today;
      });

      if (!upcoming) return "Aucun cours à venir aujourd'hui.";

      const dayLabel = upcoming.day === today ? "aujourd'hui" : dayNames[new Date(upcoming.day).getDay()];
      return `Votre prochain cours est **${upcoming.module}** (${upcoming.group_name}) ${dayLabel} à **${upcoming.start_time}** en salle **${upcoming.room}**.`;
    }
  } catch (err: unknown) {
    log.error("getNextCourse error:", err);
    return "Je n'ai pas pu récupérer votre prochain cours. Veuillez réessayer.";
  }
}

export async function getAttendanceStats(
  supabase: SupabaseClient<Database>,
  ctx: ToolContext
): Promise<string> {
  try {
    let data: any[];
    const totalSessions = 30;

    if (ctx.role === "student") {
      const { data: records } = await (supabase.from("attendance") as any)
        .select("status")
        .eq("student_id", ctx.userId);
      data = records ?? [];
    } else {
      const { data: all } = await (supabase.from("attendance") as any)
        .select("status");
      data = all ?? [];
    }

    if (!data || data.length === 0) {
      return "Aucune donnée de présence trouvée.";
    }

    const present = data.filter((r: any) => r.status === "Present").length;
    const absent = data.filter((r: any) => r.status === "Absent").length;
    const late = data.filter((r: any) => r.status === "Late").length;
    const excused = data.filter((r: any) => r.status === "Excused").length;
    const rate = Math.round(((present + excused + late * 0.8) / data.length) * 100);

    let status = "excellente";
    if (rate < 75) status = "critique";
    else if (rate < 85) status = "faible";
    else if (rate < 95) status = "bonne";

    return `Votre taux de présence est de **${rate}%** (${status}). Sur ${data.length} séances : **${present}** présences, **${late}** retards, **${absent}** absences, **${excused}** excuses.`;
  } catch (err: unknown) {
    log.error("getAttendanceStats error:", err);
    return "Je n'ai pas pu récupérer vos statistiques de présence.";
  }
}

export async function getGradesSummary(
  supabase: SupabaseClient<Database>,
  ctx: ToolContext
): Promise<string> {
  try {
    let data: any[];

    if (ctx.role === "student") {
      const { data: grades } = await (supabase.from("grades") as any)
        .select("module, cc1, cc2, exam, average, remark")
        .eq("student_id", ctx.userId);
      data = grades ?? [];
    } else {
      const { data: grades } = await (supabase.from("grades") as any)
        .select("module, cc1, cc2, exam, average, remark, student_id, profiles:student_id(full_name)")
        .limit(50);
      data = grades ?? [];
    }

    if (!data || data.length === 0) {
      return "Aucune note trouvée.";
    }

    const modules = data.length;
    const avg = data.reduce((s: number, g: any) => s + g.average, 0) / modules;
    const passed = data.filter((g: any) => g.average >= 10).length;

    const lines = [`Vous avez **${modules}** modules notés avec une moyenne générale de **${avg.toFixed(2)}/20**.`];
    lines.push(`Modules validés : **${passed}**/${modules}.`);

    const top = [...data].sort((a: any, b: any) => b.average - a.average).slice(0, 3);
    lines.push(`Meilleurs modules : ${top.map((g: any) => `**${g.module}** (${g.average}/20)`).join(", ")}.`);

    return lines.join(" ");
  } catch (err: unknown) {
    log.error("getGradesSummary error:", err);
    return "Je n'ai pas pu récupérer vos notes.";
  }
}

export async function getUpcomingDeadlines(
  supabase: SupabaseClient<Database>,
  ctx: ToolContext
): Promise<string> {
  try {
    const today = new Date().toISOString();
    const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

    const { data: events } = await (supabase.from("events") as any)
      .select("title, event_date, location, category")
      .gte("event_date", today)
      .order("event_date", { ascending: true })
      .limit(10);

    if (!events || events.length === 0) {
      return "Aucun événement à venir cette semaine.";
    }

    const thisWeek = events.filter((e: any) => e.event_date <= nextWeek);
    if (thisWeek.length === 0) {
      return "Aucun événement prévu cette semaine.";
    }

    const lines = thisWeek.map((e: any) =>
      `- **${e.title}** — ${new Date(e.event_date).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}${e.location ? ` (${e.location})` : ""}`
    );

    return `Voici les événements à venir cette semaine :\n${lines.join("\n")}`;
  } catch (err: unknown) {
    log.error("getUpcomingDeadlines error:", err);
    return "Je n'ai pas pu récupérer les événements à venir.";
  }
}

export async function getClubActivities(
  supabase: SupabaseClient<Database>,
  ctx: ToolContext
): Promise<string> {
  try {
    const { data: memberships } = await (supabase.from("club_members") as any)
      .select("club_id, clubs:club_id(name, description)")
      .eq("user_id", ctx.userId);

    if (!memberships || memberships.length === 0) {
      return "Vous n'êtes membre d'aucun club. Rejoignez un club depuis la page Clubs !";
    }

    const names = memberships.map((m: any) => `**${m.clubs?.name ?? "Club"}**`).join(", ");
    return `Vous êtes membre de ${memberships.length} club(s) : ${names}.`;
  } catch (err: unknown) {
    log.error("getClubActivities error:", err);
    return "Je n'ai pas pu récupérer vos activités de clubs.";
  }
}

export async function getOpportunityRecommendations(
  supabase: SupabaseClient<Database>,
  ctx: ToolContext
): Promise<string> {
  try {
    const { data: opportunities } = await (supabase.from("opportunities") as any)
      .select("title, type, company, location, deadline, apply_url, description")
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(5);

    if (!opportunities || opportunities.length === 0) {
      return "Aucune opportunité disponible pour le moment.";
    }

    const typeLabel = (t: string) => t === "internship" ? "Stage" : t === "scholarship" ? "Bourse" : "Emploi";

    const lines = opportunities.map((o: any) => {
      let line = `- **${o.title}** (${typeLabel(o.type)})`;
      if (o.company) line += ` — ${o.company}`;
      if (o.location) line += ` 📍 ${o.location}`;
      if (o.deadline) line += ` — Date limite : ${new Date(o.deadline).toLocaleDateString("fr-FR")}`;
      if (o.description) line += `\n  ${o.description.slice(0, 100)}...`;
      return line;
    });

    return `Voici les dernières opportunités :\n${lines.join("\n")}`;
  } catch (err: unknown) {
    log.error("getOpportunityRecommendations error:", err);
    return "Je n'ai pas pu récupérer les opportunités.";
  }
}

export async function getClassPerformance(
  supabase: SupabaseClient<Database>,
  ctx: ToolContext
): Promise<string> {
  if (ctx.role === "student") {
    return "Cette fonctionnalité est réservée aux formateurs et administrateurs.";
  }

  try {
    const { data: grades } = await (supabase.from("grades") as any)
      .select(`
        student_id,
        module,
        average,
        profiles:student_id(full_name, email)
      `)
      .limit(100);

    if (!grades || grades.length === 0) {
      return "Aucune donnée de performance trouvée.";
    }

    const avg = grades.reduce((s: number, g: any) => s + g.average, 0) / grades.length;
    const atRisk = grades.filter((g: any) => g.average < 8);
    const byModule: Record<string, number[]> = {};

    for (const g of grades) {
      if (!byModule[g.module]) byModule[g.module] = [];
      byModule[g.module].push(g.average);
    }

    const moduleAvgs = Object.entries(byModule)
      .map(([m, avgs]) => ({ module: m, avg: avgs.reduce((a, b) => a + b, 0) / avgs.length }))
      .sort((a, b) => b.avg - a.avg);

    const lines = [
      `Performance globale — Moyenne générale : **${avg.toFixed(2)}/20** sur **${grades.length}** notes.`,
      `Étudiants à risque (< 8/20) : **${atRisk.length}**`,
      `Meilleur module : **${moduleAvgs[0]?.module}** (${moduleAvgs[0]?.avg.toFixed(2)}/20)`,
      moduleAvgs.length > 1 ? `Module à améliorer : **${moduleAvgs[moduleAvgs.length - 1]?.module}** (${moduleAvgs[moduleAvgs.length - 1]?.avg.toFixed(2)}/20)` : "",
    ].filter(Boolean);

    if (ctx.role === "admin" && atRisk.length > 0) {
      const names = atRisk.slice(0, 5).map((g: any) => g.profiles?.full_name ?? "Inconnu").join(", ");
      lines.push(`Étudiants les plus en difficulté : ${names}${atRisk.length > 5 ? ` et ${atRisk.length - 5} autres` : ""}.`);
    }

    return lines.join("\n");
  } catch (err: unknown) {
    log.error("getClassPerformance error:", err);
    return "Je n'ai pas pu récupérer les performances de la classe.";
  }
}

export async function getPlatformMetrics(
  supabase: SupabaseClient<Database>,
  ctx: ToolContext
): Promise<string> {
  if (ctx.role !== "admin") return "Cette fonctionnalité est réservée aux administrateurs.";

  try {
    const { count: profiles } = await supabase.from("profiles").select("*", { count: "exact", head: true });
    const { count: clubs } = await supabase.from("clubs").select("*", { count: "exact", head: true });
    const { count: events } = await supabase.from("events").select("*", { count: "exact", head: true });
    const { count: resources } = await supabase.from("resources").select("*", { count: "exact", head: true });

    const { data: attendanceData } = await supabase.from("attendance").select("status");
    const totalAttendance = attendanceData?.length ?? 0;
    const presentAttendance = attendanceData?.filter((r: any) => r.status === "Present").length ?? 0;
    const rate = totalAttendance > 0 ? Math.round((presentAttendance / totalAttendance) * 100) : 0;

    return [
      `**Métriques de la plateforme :**`,
      `- Profils : **${profiles ?? 0}**`,
      `- Clubs : **${clubs ?? 0}**`,
      `- Événements : **${events ?? 0}**`,
      `- Ressources : **${resources ?? 0}**`,
      `- Présence globale : **${rate}%**`,
    ].join("\n");
  } catch (err: unknown) {
    log.error("getPlatformMetrics error:", err);
    return "Je n'ai pas pu récupérer les métriques de la plateforme.";
  }
}

export async function getAttendanceAnomalies(
  supabase: SupabaseClient<Database>,
  ctx: ToolContext
): Promise<string> {
  if (ctx.role !== "admin") return "Cette fonctionnalité est réservée aux administrateurs.";

  try {
    const { data: all } = await (supabase.from("attendance") as any)
      .select("student_id, status, profiles:student_id(full_name)")
      .order("session_date", { ascending: false })
      .limit(200);

    if (!all || all.length === 0) {
      return "Aucune donnée de présence disponible.";
    }

    const byStudent: Record<string, { name: string; total: number; absent: number; recent: string[] }> = {};
    for (const r of all) {
      const sid = r.student_id;
      if (!byStudent[sid]) {
        byStudent[sid] = { name: r.profiles?.full_name ?? "Inconnu", total: 0, absent: 0, recent: [] };
      }
      byStudent[sid].total++;
      if (r.status === "Absent") byStudent[sid].absent++;
    }

    const anomalies = Object.values(byStudent)
      .filter((s) => s.total >= 5 && s.absent / s.total > 0.3)
      .sort((a, b) => b.absent / b.total - a.absent / a.total)
      .slice(0, 5);

    if (anomalies.length === 0) {
      return "Aucune anomalie de présence détectée. Tous les étudiants ont un taux de présence acceptable.";
    }

    const lines = anomalies.map(
      (s) => `- **${s.name}** — ${s.absent}/${s.total} absences (${Math.round((s.absent / s.total) * 100)}%)`
    );

    return `**Anomalies de présence détectées :**\n${lines.join("\n")}\n\nCes étudiants ont un taux d'absence supérieur à 30%.`;
  } catch (err: unknown) {
    log.error("getAttendanceAnomalies error:", err);
    return "Je n'ai pas pu analyser les anomalies de présence.";
  }
}

export async function getEngagementAnalytics(
  supabase: SupabaseClient<Database>,
  ctx: ToolContext
): Promise<string> {
  if (ctx.role !== "admin") return "Cette fonctionnalité est réservée aux administrateurs.";

  try {
    const { count: clubMembers } = await supabase.from("club_members").select("*", { count: "exact", head: true });
    const { count: registrations } = await supabase.from("registrations").select("*", { count: "exact", head: true });
    const { count: messages } = await (supabase.from("messages") as any).select("*", { count: "exact", head: true });

    const { data: profiles } = await supabase.from("profiles").select("role");
    const students = profiles?.filter((p: any) => p.role === "student").length ?? 0;
    const trainers = profiles?.filter((p: any) => p.role === "trainer").length ?? 0;

    return [
      `**Engagement sur la plateforme :**`,
      `- Étudiants : **${students}**`,
      `- Formateurs : **${trainers}**`,
      `- Adhésions aux clubs : **${clubMembers ?? 0}**`,
      `- Inscriptions aux événements : **${registrations ?? 0}**`,
      `- Messages échangés : **${messages ?? 0}**`,
    ].join("\n");
  } catch (err: unknown) {
    log.error("getEngagementAnalytics error:", err);
    return "Je n'ai pas pu récupérer les analytics d'engagement.";
  }
}

export async function getRiskDetection(
  supabase: SupabaseClient<Database>,
  ctx: ToolContext
): Promise<string> {
  if (ctx.role !== "admin") return "Cette fonctionnalité est réservée aux administrateurs.";

  try {
    const { data: grades } = await (supabase.from("grades") as any)
      .select("student_id, average, module, profiles:student_id(full_name, email)")
      .limit(200);

    const { data: attendance } = await (supabase.from("attendance") as any)
      .select("student_id, status")
      .limit(300);

    if (!grades || grades.length === 0) {
      return "Données insuffisantes pour la détection de risques.";
    }

    const studentRisk: Record<string, { name: string; email: string; gradeAvg: number; lowGrades: number; absences: number; totalAttendance: number }> = {};

    for (const g of grades) {
      if (!studentRisk[g.student_id]) {
        studentRisk[g.student_id] = {
          name: g.profiles?.full_name ?? "Inconnu",
          email: g.profiles?.email ?? "",
          gradeAvg: 0,
          lowGrades: 0,
          absences: 0,
          totalAttendance: 0,
        };
      }
    }

    for (const g of grades) {
      if (studentRisk[g.student_id]) {
        studentRisk[g.student_id].gradeAvg = g.average;
        if (g.average < 8) studentRisk[g.student_id].lowGrades++;
      }
    }

    if (attendance) {
      const attendanceMap: Record<string, { absences: number; total: number }> = {};
      for (const a of attendance) {
        if (!attendanceMap[a.student_id]) attendanceMap[a.student_id] = { absences: 0, total: 0 };
        attendanceMap[a.student_id].total++;
        if (a.status === "Absent") attendanceMap[a.student_id].absences++;
      }
      for (const [sid, stats] of Object.entries(attendanceMap)) {
        if (studentRisk[sid]) {
          studentRisk[sid].absences = stats.absences;
          studentRisk[sid].totalAttendance = stats.total;
        }
      }
    }

    const atRisk = Object.values(studentRisk)
      .filter((s) => (s.gradeAvg < 8 && s.lowGrades > 0) || (s.totalAttendance >= 5 && s.absences / s.totalAttendance > 0.4))
      .sort((a, b) => {
        const aScore = (a.gradeAvg < 8 ? (8 - a.gradeAvg) * 2 : 0) + (a.totalAttendance > 0 ? (a.absences / a.totalAttendance) * 10 : 0);
        const bScore = (b.gradeAvg < 8 ? (8 - b.gradeAvg) * 2 : 0) + (b.totalAttendance > 0 ? (b.absences / b.totalAttendance) * 10 : 0);
        return bScore - aScore;
      });

    if (atRisk.length === 0) {
      return "Aucun étudiant à risque détecté. Tous les étudiants ont des notes et une assiduité satisfaisantes.";
    }

    const lines = atRisk.slice(0, 5).map((s) => {
      const risks: string[] = [];
      if (s.gradeAvg < 8) risks.push(`notes faibles (${s.gradeAvg.toFixed(1)}/20)`);
      if (s.totalAttendance >= 5 && s.absences / s.totalAttendance > 0.4) risks.push(`absences élevées (${s.absences}/${s.totalAttendance})`);
      return `- **${s.name}** — ${risks.join(", ")}`;
    });

    return [
      `**Détection de risques — ${atRisk.length} étudiant(s) identifié(s) :**`,
      ...lines,
      atRisk.length > 5 ? `\n*Et ${atRisk.length - 5} autre(s) étudiant(s) à risque.*` : "",
      "\n*Recommandation : Programme de tutorat renforcé pour les étudiants à risque.*",
    ].filter(Boolean).join("\n");
  } catch (err: unknown) {
    log.error("getRiskDetection error:", err);
    return "Je n'ai pas pu effectuer la détection de risques.";
  }
}
