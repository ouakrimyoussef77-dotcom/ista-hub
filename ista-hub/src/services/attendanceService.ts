import { SupabaseClient } from "@supabase/supabase-js";
import { Database } from "@/lib/supabase/types";
import { withContext } from "@/lib/logger";

const log = withContext("Attendance");

export type Attendance = Database["public"]["Tables"]["attendance"]["Row"];
export type AttendanceInsert = Database["public"]["Tables"]["attendance"]["Insert"];
export type AttendanceUpdate = Database["public"]["Tables"]["attendance"]["Update"];
export type AttendanceStatus = Attendance["status"];

export type AttendanceWithProfile = Attendance & {
  profiles: Database["public"]["Tables"]["profiles"]["Row"] | null;
};

function isTableNotFound(err: any): boolean {
  return err?.code === "PGRST205" || err?.code === "42P01" || err?.message?.includes?.("does not exist") || err?.message?.includes?.("relation") || false;
}

const EMPTY_STATS = {
  present: 0,
  absent: 0,
  late: 0,
  excused: 0,
  total: 0,
  attendanceRate: 100,
};

export const attendanceService = {
  async markAttendance(
    supabase: SupabaseClient<Database>,
    record: { student_id: string; session_date: string; status: "Present" | "Absent" | "Late" | "Excused"; notes?: string | null }
  ): Promise<Attendance | null> {
    try {
      const { data: existing, error: fetchError }: { data: { id: string } | null; error: any } = await supabase
        .from("attendance")
        .select("id")
        .eq("student_id", record.student_id)
        .eq("session_date", record.session_date)
        .maybeSingle();

      if (fetchError) {
        if (isTableNotFound(fetchError)) {
          log.warn("Attendance table not found — skipping mark:", fetchError.message);
          return null;
        }
        throw fetchError;
      }

      if (existing) {
        const { data, error } = await (supabase.from("attendance") as any)
          .update({ status: record.status, notes: record.notes })
          .eq("id", existing.id)
          .select()
          .single();

        if (error) {
          if (isTableNotFound(error)) {
            log.warn("Attendance table not found — skipping update:", error.message);
            return null;
          }
          throw error;
        }
        return data as Attendance;
      } else {
        const { data, error } = await supabase
          .from("attendance")
          .insert([record] as any)
          .select()
          .single();

        if (error) {
          if (isTableNotFound(error)) {
            log.warn("Attendance table not found — skipping insert:", error.message);
            return null;
          }
          throw error;
        }
        return data as Attendance;
      }
    } catch (err: any) {
      if (isTableNotFound(err)) {
        log.warn("Attendance table not found:", err.message);
        return null;
      }
      throw err;
    }
  },

  async list(
    supabase: SupabaseClient<Database>,
    params?: {
      studentId?: string;
      status?: string;
      startDate?: string;
      endDate?: string;
    }
  ): Promise<AttendanceWithProfile[]> {
    try {
      let query = supabase
        .from("attendance")
        .select("*, profiles:student_id(*)")
        .order("session_date", { ascending: false });

      if (params?.studentId) {
        query = query.eq("student_id", params.studentId);
      }
      if (params?.status) {
        query = query.eq("status", params.status);
      }
      if (params?.startDate) {
        query = query.gte("session_date", params.startDate);
      }
      if (params?.endDate) {
        query = query.lte("session_date", params.endDate);
      }

      const { data, error } = await query;
      if (error) {
        if (isTableNotFound(error)) {
          log.warn("Attendance table not found — returning empty list:", error.message);
          return [];
        }
        throw error;
      }
      return (data ?? []) as AttendanceWithProfile[];
    } catch (err: any) {
      if (isTableNotFound(err)) {
        log.warn("Attendance table not found:", err.message);
        return [];
      }
      throw err;
    }
  },

  async getStats(
    supabase: SupabaseClient<Database>,
    studentId?: string
  ) {
    try {
      let query = supabase.from("attendance").select("status");

      if (studentId) {
        query = query.eq("student_id", studentId);
      }

      const { data, error } = await query;
      if (error) {
        if (isTableNotFound(error)) {
          log.warn("Attendance table not found — returning empty stats:", error.message);
          return { ...EMPTY_STATS };
        }
        throw error;
      }

      if (!data || data.length === 0) return { ...EMPTY_STATS };

      const stats = { ...EMPTY_STATS };
      data.forEach((row: { status: AttendanceStatus }) => {
        stats.total++;
        if (row.status === "Present") stats.present++;
        else if (row.status === "Absent") stats.absent++;
        else if (row.status === "Late") stats.late++;
        else if (row.status === "Excused") stats.excused++;
      });

      stats.attendanceRate = Math.round(
        ((stats.present + stats.excused + stats.late * 0.8) / stats.total) * 100
      );

      return stats;
    } catch (err: any) {
      if (isTableNotFound(err)) {
        log.warn("Attendance table not found:", err.message);
        return { ...EMPTY_STATS };
      }
      throw err;
    }
  },
};
