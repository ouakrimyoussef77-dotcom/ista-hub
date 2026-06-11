"use client";

import { useState, useMemo } from "react";
import { createClient } from "@/lib/supabase/client";
import { attendanceService, AttendanceWithProfile } from "@/services/attendanceService";
import { Profile } from "@/services/profilesService";
import {
  ClipboardList,
  GraduationCap,
  Users,
  Calendar,
  Search,
  Check,
  Loader2,
  FileText,
  Clock,
  Plus,
  Printer,
  Download
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell
} from "@/components/ui/table";
import { motion } from "framer-motion";
import { PageHeader } from "@/components/ui/page-header";

interface AttendanceClientProps {
  profile: Profile | null;
  students: Profile[];
  initialAttendance: AttendanceWithProfile[];
  studentStats: {
    present: number;
    absent: number;
    late: number;
    excused: number;
    total: number;
    attendanceRate: number;
  } | null;
}

export default function AttendanceClient({
  profile,
  students,
  initialAttendance,
  studentStats: initialStudentStats
}: AttendanceClientProps) {
  const supabase = createClient();
  const role = profile?.role || "student";

  // State Management
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCenter, setSelectedCenter] = useState("all");
  const [selectedSpecialization, setSelectedSpecialization] = useState("all");
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceWithProfile[]>(initialAttendance);
  const [markingStates, setMarkingStates] = useState<Record<string, boolean>>({});
  const [notesStates, setNotesStates] = useState<Record<string, string>>({});
  const [savingNotesStates, setSavingNotesStates] = useState<Record<string, boolean>>({});
  const [studentStats, setStudentStats] = useState(initialStudentStats);

  // Student list filters
  const centers = useMemo(() => {
    const set = new Set<string>();
    students.forEach((s) => {
      if (s.center) set.add(s.center);
    });
    return Array.from(set);
  }, [students]);

  const specializations = useMemo(() => {
    const set = new Set<string>();
    students.forEach((s) => {
      if (s.specialization) set.add(s.specialization);
    });
    return Array.from(set);
  }, [students]);

  // Filtered Students for mark list
  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const matchesSearch = s.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.email.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCenter = selectedCenter === "all" || s.center === selectedCenter;
      const matchesSpec = selectedSpecialization === "all" || s.specialization === selectedSpecialization;
      return matchesSearch && matchesCenter && matchesSpec;
    });
  }, [students, searchQuery, selectedCenter, selectedSpecialization]);

  // Attendance stats for selected date (for Admin/Trainer)
  const dateStats = useMemo(() => {
    const dayRecords = attendanceRecords.filter((r) => r.session_date === selectedDate);
    const stats = {
      present: 0,
      absent: 0,
      late: 0,
      excused: 0,
      total: dayRecords.length,
    };
    dayRecords.forEach((r) => {
      if (r.status === "Present") stats.present++;
      else if (r.status === "Absent") stats.absent++;
      else if (r.status === "Late") stats.late++;
      else if (r.status === "Excused") stats.excused++;
    });
    return stats;
  }, [attendanceRecords, selectedDate]);

  // Actions
  const handleMark = async (studentId: string, status: "Present" | "Absent" | "Late" | "Excused") => {
    setMarkingStates((prev) => ({ ...prev, [studentId]: true }));
    try {
      const note = notesStates[studentId] || "";
      const updated = await attendanceService.markAttendance(supabase, {
        student_id: studentId,
        session_date: selectedDate,
        status,
        notes: note || null
      });

      // Update local records state
      setAttendanceRecords((prev) => {
        const index = prev.findIndex(
          (r) => r.student_id === studentId && r.session_date === selectedDate
        );
        const recordWithProfile = {
          ...updated,
          profiles: students.find((s) => s.id === studentId) || null
        } as AttendanceWithProfile;

        if (index > -1) {
          const next = [...prev];
          next[index] = recordWithProfile;
          return next;
        } else {
          return [recordWithProfile, ...prev];
        }
      });

      toast.success("Statut d'absence enregistré avec succès.");
    } catch (err: any) {
      toast.error("Erreur de sauvegarde: " + (err.message || err));
    } finally {
      setMarkingStates((prev) => ({ ...prev, [studentId]: false }));
    }
  };

  const handleSaveNote = async (studentId: string) => {
    const existingRecord = attendanceRecords.find(
      (r) => r.student_id === studentId && r.session_date === selectedDate
    );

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
      const updatedNote = currentNote.startsWith("[Justifié]") 
        ? currentNote 
        : `[Justifié] ${currentNote}`.trim();

      setNotesStates((prev) => ({ ...prev, [studentId]: updatedNote }));

      await attendanceService.markAttendance(supabase, {
        student_id: studentId,
        session_date: selectedDate,
        status: "Excused",
        notes: updatedNote
      });

      // Update local records state
      setAttendanceRecords((prev) => {
        const index = prev.findIndex(
          (r) => r.student_id === studentId && r.session_date === selectedDate
        );
        const recordWithProfile = {
          id: prev[index]?.id || Math.random().toString(),
          student_id: studentId,
          session_date: selectedDate,
          status: "Excused",
          notes: updatedNote,
          created_at: new Date().toISOString(),
          profiles: students.find((s) => s.id === studentId) || null
        } as AttendanceWithProfile;

        if (index > -1) {
          const next = [...prev];
          next[index] = recordWithProfile;
          return next;
        } else {
          return [recordWithProfile, ...prev];
        }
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
      const record = attendanceRecords.find(
        (r) => r.student_id === student.id && r.session_date === selectedDate
      );
      return [
        student.full_name || "Sans Nom",
        student.email,
        student.center || "Non specifie",
        student.specialization || "Non specifie",
        record ? record.status : "Non marque",
        record?.notes || "",
        selectedDate
      ];
    });

    const csvContent = "data:text/csv;charset=utf-8,\uFEFF" 
      + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `attendance_${selectedDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const dailyPresenceRate = useMemo(() => {
    if (filteredStudents.length === 0) return 100;
    const total = filteredStudents.length;
    return Math.round(
      ((dateStats.present + dateStats.excused + dateStats.late * 0.8) / total) * 100
    );
  }, [filteredStudents, dateStats]);

  // Student specific status search/filter
  const [studentStatusFilter, setStudentStatusFilter] = useState("all");
  const filteredStudentRecords = useMemo(() => {
    return attendanceRecords.filter((r) => {
      const matchesStatus = studentStatusFilter === "all" || r.status === studentStatusFilter;
      return matchesStatus;
    });
  }, [attendanceRecords, studentStatusFilter]);

  return (
    <div className="space-y-8">
      {/* Print styles */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #print-area, #print-area * {
            visibility: visible;
          }
          #print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      {/* ─── Header ─── */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 no-print select-none">
        <div>
          <div className="flex items-center gap-2">
            <ClipboardList className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
              Gestion des Présences
            </h1>
          </div>
          <p className="text-sm font-medium text-text-secondary mt-1">
            {role === "student"
              ? "Consultez votre historique et statistiques d'absences."
              : "Enregistrez et gérez les feuilles d'absences de la journée."}
          </p>
        </div>

        {role !== "student" && (
          <div className="flex items-center gap-2 shrink-0">
            <Button onClick={exportCSV} variant="outline" size="sm" className="font-bold border-border cursor-pointer">
              <Download size={14} className="mr-1.5" /> Exporter
            </Button>
            <Button onClick={() => window.print()} variant="outline" size="sm" className="font-bold border-border cursor-pointer">
              <Printer size={14} className="mr-1.5" /> Imprimer
            </Button>
            <div className="flex items-center gap-3 bg-surface p-2 rounded-xl border border-border shadow-sm">
              <Calendar className="h-4 w-4 text-text-secondary" />
              <Input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="border-none shadow-none focus-visible:ring-0 focus:ring-0 p-0 text-sm font-semibold text-foreground w-36 h-auto cursor-pointer"
              />
            </div>
          </div>
        )}
      </div>

      {/* ─── Trainer / Admin View ─── */}
      {(role === "admin" || role === "trainer") && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {/* Stats Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
            <div className="bg-surface p-5 rounded-2xl border border-border shadow-sm flex flex-col justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-text-secondary">Total Stagiaires</span>
              <p className="text-2xl font-black text-foreground mt-2">{filteredStudents.length}</p>
            </div>
            <div className="bg-surface p-5 rounded-2xl border border-border shadow-sm flex flex-col justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-green-600">Présents</span>
              <p className="text-2xl font-black text-green-700 mt-2">{dateStats.present}</p>
            </div>
            <div className="bg-surface p-5 rounded-2xl border border-border shadow-sm flex flex-col justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-red-600">Absents</span>
              <p className="text-2xl font-black text-red-700 mt-2">{dateStats.absent}</p>
            </div>
            <div className="bg-surface p-5 rounded-2xl border border-border shadow-sm flex flex-col justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-600">En retard</span>
              <p className="text-2xl font-black text-amber-700 mt-2">{dateStats.late}</p>
            </div>
            <div className="bg-surface p-5 rounded-2xl border border-border shadow-sm flex flex-col justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Justifiés</span>
              <p className="text-2xl font-black text-blue-700 mt-2">{dateStats.excused}</p>
            </div>
            <div className="bg-surface p-5 rounded-2xl border border-border shadow-sm flex items-center gap-3">
              <svg className="w-12 h-12 shrink-0 select-none" viewBox="0 0 36 36">
                <path
                  className="text-border"
                  strokeWidth="3.5"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-primary"
                  strokeDasharray={`${dailyPresenceRate}, 100`}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <text x="18" y="20.5" className="font-black text-[9px] text-foreground" textAnchor="middle">{dailyPresenceRate}%</text>
              </svg>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 block">Taux Présence</span>
                <p className="text-[9px] text-text-muted font-medium">Moyenne du jour</p>
              </div>
            </div>
          </div>

          {/* Filters & Actions Panel */}
          <div className="bg-surface p-6 rounded-2xl border border-border shadow-sm space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-text-secondary" />
                <Input
                  placeholder="Rechercher un stagiaire..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 h-10 border-border bg-surface rounded-xl text-sm placeholder:text-text-muted focus:border-primary focus:ring-primary/20"
                />
              </div>

              {/* Center filter */}
              <div className="relative">
                <select
                  value={selectedCenter}
                  onChange={(e) => setSelectedCenter(e.target.value)}
                  className="w-full h-10 border border-border bg-surface rounded-xl px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                >
                  <option value="all">Tous les centres</option>
                  {centers.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {/* Specialization Filter */}
              <div className="relative">
                <select
                  value={selectedSpecialization}
                  onChange={(e) => setSelectedSpecialization(e.target.value)}
                  className="w-full h-10 border border-border bg-surface rounded-xl px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                >
                  <option value="all">Toutes les filières</option>
                  {specializations.map((spec) => (
                    <option key={spec} value={spec}>
                      {spec}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* List */}
            {filteredStudents.length === 0 ? (
              <div className="text-center py-12 border border-dashed border-border rounded-xl">
                <Users className="h-10 w-10 text-text-secondary mx-auto mb-3" />
                <h3 className="text-base font-bold text-foreground">Aucun stagiaire trouvé</h3>
                <p className="text-xs text-text-secondary mt-1">Ajustez vos filtres de recherche.</p>
              </div>
            ) : (
              <div className="border border-border rounded-xl overflow-hidden shadow-sm bg-surface">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Stagiaire</TableHead>
                      <TableHead className="hidden lg:table-cell">Centre & Filière</TableHead>
                      <TableHead className="text-center w-[350px]">Statut de présence</TableHead>
                      <TableHead>Note / Observation</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredStudents.map((student) => {
                      const record = attendanceRecords.find(
                        (r) => r.student_id === student.id && r.session_date === selectedDate
                      );
                      const currentStatus = record?.status;
                      const isMarking = markingStates[student.id];

                      // Initialise notes states if not set
                      if (notesStates[student.id] === undefined && record?.notes) {
                        setNotesStates((prev) => ({ ...prev, [student.id]: record.notes || "" }));
                      }

                      return (
                        <TableRow key={student.id} className="hover:bg-surface/30">
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-sm">
                                {student.full_name ? student.full_name.charAt(0).toUpperCase() : "S"}
                              </div>
                              <div>
                                <p className="text-sm font-semibold text-foreground">{student.full_name}</p>
                                <p className="text-xs text-text-secondary">{student.email}</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="hidden lg:table-cell">
                            <p className="text-xs font-semibold text-foreground">{student.specialization || "Non assigné"}</p>
                            <p className="text-[10px] text-text-secondary mt-0.5">{student.center}</p>
                          </TableCell>
                          <TableCell className="text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              {isMarking ? (
                                <div className="flex items-center gap-1.5 py-1.5 px-3 text-xs text-text-secondary">
                                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                                  Mise à jour...
                                </div>
                              ) : (
                                <>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleMark(student.id, "Present")}
                                    className={`h-8 rounded-lg text-xs font-semibold px-2.5 transition-all ${
                                      currentStatus === "Present"
                                        ? "bg-green-50 text-green-700 border-green-200"
                                        : "hover:bg-green-50/50 text-text-secondary border-border"
                                    }`}
                                  >
                                    Présent
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleMark(student.id, "Late")}
                                    className={`h-8 rounded-lg text-xs font-semibold px-2.5 transition-all ${
                                      currentStatus === "Late"
                                        ? "bg-amber-50 text-amber-700 border-amber-200"
                                        : "hover:bg-amber-50/50 text-text-secondary border-border"
                                    }`}
                                  >
                                    Retard
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleMark(student.id, "Absent")}
                                    className={`h-8 rounded-lg text-xs font-semibold px-2.5 transition-all ${
                                      currentStatus === "Absent"
                                        ? "bg-red-50 text-red-700 border-red-200"
                                        : "hover:bg-red-50/50 text-text-secondary border-border"
                                    }`}
                                  >
                                    Absent
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleMark(student.id, "Excused")}
                                    className={`h-8 rounded-lg text-xs font-semibold px-2.5 transition-all ${
                                      currentStatus === "Excused"
                                        ? "bg-blue-50 text-blue-700 border-blue-200"
                                        : "hover:bg-blue-50/50 text-text-secondary border-border"
                                    }`}
                                  >
                                    Justifié
                                  </Button>
                                </>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Input
                                placeholder="Ajouter une note..."
                                value={notesStates[student.id] || ""}
                                onChange={(e) =>
                                  setNotesStates((prev) => ({ ...prev, [student.id]: e.target.value }))
                                }
                                className="h-8 border-border rounded-lg text-xs"
                              />
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleSaveNote(student.id)}
                                disabled={savingNotesStates[student.id] || isMarking}
                                className="h-8 w-8 p-0 rounded-lg border-border hover:bg-surface flex items-center justify-center shrink-0"
                                title="Sauvegarder la note"
                              >
                                {savingNotesStates[student.id] ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <Check className="h-3.5 w-3.5 text-green-600" />
                                )}
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleJustify(student.id)}
                                disabled={isMarking}
                                className="h-8 px-2.5 rounded-lg border-border hover:bg-blue-50 hover:border-blue-200 text-xs font-semibold shrink-0 text-blue-600 hover:text-blue-700 transition-colors"
                                title="Justifier l'absence"
                              >
                                Justifier
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* ─── Student View ─── */}
      {role === "student" && studentStats && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {/* Personal Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-surface p-5 rounded-2xl border border-border shadow-sm flex items-center gap-4 col-span-2 lg:col-span-1">
              <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-4 border-blue-500/20">
                <span className="text-sm font-black text-primary">{studentStats.attendanceRate}%</span>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-text-secondary block">Assiduité</span>
                <p className="text-sm font-extrabold text-foreground mt-0.5">Taux global</p>
              </div>
            </div>
            <div className="bg-surface p-5 rounded-2xl border border-border shadow-sm flex flex-col justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-green-600">Présences</span>
              <p className="text-2xl font-black text-green-700 mt-2">{studentStats.present}</p>
            </div>
            <div className="bg-surface p-5 rounded-2xl border border-border shadow-sm flex flex-col justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-red-600">Absences</span>
              <p className="text-2xl font-black text-red-700 mt-2">{studentStats.absent}</p>
            </div>
            <div className="bg-surface p-5 rounded-2xl border border-border shadow-sm flex flex-col justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-600">Retards</span>
              <p className="text-2xl font-black text-amber-700 mt-2">{studentStats.late}</p>
            </div>
            <div className="bg-surface p-5 rounded-2xl border border-border shadow-sm flex flex-col justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Justifiés</span>
              <p className="text-2xl font-black text-blue-700 mt-2">{studentStats.excused}</p>
            </div>
          </div>

          {/* Student Log History */}
          <div className="bg-surface p-6 rounded-2xl border border-border shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <h3 className="text-base font-bold text-foreground">Historique d'assiduité</h3>
              <div className="flex items-center gap-3">
                <span className="text-xs text-text-secondary font-medium shrink-0">Filtrer:</span>
                <select
                  value={studentStatusFilter}
                  onChange={(e) => setStudentStatusFilter(e.target.value)}
                  className="h-8 border border-border bg-surface rounded-lg px-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                >
                  <option value="all">Tous les statuts</option>
                  <option value="Present">Présent</option>
                  <option value="Absent">Absent</option>
                  <option value="Late">Retard</option>
                  <option value="Excused">Justifié</option>
                </select>
              </div>
            </div>

            {filteredStudentRecords.length === 0 ? (
              <div className="text-center py-12 border border-dashed border-border rounded-xl">
                <FileText className="h-10 w-10 text-text-secondary mx-auto mb-3" />
                <h3 className="text-base font-bold text-foreground">Aucun enregistrement</h3>
                <p className="text-xs text-text-secondary mt-1">
                  Vous n'avez aucun enregistrement de présence pour le filtre sélectionné.
                </p>
              </div>
            ) : (
              <div className="border border-border rounded-xl overflow-hidden shadow-sm bg-surface">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date de la session</TableHead>
                      <TableHead className="text-center w-[150px]">Statut</TableHead>
                      <TableHead>Observation / Note</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredStudentRecords.map((row) => (
                      <TableRow key={row.id}>
                        <TableCell className="font-semibold text-foreground">
                          {new Date(row.session_date).toLocaleDateString("fr-FR", {
                            weekday: "long",
                            year: "numeric",
                            month: "long",
                            day: "numeric"
                          })}
                        </TableCell>
                        <TableCell className="text-center">
                          <span
                            className={`inline-block py-1 px-2.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                              row.status === "Present"
                                ? "bg-green-50 text-green-700 border border-green-150"
                                : row.status === "Late"
                                ? "bg-amber-50 text-amber-700 border border-amber-150"
                                : row.status === "Absent"
                                ? "bg-red-50 text-red-700 border border-red-150"
                                : "bg-blue-50 text-blue-700 border border-blue-150"
                            }`}
                          >
                            {row.status === "Present"
                              ? "Présent"
                              : row.status === "Late"
                              ? "Retard"
                              : row.status === "Absent"
                              ? "Absent"
                              : "Justifié"}
                          </span>
                        </TableCell>
                        <TableCell className="text-text-secondary font-medium text-sm">
                          {row.notes || "—"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}
