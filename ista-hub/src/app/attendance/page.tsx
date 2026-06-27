import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { profilesService } from "@/services/profilesService";
import { attendanceService } from "@/services/attendanceService";
import { logger } from "@/lib/logger";
import DashboardShell from "@/components/layout/DashboardShell";
import AttendanceClient from "./AttendanceClient";

export const metadata: Metadata = {
  title: "Assiduité",
  description: "Suivi d'assiduité : marquez les présences, consultez les statistiques et justifiez les absences.",
};

export default async function AttendancePage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const profile = await profilesService.getById(supabase, user.id) as any;
  const role = profile?.role || "student";

  let students: any[] = [];
  let initialAttendance: any[] = [];
  let studentStats: any = null;

  try {
    if (role === "admin" || role === "trainer") {
      // Load all student profiles
      const { data } = await profilesService.list(supabase, { role: "student", limit: 200 });
      students = data || [];
      // Load recent attendance records
      initialAttendance = await attendanceService.list(supabase);
    } else {
      // Load student's own attendance records
      initialAttendance = await attendanceService.list(supabase, { studentId: user.id });
      studentStats = await attendanceService.getStats(supabase, user.id);
    }
  } catch (err: any) {
    logger.error("Attendance query failure:", {
      code: err.code || "UNKNOWN",
      message: err.message || "Unknown error",
      details: err.details || null,
      hint: err.hint || null
    });
    // Set fallback defaults to prevent crashes
    initialAttendance = [];
    if (role === "student") {
      studentStats = {
        present: 0,
        absent: 0,
        late: 0,
        excused: 0,
        total: 0,
        attendanceRate: 100,
      };
    }
  }

  return (
    <DashboardShell>
      <AttendanceClient
        profile={profile}
        students={students}
        initialAttendance={initialAttendance}
        studentStats={studentStats}
        initialDate={new Date().toISOString()}
      />
    </DashboardShell>
  );
}
