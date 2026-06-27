"use client";

import { ClipboardList, Calendar, Download, Printer, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Table, TableHeader, TableBody, TableRow, TableHead, TableCell,
} from "@/components/ui/table";
import { AttendanceWithProfile } from "@/services/attendanceService";
import { Profile } from "@/services/profilesService";
import { useAttendance } from "./use-attendance";
import { AttendanceStats } from "./attendance-stats";
import { AttendanceTable } from "./attendance-table";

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
  initialDate?: string;
}

export default function AttendanceClient({
  profile,
  students,
  initialAttendance,
  studentStats: initialStudentStats,
  initialDate,
}: AttendanceClientProps) {
  const {
    role, selectedDate, setSelectedDate, searchQuery, setSearchQuery,
    selectedCenter, setSelectedCenter, selectedSpecialization, setSelectedSpecialization,
    attendanceRecords, markingStates, notesStates, setNotesStates,
    savingNotesStates, centers, specializations,
    filteredStudents, dateStats, dailyPresenceRate,
    studentStatusFilter, setStudentStatusFilter, filteredStudentRecords,
    handleMark, handleSaveNote, handleJustify, exportCSV,
  } = useAttendance(profile, students, initialAttendance, initialStudentStats, initialDate);

  return (
    <div className="space-y-8">
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #print-area, #print-area * { visibility: visible; }
          #print-area { position: absolute; left: 0; top: 0; width: 100%; }
          .no-print { display: none !important; }
        }
      `}</style>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 no-print select-none">
        <div>
          <div className="flex items-center gap-2">
            <ClipboardList className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground">Gestion des Présences</h1>
          </div>
          <p className="text-sm font-medium text-text-secondary mt-1">
            {role === "student" ? "Consultez votre historique et statistiques d'absences." : "Enregistrez et gérez les feuilles d'absences de la journée."}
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
              <Input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="border-none shadow-none focus-visible:ring-0 focus:ring-0 p-0 text-sm font-semibold text-foreground w-36 h-auto cursor-pointer" />
            </div>
          </div>
        )}
      </div>

      {/* Trainer / Admin View */}
      {(role === "admin" || role === "trainer") && (
        <div>
          <AttendanceStats filteredStudentsLength={filteredStudents.length} dateStats={dateStats} dailyPresenceRate={dailyPresenceRate} />
          <AttendanceTable
            filteredStudents={filteredStudents}
            attendanceRecords={attendanceRecords}
            selectedDate={selectedDate}
            markingStates={markingStates}
            notesStates={notesStates}
            setNotesStates={setNotesStates}
            savingNotesStates={savingNotesStates}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            selectedCenter={selectedCenter}
            setSelectedCenter={setSelectedCenter}
            selectedSpecialization={selectedSpecialization}
            setSelectedSpecialization={setSelectedSpecialization}
            centers={centers}
            specializations={specializations}
            handleMark={handleMark}
            handleSaveNote={handleSaveNote}
            handleJustify={handleJustify}
          />
        </div>
      )}

      {/* Student View */}
      {role === "student" && initialStudentStats && (
        <div>
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-surface p-5 rounded-2xl border border-border shadow-sm flex items-center gap-4 col-span-2 lg:col-span-1">
              <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-4 border-blue-500/20">
                <span className="text-sm font-black text-primary">{initialStudentStats.attendanceRate}%</span>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-text-secondary block">Assiduité</span>
                <p className="text-sm font-extrabold text-foreground mt-0.5">Taux global</p>
              </div>
            </div>
            <div className="bg-surface p-5 rounded-2xl border border-border shadow-sm flex flex-col justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-green-600">Présences</span>
              <p className="text-2xl font-black text-green-700 mt-2">{initialStudentStats.present}</p>
            </div>
            <div className="bg-surface p-5 rounded-2xl border border-border shadow-sm flex flex-col justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-red-600">Absences</span>
              <p className="text-2xl font-black text-red-700 mt-2">{initialStudentStats.absent}</p>
            </div>
            <div className="bg-surface p-5 rounded-2xl border border-border shadow-sm flex flex-col justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-600">Retards</span>
              <p className="text-2xl font-black text-amber-700 mt-2">{initialStudentStats.late}</p>
            </div>
            <div className="bg-surface p-5 rounded-2xl border border-border shadow-sm flex flex-col justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Justifiés</span>
              <p className="text-2xl font-black text-blue-700 mt-2">{initialStudentStats.excused}</p>
            </div>
          </div>

          <div className="bg-surface p-6 rounded-2xl border border-border shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <h3 className="text-base font-bold text-foreground">Historique d'assiduité</h3>
              <div className="flex items-center gap-3">
                <span className="text-xs text-text-secondary font-medium shrink-0">Filtrer:</span>
                <select value={studentStatusFilter} onChange={(e) => setStudentStatusFilter(e.target.value)} className="h-8 border border-border bg-surface rounded-lg px-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20">
                  <option value="all">Tous les statuts</option>
                  <option value="Present">Présent</option>
                  <option value="Absent">Absent</option>
                  <option value="Late">Retard</option>
                  <option value="Excused">Justifié</option>
                </select>
              </div>
            </div>

            {filteredStudentRecords.length === 0 ? (
              <EmptyState icon={<ClipboardList />} title="Aucun enregistrement" description="Aucun enregistrement d'assiduité trouvé pour ce stagiaire." compact />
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
                    {filteredStudentRecords.map((row: any) => (
                      <TableRow key={row.id}>
                        <TableCell className="font-semibold text-foreground">
                          {new Date(row.session_date).toLocaleDateString("fr-FR", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
                        </TableCell>
                        <TableCell className="text-center">
                          <span className={`inline-block py-1 px-2.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                            row.status === "Present" ? "bg-green-50 text-green-700 border border-green-150" :
                            row.status === "Late" ? "bg-amber-50 text-amber-700 border border-amber-150" :
                            row.status === "Absent" ? "bg-red-50 text-red-700 border border-red-150" :
                            "bg-blue-50 text-blue-700 border border-blue-150"
                          }`}>
                            {row.status === "Present" ? "Présent" : row.status === "Late" ? "Retard" : row.status === "Absent" ? "Absent" : "Justifié"}
                          </span>
                        </TableCell>
                        <TableCell className="text-text-secondary font-medium text-sm">{row.notes || "—"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
