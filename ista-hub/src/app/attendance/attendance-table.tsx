"use client";

import { Search, Loader2, Check, Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Table, TableHeader, TableBody, TableRow, TableHead, TableCell,
} from "@/components/ui/table";

interface AttendanceTableProps {
  filteredStudents: any[];
  attendanceRecords: any[];
  selectedDate: string;
  markingStates: Record<string, boolean>;
  notesStates: Record<string, string>;
  setNotesStates: (f: (prev: Record<string, string>) => Record<string, string>) => void;
  savingNotesStates: Record<string, boolean>;
  searchQuery: string;
  setSearchQuery: (v: string) => void;
  selectedCenter: string;
  setSelectedCenter: (v: string) => void;
  selectedSpecialization: string;
  setSelectedSpecialization: (v: string) => void;
  centers: string[];
  specializations: string[];
  handleMark: (studentId: string, status: "Present" | "Absent" | "Late" | "Excused") => void;
  handleSaveNote: (studentId: string) => void;
  handleJustify: (studentId: string) => void;
}

export function AttendanceTable({
  filteredStudents, attendanceRecords, selectedDate, markingStates,
  notesStates, setNotesStates, savingNotesStates,
  searchQuery, setSearchQuery, selectedCenter, setSelectedCenter,
  selectedSpecialization, setSelectedSpecialization,
  centers, specializations,
  handleMark, handleSaveNote, handleJustify,
}: AttendanceTableProps) {
  return (
    <div className="bg-surface p-6 rounded-2xl border border-border shadow-sm space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-text-secondary" />
          <Input placeholder="Rechercher un stagiaire..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-9 h-10 border-border bg-surface rounded-xl text-sm" />
        </div>
        <div className="relative">
          <select value={selectedCenter} onChange={(e) => setSelectedCenter(e.target.value)} className="w-full h-10 border border-border bg-surface rounded-xl px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20">
            <option value="all">Tous les centres</option>
            {centers.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="relative">
          <select value={selectedSpecialization} onChange={(e) => setSelectedSpecialization(e.target.value)} className="w-full h-10 border border-border bg-surface rounded-xl px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20">
            <option value="all">Toutes les filières</option>
            {specializations.map((spec) => <option key={spec} value={spec}>{spec}</option>)}
          </select>
        </div>
      </div>

      {filteredStudents.length === 0 ? (
        <EmptyState icon={<Users />} title="Aucun stagiaire" description="Aucun stagiaire trouvé pour les critères sélectionnés." compact />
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
              {filteredStudents.map((student: any) => {
                const record = attendanceRecords.find((r: any) => r.student_id === student.id && r.session_date === selectedDate);
                const currentStatus = record?.status;
                const isMarking = markingStates[student.id];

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
                            <Loader2 className="h-4 w-4 animate-spin text-primary" />Mise à jour...
                          </div>
                        ) : (
                          <>
                            <Button size="sm" variant="outline" onClick={() => handleMark(student.id, "Present")}
                              className={`h-8 rounded-lg text-xs font-semibold px-2.5 transition-all ${currentStatus === "Present" ? "bg-green-50 text-green-700 border-green-200" : "hover:bg-green-50/50 text-text-secondary border-border"}`}>
                              Présent
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleMark(student.id, "Late")}
                              className={`h-8 rounded-lg text-xs font-semibold px-2.5 transition-all ${currentStatus === "Late" ? "bg-amber-50 text-amber-700 border-amber-200" : "hover:bg-amber-50/50 text-text-secondary border-border"}`}>
                              Retard
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleMark(student.id, "Absent")}
                              className={`h-8 rounded-lg text-xs font-semibold px-2.5 transition-all ${currentStatus === "Absent" ? "bg-red-50 text-red-700 border-red-200" : "hover:bg-red-50/50 text-text-secondary border-border"}`}>
                              Absent
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleMark(student.id, "Excused")}
                              className={`h-8 rounded-lg text-xs font-semibold px-2.5 transition-all ${currentStatus === "Excused" ? "bg-blue-50 text-blue-700 border-blue-200" : "hover:bg-blue-50/50 text-text-secondary border-border"}`}>
                              Justifié
                            </Button>
                          </>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Input placeholder="Ajouter une note..." value={notesStates[student.id] || ""} onChange={(e) => setNotesStates((prev) => ({ ...prev, [student.id]: e.target.value }))} className="h-8 border-border rounded-lg text-xs" />
                        <Button size="sm" variant="outline" onClick={() => handleSaveNote(student.id)} disabled={savingNotesStates[student.id] || isMarking}
                          className="h-8 w-8 p-0 rounded-lg border-border hover:bg-surface flex items-center justify-center shrink-0" title="Sauvegarder la note">
                          {savingNotesStates[student.id] ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5 text-green-600" />}
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleJustify(student.id)} disabled={isMarking}
                          className="h-8 px-2.5 rounded-lg border-border hover:bg-blue-50 hover:border-blue-200 text-xs font-semibold shrink-0 text-blue-600 hover:text-blue-700 transition-colors" title="Justifier l'absence">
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
  );
}
