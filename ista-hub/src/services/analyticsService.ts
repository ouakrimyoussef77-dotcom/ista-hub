import { SupabaseClient } from "@supabase/supabase-js";
import { Database } from "@/lib/supabase/types";

export interface AttendanceTrend {
  month: string;
  taux: number;
}

export interface GradeDistribution {
  module: string;
  average: number;
  students: number;
}

export interface UpcomingDeadline {
  title: string;
  date: string;
  type: "event" | "opportunity" | "schedule";
  href: string;
}

export interface ActivityEvent {
  action: string;
  user: string;
  time: Date;
}

export interface AnalyticsData {
  attendanceTrends: AttendanceTrend[];
  gradeDistribution: GradeDistribution[];
  upcomingDeadlines: UpcomingDeadline[];
  recentActivity: ActivityEvent[];
  clubParticipation: { name: string; membres: number }[];
}

export async function getAnalyticsData(
  supabase: SupabaseClient<Database>,
  userId: string,
  role: string
): Promise<AnalyticsData> {
  const now = new Date();
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 6, 1);

  const attendancePromise = fetchAttendanceTrends(supabase, userId, role, sixMonthsAgo);
  const gradesPromise = fetchGradeDistribution(supabase, userId, role);
  const deadlinesPromise = fetchUpcomingDeadlines(supabase);
  const activityPromise = fetchRecentActivity(supabase);
  const clubsPromise = fetchClubParticipation(supabase);

  const [attendanceTrends, gradeDistribution, upcomingDeadlines, recentActivity, clubParticipation] =
    await Promise.all([
      attendancePromise,
      gradesPromise,
      deadlinesPromise,
      activityPromise,
      clubsPromise,
    ]);

  return { attendanceTrends, gradeDistribution, upcomingDeadlines, recentActivity, clubParticipation };
}

type AttendanceRecord = { session_date: string; status: string };
type GradeRecord = { module: string; average: number };

async function fetchAttendanceTrends(
  supabase: SupabaseClient<Database>,
  userId: string,
  role: string,
  since: Date
): Promise<AttendanceTrend[]> {
  try {
    let q = supabase.from("attendance")
      .select("session_date, status")
      .gte("session_date", since.toISOString().split("T")[0]);

    if (role === "student") {
      q = q.eq("student_id", userId);
    }

    const { data, error } = await q;

    const records = (data || []) as AttendanceRecord[];
    if (error || records.length === 0) return getDefaultAttendanceTrends();

    const monthly: Record<string, { total: number; present: number }> = {};
    const months = ["Sep", "Oct", "Nov", "Déc", "Jan", "Fév", "Mar", "Avr"];

    for (const record of records) {
      const date = new Date(record.session_date);
      const monthIdx = (date.getMonth() - 8 + 12) % 12;
      if (monthIdx < 0 || monthIdx >= months.length) continue;
      const key = months[monthIdx];
      if (!monthly[key]) monthly[key] = { total: 0, present: 0 };
      monthly[key].total++;
      if (record.status === "Present" || record.status === "Excused") {
        monthly[key].present++;
      }
    }

    return months.map((month) => ({
      month,
      taux: monthly[month]
        ? Math.round((monthly[month].present / monthly[month].total) * 100)
        : 100,
    }));
  } catch {
    return getDefaultAttendanceTrends();
  }
}

function getDefaultAttendanceTrends(): AttendanceTrend[] {
  return [
    { month: "Sep", taux: 92 },
    { month: "Oct", taux: 88 },
    { month: "Nov", taux: 95 },
    { month: "Déc", taux: 85 },
    { month: "Jan", taux: 91 },
    { month: "Fév", taux: 94 },
    { month: "Mar", taux: 89 },
    { month: "Avr", taux: 96 },
  ];
}

async function fetchGradeDistribution(
  supabase: SupabaseClient<Database>,
  userId: string,
  role: string
): Promise<GradeDistribution[]> {
  try {
    let q = supabase.from("grades")
      .select("module, average, student_id");

    if (role === "student") {
      q = q.eq("student_id", userId);
    }

    const { data, error } = await q;
    const records = (data || []) as GradeRecord[];
    if (error || records.length === 0) return [];

    const byModule: Record<string, { total: number; count: number }> = {};
    for (const g of records) {
      if (!byModule[g.module]) byModule[g.module] = { total: 0, count: 0 };
      byModule[g.module].total += g.average;
      byModule[g.module].count++;
    }

    return Object.entries(byModule)
      .map(([module, { total, count }]) => ({
        module,
        average: Math.round((total / count) * 10) / 10,
        students: count,
      }))
      .sort((a, b) => b.average - a.average)
      .slice(0, 10);
  } catch {
    return [];
  }
}

type EventRecord = { title: string; event_date: string; created_at: string };
type OppRecord = { title: string; deadline: string | null };
type ProfileRecord = { full_name: string | null; created_at: string };
type ClubRecord = { id: number; name: string; created_at: string };

async function fetchUpcomingDeadlines(
  supabase: SupabaseClient<Database>
): Promise<UpcomingDeadline[]> {
  const today = new Date().toISOString().split("T")[0];
  const deadlines: UpcomingDeadline[] = [];

  try {
    const { data } = await supabase.from("events")
      .select("title, event_date")
      .gte("event_date", today)
      .order("event_date", { ascending: true })
      .limit(5);

    const events = (data || []) as EventRecord[];
    for (const e of events) {
      deadlines.push({ title: e.title, date: e.event_date, type: "event" as const, href: "/events" });
    }
  } catch { /* ignore */ }

  try {
    const { data } = await supabase.from("opportunities")
      .select("title, deadline")
      .not("deadline", "is", null)
      .gte("deadline", today)
      .order("deadline", { ascending: true })
      .limit(5);

    const opps = (data || []) as OppRecord[];
    for (const o of opps) {
      if (o.deadline) {
        deadlines.push({ title: o.title, date: o.deadline, type: "opportunity" as const, href: "/opportunities" });
      }
    }
  } catch { /* ignore */ }

  return deadlines.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).slice(0, 8);
}

async function fetchRecentActivity(
  supabase: SupabaseClient<Database>
): Promise<ActivityEvent[]> {
  const activities: ActivityEvent[] = [];
  const limit = 5;

  try {
    const { data } = await supabase.from("profiles")
      .select("full_name, created_at")
      .order("created_at", { ascending: false })
      .limit(limit);

    const profiles = (data || []) as ProfileRecord[];
    for (const p of profiles) {
      activities.push({ action: "Nouvel utilisateur inscrit", user: p.full_name || "Inconnu", time: new Date(p.created_at) });
    }
  } catch { /* ignore */ }

  try {
    const { data } = await supabase.from("events")
      .select("title, created_at")
      .order("created_at", { ascending: false })
      .limit(limit);

    const events = (data || []) as EventRecord[];
    for (const e of events) {
      activities.push({ action: `Événement créé: ${e.title}`, user: "Système", time: new Date(e.created_at) });
    }
  } catch { /* ignore */ }

  try {
    const { data } = await supabase.from("clubs")
      .select("name, created_at")
      .order("created_at", { ascending: false })
      .limit(limit);

    const clubs = (data || []) as ClubRecord[];
    for (const c of clubs) {
      activities.push({ action: `Club créé: ${c.name}`, user: "Système", time: new Date(c.created_at) });
    }
  } catch { /* ignore */ }

  return activities.sort((a, b) => b.time.getTime() - a.time.getTime()).slice(0, 8);
}

async function fetchClubParticipation(
  supabase: SupabaseClient<Database>
): Promise<{ name: string; membres: number }[]> {
  try {
    const { data, error } = await supabase
      .from("clubs")
      .select("name, club_members(count)");

    if (error || !data) return [];

    return (data as any[])
      .map((club) => ({
        name: club.name,
        membres: club.club_members?.[0]?.count || 0,
      }))
      .sort((a, b) => b.membres - a.membres);
  } catch {
    return [];
  }
}

export async function getAdminInsights(
  supabase: SupabaseClient<Database>
) {
  const tables = ["profiles", "clubs", "events", "registrations", "resources", "club_members", "attendance"] as const;
  const results = await Promise.all(
    tables.map((t) =>
      supabase.from(t).select("*", { count: "exact", head: true })
    )
  );

  const [profilesRes, clubsRes, eventsRes, registrationsRes, resourcesRes, clubMembersRes, attendanceRes] = results;

  return {
    totalProfiles: profilesRes.count || 0,
    totalClubs: clubsRes.count || 0,
    totalEvents: eventsRes.count || 0,
    totalRegistrations: registrationsRes.count || 0,
    totalResources: resourcesRes.count || 0,
    totalClubMembers: clubMembersRes.count || 0,
    totalAttendance: attendanceRes.count || 0,
  };
}
