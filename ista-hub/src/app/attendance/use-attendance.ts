"use client";

import { useState, useMemo } from "react";
import { createClient } from "@/lib/supabase/client";
import { attendanceService, AttendanceWithProfile } from "@/services/attendanceService";
import { Profile } from "@/services/profilesService";
import { toast } from "sonner";

export function useAttendance(
  profile: Profile | null,
  students: Profile[],
  initialAttendance: AttendanceWithProfile[],
  initialStudentStats: { present: number; absent: number; late: number; excused: number; total: number; attendanceRate: number } | null,
  initialDate?: string,
) {
  const supabase = createClient();
  const role = profile?.role || "student";

  const [selectedDate, setSelectedDate] = useState(() => initialDate ? new Date(initialDate).toISOString().split("T")[0] : new Date().toISOString().split("T")[0]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCenter, setSelectedCenter] = useState("all");
  const [selectedSpecialization, setSelectedSpecialization] = useState("all");
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceWithProfile[]>(initialAttendance);
  const [markingStates, setMarkingStates] = useState<Record<string, boolean>>({});
  const [notesStates, setNotesStates] = useState<Record<string, string>>({});
  const [savingNotesStates, setSavingNotesStates] = useState<Record<string, boolean>>({});
  const [studentStats, setStudentStats] = useState(initialStudentStats);

  const centers = useMemo(() => Array.from(new Set(students.map(s => s.center).filter((c): c is string => Boolean(c)))), [students]);
  const specializations = useMemo(() => Array.from(new Set(students.map(s => s.specialization).filter((s): s is string => Boolean(s)))), [students]);

  const filteredStudents = useMemo(() =>
    students.filter((s) => {
      const matchesSearch = s.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) || s.email.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCenter = selectedCenter === "all" || s.center === selectedCenter;
      const matchesSpec = selectedSpecialization === "all" || s.specialization === selectedSpecialization;
      return matchesSearch && matchesCenter && matchesSpec;
    }),
    [students, searchQuery, selectedCenter, selectedSpecialization]
  );

  const dateStats = useMemo(() => {
    const dayRecords = attendanceRecords.filter((r) => r.session_date === selectedDate);
    const stats = { present: 0, absent: 0, late: 0, excused: 0, total: dayRecords.length };
    dayRecords.forEach((r) => {
      if (r.status === "Present") stats.present++;
      else if (r.status === "Absent") stats.absent++;
      else if (r.status === "Late") stats.late++;
      else if (r.status === "Excused") stats.excused++;
    });
    return stats;
  }, [attendanceRecords, selectedDate]);

  const dailyPresenceRate = useMemo(() => {
    if (filteredStudents.length === 0) return 100;
    return Math.round(((dateStats.present + dateStats.excused + dateStats.late * 0.8) / filteredStudents.length) * 100);
  }, [filteredStudents, dateStats]);

  const [studentStatusFilter, setStudentStatusFilter] = useState("all");
  const filteredStudentRecords = useMemo(() =>
    attendanceRecords.filter((r) => studentStatusFilter === "all" || r.status === studentStatusFilter),
    [attendanceRecords, studentStatusFilter]
  );

  const handleMark = async (studentId: string, status: "Present" | "Absent" | "Late" | "Excused") => {
    setMarkingStates((prev) => ({ ...prev, [studentId]: true }));
    try {
      const note = notesStates[studentId] || "";
      const updated = await attendanceService.markAttendance(supabase, {
        student_id: studentId, session_date: selectedDate, status, notes: note || null,
      });
      setAttendanceRecords((prev) => {
        const index = prev.findIndex((r) => r.student_id === studentId && r.session_date === selectedDate);
        const recordWithProfile = { ...updated, profiles: students.find((s) => s.id === studentId) || null } as AttendanceWithProfile;
        if (index > -1) {
          const next = [...prev];
          next[index] = recordWithProfile;
          return next;
        }
        return [recordWithProfile, ...prev];
      });
      toast.success("Statut d'absence enregistré avec succès.");
    } catch (err: any) {
      toast.error("Erreur de sauvegarde: " + (err.message || err));
    } finally {
      setMarkingStates((prev) => ({ ...prev, [studentId]: false }));
    }
  };

  const handleSaveNote = async (studentId: string) => {
    const existingRecord = attendanceRecords.find((r) => r.student_id === studentId && r.session_date === selectedDate);
    const status = existingRecord?.status || "Present";
    setSavingNotesStates((prev) => ({ ...prev, [studentId]: true }));
    try {
      const note = notesStates[studentId] || "";
      await handleMark(studentId, status);
      toast.success("Note enregistrée avec succès.");
    } catch (err: any) {
      toast.error("Erreur de note: " + (err.message || err));
    } finally {
      setSavingNotesStates((prev) => ({ ...prev, [studentId]: false }));
    }
  };

  const handleJustify = async (studentId: string) => {
    setMarkingStates((prev) => ({ ...prev, [studentId]: true }));
    try {
      const currentNote = notesStates[studentId] || "";
      const updatedNote = currentNote.startsWith("[Justifié]") ? currentNote : `[Justifié] ${currentNote}`.trim();
      setNotesStates((prev) => ({ ...prev, [studentId]: updatedNote }));
      await attendanceService.markAttendance(supabase, {
        student_id: studentId, session_date: selectedDate, status: "Excused", notes: updatedNote,
      });
      setAttendanceRecords((prev) => {
        const index = prev.findIndex((r) => r.student_id === studentId && r.session_date === selectedDate);
        const recordWithProfile = {
          id: prev[index]?.id || Math.random().toString(), student_id: studentId, session_date: selectedDate,
          status: "Excused", notes: updatedNote, created_at: new Date().toISOString(),
          profiles: students.find((s) => s.id === studentId) || null,
        } as AttendanceWithProfile;
        if (index > -1) {
          const next = [...prev];
          next[index] = recordWithProfile;
          return next;
        }
        return [recordWithProfile, ...prev];
      });
      toast.success("Absence justifiée avec succès.");
    } catch (err: any) {
      toast.error("Erreur de justification: " + (err.message || err));
    } finally {
      setMarkingStates((prev) => ({ ...prev, [studentId]: false }));
    }
  };

  const exportCSV = () => {
    const headers = ["Stagiaire", "Email", "Centre", "Filiere", "Statut", "Notes", "Date"];
    const rows = filteredStudents.map(student => {
      const record = attendanceRecords.find((r) => r.student_id === student.id && r.session_date === selectedDate);
      return [student.full_name || "Sans Nom", student.email, student.center || "Non specifie", student.specialization || "Non specifie", record ? record.status : "Non marque", record?.notes || "", selectedDate];
    });
    const csvContent = "data:text/csv;charset=utf-8,\uFEFF" + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", `attendance_${selectedDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return {
    role, selectedDate, setSelectedDate, searchQuery, setSearchQuery,
    selectedCenter, setSelectedCenter, selectedSpecialization, setSelectedSpecialization,
    attendanceRecords, markingStates, notesStates, setNotesStates,
    savingNotesStates, studentStats, centers, specializations,
    filteredStudents, dateStats, dailyPresenceRate,
    studentStatusFilter, setStudentStatusFilter, filteredStudentRecords,
    handleMark, handleSaveNote, handleJustify, exportCSV,
  };
}
