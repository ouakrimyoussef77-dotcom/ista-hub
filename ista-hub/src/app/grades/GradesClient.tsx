"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import {
  FileText,
  Plus,
  Trash2,
  Edit2,
  BookOpen,
  Award,
  TrendingUp,
  Activity,
  AlertTriangle,
  Loader2,
  Printer,
  ChevronRight,
  TrendingDown,
  Percent,
  Calculator,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { motion } from "framer-motion";
import { PageHeader } from "@/components/ui/page-header";

interface GradesClientProps {
  students: any[];
}

const MODULES = [
  "Développement Digital",
  "Infrastructure Digitale",
  "Gestion des Entreprises",
  "Administration Réseaux",
  "Électromécanique",
  "Électricité de Maintenance Industrielle",
  "Génie Civil"
];

export default function GradesClient({ students }: GradesClientProps) {
  const { profile, user } = useAuth();
  const isAdmin = profile?.role === "admin";
  const isTrainer = profile?.role === "trainer";
  const isStudent = profile?.role === "student";

  const [allGrades, setAllGrades] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter states (for Trainer/Admin lists)
  const [selectedCenter, setSelectedCenter] = useState("");
  const [selectedFiliere, setSelectedFiliere] = useState("");
  const [studentSearch, setStudentSearch] = useState("");

  // Selection states
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);

  // Dialog State
  const [gradeOpen, setGradeOpen] = useState(false);
  const [editingGrade, setEditingGrade] = useState<any | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  const [form, setForm] = useState({
    module: "Développement Digital",
    cc1: "",
    cc2: "",
    exam: "",
    remark: "",
  });

  const loadAllGrades = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/grades");
      if (!res.ok) throw new Error("Erreur de chargement");
      const data = await res.json();
      setAllGrades(data);
    } catch (err: any) {
      toast.error(err.message || "Impossible de charger les notes");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllGrades();
  }, [loadAllGrades]);

  // Set default filters/states based on student role
  useEffect(() => {
    if (isStudent && user) {
      setSelectedStudentId(user.id);
    }
  }, [isStudent, user]);

  const handleGradeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId) return;
    setFormLoading(true);

    try {
      const res = await fetch("/api/grades", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          id: editingGrade?.id || undefined,
          student_id: selectedStudentId,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Une erreur est survenue");

      toast.success(editingGrade ? "Note mise à jour !" : "Note enregistrée avec succès !");
      setGradeOpen(false);
      setEditingGrade(null);
      resetForm();
      loadAllGrades();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleEditClick = (grade: any) => {
    setEditingGrade(grade);
    setForm({
      module: grade.module,
      cc1: grade.cc1.toString(),
      cc2: grade.cc2.toString(),
      exam: grade.exam.toString(),
      remark: grade.remark || "",
    });
    setGradeOpen(true);
  };

  const handleDeleteClick = async (id: string) => {
    if (!window.confirm("Voulez-vous supprimer cette note ?")) return;

    try {
      const res = await fetch(`/api/grades?id=${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Impossible de supprimer");
      }

      toast.success("Note supprimée.");
      loadAllGrades();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const resetForm = () => {
    setForm({
      module: "Développement Digital",
      cc1: "",
      cc2: "",
      exam: "",
      remark: "",
    });
  };

  // Helper to determine performance indicator
  const getPerformanceIndicator = (avg: number) => {
    if (avg >= 16) return { label: "Excellent", color: "text-emerald-600 bg-emerald-50 border-emerald-250", badgeColor: "bg-emerald-500" };
    if (avg >= 14) return { label: "Très Bien", color: "text-teal-600 bg-teal-50 border-teal-250", badgeColor: "bg-teal-500" };
    if (avg >= 12) return { label: "Bien", color: "text-blue-600 bg-blue-50 border-blue-250", badgeColor: "bg-blue-500" };
    if (avg >= 10) return { label: "Passable", color: "text-amber-600 bg-amber-50 border-amber-250", badgeColor: "bg-amber-500" };
    return { label: "À Risque", color: "text-rose-600 bg-rose-50 border-rose-250", badgeColor: "bg-rose-500" };
  };

  // Filtered student list (for Trainers/Admins)
  const filteredStudentsList = useMemo(() => {
    return students.filter((s) => {
      const matchesSearch = s.full_name?.toLowerCase().includes(studentSearch.toLowerCase()) ||
        s.email?.toLowerCase().includes(studentSearch.toLowerCase());
      const matchesCenter = selectedCenter === "" || s.center === selectedCenter;
      const matchesFiliere = selectedFiliere === "" || s.specialization === selectedFiliere;
      return matchesSearch && matchesCenter && matchesFiliere;
    });
  }, [students, studentSearch, selectedCenter, selectedFiliere]);

  // Selected student details
  const activeStudentProfile = useMemo(() => {
    if (!selectedStudentId) return null;
    return students.find((s) => s.id === selectedStudentId) || (isStudent ? profile : null);
  }, [selectedStudentId, students, isStudent, profile]);

  // Grades for selected student
  const activeStudentGrades = useMemo(() => {
    if (!selectedStudentId) return [];
    return allGrades.filter((g) => g.student_id === selectedStudentId);
  }, [selectedStudentId, allGrades]);

  // Selected student average
  const activeStudentAverage = useMemo(() => {
    if (activeStudentGrades.length === 0) return 0;
    const sum = activeStudentGrades.reduce((acc, curr) => acc + curr.average, 0);
    return Number((sum / activeStudentGrades.length).toFixed(2));
  }, [activeStudentGrades]);

  // Rank computation for the selected student
  const rankingDetails = useMemo(() => {
    // 1. Compute averages for all students
    const averagesByStudent: Record<string, number> = {};
    allGrades.forEach(g => {
      if (!averagesByStudent[g.student_id]) {
        averagesByStudent[g.student_id] = { sum: 0, count: 0 } as any;
      }
      (averagesByStudent[g.student_id] as any).sum += g.average;
      (averagesByStudent[g.student_id] as any).count += 1;
    });

    const rankList = Object.keys(averagesByStudent).map(sid => {
      const data = averagesByStudent[sid] as any;
      return {
        studentId: sid,
        average: Number((data.sum / data.count).toFixed(2))
      };
    }).sort((a, b) => b.average - a.average);

    const rankIndex = rankList.findIndex(r => r.studentId === selectedStudentId);
    return {
      rank: rankIndex === -1 ? "-" : rankIndex + 1,
      totalCount: rankList.length === 0 ? students.length : rankList.length
    };
  }, [allGrades, selectedStudentId, students]);

  // Distribution data for SVG bar chart
  const tierDistribution = useMemo(() => {
    // Collect general averages of all students
    const averagesByStudent: Record<string, { sum: number; count: number }> = {};
    allGrades.forEach(g => {
      if (!averagesByStudent[g.student_id]) {
        averagesByStudent[g.student_id] = { sum: 0, count: 0 };
      }
      averagesByStudent[g.student_id].sum += g.average;
      averagesByStudent[g.student_id].count += 1;
    });

    const tiers = { Excellent: 0, TresBien: 0, Bien: 0, Passable: 0, Risque: 0 };
    Object.keys(averagesByStudent).forEach(sid => {
      const avg = averagesByStudent[sid].sum / averagesByStudent[sid].count;
      if (avg >= 16) tiers.Excellent++;
      else if (avg >= 14) tiers.TresBien++;
      else if (avg >= 12) tiers.Bien++;
      else if (avg >= 10) tiers.Passable++;
      else tiers.Risque++;
    });

    return tiers;
  }, [allGrades]);

  // CSV Export helper
  const exportReportCard = () => {
    if (!activeStudentProfile) return;
    const headers = ["Module", "Contrôle 1", "Contrôle 2", "Examen", "Moyenne", "Appréciation"];
    const rows = activeStudentGrades.map(g => [
      g.module,
      g.cc1,
      g.cc2,
      g.exam,
      g.average,
      g.remark || "-"
    ]);

    const csvContent = "data:text/csv;charset=utf-8,\uFEFF" 
      + [
        [`Bulletin de notes de : ${activeStudentProfile.full_name}`].join(","),
        [`Email : ${activeStudentProfile.email}`].join(","),
        [`Centre : ${activeStudentProfile.center || "Non configuré"}`].join(","),
        [`Filière : ${activeStudentProfile.specialization || "Non configurée"}`].join(","),
        [],
        headers.join(","),
        ...rows.map(e => e.join(","))
      ].join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `bulletin_${activeStudentProfile.full_name?.replace(/\s+/g, "_")}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Printable Area Styles */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #print-bulletin, #print-bulletin * {
            visibility: visible;
          }
          #print-bulletin {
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

      <PageHeader
        title="Gestion des Notes & Bulletins"
        description="Enregistrez les évaluations, éditez les relevés de notes et suivez la progression des stagiaires."
        actions={
          !isStudent && selectedStudentId && activeStudentProfile && (
            <div className="flex items-center gap-2 shrink-0">
              <Button onClick={exportReportCard} variant="outline" size="sm" className="font-bold border-border cursor-pointer">
                Exporter le relevé
              </Button>
              <Button onClick={() => window.print()} variant="outline" size="sm" className="font-bold border-border cursor-pointer">
                <Printer size={15} className="mr-1.5" /> Imprimer Bulletin
              </Button>
            </div>
          )
        }
      />

      {isStudent ? (
        /* ─── STUDENT GRADES VIEW ─── */
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          id="print-bulletin"
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          {/* Student stats summaries */}
          <div className="lg:col-span-1 space-y-6 select-none">
            {/* General Average Card */}
            <div className="bg-surface border border-border rounded-[24px] p-6 shadow-sm flex flex-col justify-between relative overflow-hidden">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Moyenne Générale</span>
                  <p className="text-4xl font-black text-foreground mt-2">{activeStudentAverage || "N/A"}</p>
                </div>
                <div className="p-3 bg-blue-500/10 text-blue-500 border border-blue-400/20 rounded-2xl">
                  <Calculator size={22} />
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-border flex items-center justify-between text-xs font-semibold text-text-secondary">
                <span>Total Modules Evalués:</span>
                <span className="text-foreground font-extrabold">{activeStudentGrades.length}</span>
              </div>
            </div>

            {/* Performance Badge Card */}
            <div className="bg-surface border border-border rounded-[24px] p-6 shadow-sm flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Mention / Indicateur</span>
                  <div className="mt-3">
                    {activeStudentGrades.length > 0 ? (
                      <Badge className={cn("text-xs px-3 py-1 font-black rounded-lg border", getPerformanceIndicator(activeStudentAverage).color)}>
                        {getPerformanceIndicator(activeStudentAverage).label}
                      </Badge>
                    ) : (
                      <span className="text-sm text-text-muted">Aucune note</span>
                    )}
                  </div>
                </div>
                <div className="p-3 bg-emerald-500/10 text-emerald-500 border border-emerald-400/20 rounded-2xl">
                  <Award size={22} />
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-border text-[10px] font-semibold text-text-muted">
                Basé sur les moyennes pondérées cumulées.
              </div>
            </div>

            {/* Ranking Card */}
            <div className="bg-surface border border-border rounded-[24px] p-6 shadow-sm flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Rang de la Promotion</span>
                  <p className="text-3xl font-black text-foreground mt-2">
                    {rankingDetails.rank} <span className="text-xs text-text-muted font-bold">sur {rankingDetails.totalCount}</span>
                  </p>
                </div>
                <div className="p-3 bg-purple-500/10 text-purple-500 border border-purple-400/20 rounded-2xl">
                  <TrendingUp size={22} />
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-border text-[10px] font-semibold text-text-muted flex items-center justify-between">
                <span>Taux de Réussite de la promotion:</span>
                <span className="text-foreground font-bold">100%</span>
              </div>
            </div>
          </div>

          {/* Student grades table */}
          <div className="lg:col-span-2 bg-surface border border-border rounded-[24px] p-6 shadow-sm space-y-6">
            <h3 className="text-base font-extrabold text-foreground border-b border-border pb-3">Bulletin de notes officiel</h3>
            <div className="overflow-x-auto w-full">
              {activeStudentGrades.length === 0 ? (
                <div className="text-center py-10 text-text-muted text-xs font-semibold select-none">
                  Vos relevés de notes ne sont pas encore publiés.
                </div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-border text-[10px] text-text-muted uppercase tracking-widest font-extrabold bg-surface">
                      <th className="py-3 px-4">Module</th>
                      <th className="py-3 px-4 text-center">CC1</th>
                      <th className="py-3 px-4 text-center">CC2</th>
                      <th className="py-3 px-4 text-center">Exam</th>
                      <th className="py-3 px-4 text-center">Moyenne</th>
                      <th className="py-3 px-4 text-right">Appréciation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border text-xs font-semibold text-text-secondary">
                    {activeStudentGrades.map((g) => (
                      <tr key={g.id} className="hover:bg-surface/20">
                        <td className="py-4 px-4 font-extrabold text-foreground">{g.module}</td>
                        <td className="py-4 px-4 text-center">{g.cc1}/20</td>
                        <td className="py-4 px-4 text-center">{g.cc2}/20</td>
                        <td className="py-4 px-4 text-center">{g.exam}/20</td>
                        <td className="py-4 px-4 text-center">
                          <span className={cn(
                            "px-2 py-0.5 rounded font-black",
                            g.average >= 10 ? "text-emerald-700 bg-emerald-50" : "text-rose-700 bg-rose-50"
                          )}>
                            {g.average}/20
                          </span>
                        </td>
                        <td className="py-4 px-4 text-right text-text-muted max-w-xs truncate">{g.remark || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </motion.div>
      ) : (
        /* ─── TRAINER / ADMIN SYSTEM ─── */
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 select-none"
        >
          {/* Left list: search and click student */}
          <div className="lg:col-span-4 bg-surface border border-border rounded-[24px] p-5 shadow-sm space-y-4 no-print">
            <h3 className="text-xs font-black text-text-muted uppercase tracking-widest pb-2 border-b border-border">Stagiaires</h3>
            
            {/* Filters */}
            <div className="space-y-3">
              <div className="relative">
                <Input
                  placeholder="Rechercher par nom..."
                  className="h-9 text-xs pl-8 border-border"
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                />
                <Search className="absolute left-2.5 top-2.5 text-text-muted w-3.5 h-3.5" />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <select
                  className="h-8 rounded-lg border border-border bg-surface text-[10px] font-bold px-2 focus:outline-none focus:ring-2 focus:ring-sky-500 cursor-pointer"
                  value={selectedCenter}
                  onChange={(e) => setSelectedCenter(e.target.value)}
                >
                  <option value="">Tous Centres</option>
                  <option value="ISTA Kasba Tadla">Kasba Tadla</option>
                  <option value="ISTA Beni Mellal">Beni Mellal</option>
                  <option value="ISTA Khouribga">Khouribga</option>
                  <option value="ISTA Fquih Ben Salah">Fquih B.S.</option>
                  <option value="ISTA Azilal">Azilal</option>
                  <option value="ISTA Khenifra">Khenifra</option>
                </select>
                <select
                  className="h-8 rounded-lg border border-border bg-surface text-[10px] font-bold px-2 focus:outline-none focus:ring-2 focus:ring-sky-500 cursor-pointer"
                  value={selectedFiliere}
                  onChange={(e) => setSelectedFiliere(e.target.value)}
                >
                  <option value="">Toutes Filières</option>
                  {MODULES.map(m => (
                    <option key={m} value={m}>{m.substring(0, 15)}...</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Students roster list */}
            <div className="space-y-2 overflow-y-auto max-h-[400px] pr-1">
              {filteredStudentsList.map((st) => {
                const isActive = selectedStudentId === st.id;
                return (
                  <button
                    key={st.id}
                    onClick={() => { setSelectedStudentId(st.id); resetForm(); }}
                    className={cn(
                      "w-full text-left p-3 rounded-xl border flex flex-col justify-between cursor-pointer transition-all duration-150",
                      isActive
                        ? "bg-primary/10 border-primary/30 text-foreground font-extrabold"
                        : "border-border hover:border-slate-200 text-text-secondary bg-surface"
                    )}
                  >
                    <div>
                      <p className="text-xs font-black text-foreground truncate">{st.full_name || "Sans Nom"}</p>
                      <p className="text-[9px] text-text-muted mt-0.5 truncate">{st.email}</p>
                    </div>
                    <div className="flex gap-2 items-center mt-2 pt-2 border-t border-border w-full text-[9px] font-semibold text-text-muted">
                      <span>{st.center || "Non configuré"}</span>
                      <span>•</span>
                      <span>{st.specialization || "Non configuré"}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Area: Student detail bulletin & statistics */}
          <div className="lg:col-span-8 bg-surface border border-border rounded-[24px] p-6 shadow-sm space-y-6">
            {!selectedStudentId ? (
              <div className="text-center py-24 text-text-muted text-sm font-semibold select-none flex flex-col items-center justify-center">
                <Award size={36} className="text-text-faint mb-2 animate-bounce" />
                <p>Sélectionnez un stagiaire dans la liste pour consulter et éditer son bulletin de notes.</p>
              </div>
            ) : (
              <div id="print-bulletin" className="space-y-6">
                {/* Student info panel */}
                {activeStudentProfile && (
                  <div className="bg-surface border border-border p-4.5 rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-black text-foreground">{activeStudentProfile.full_name}</h3>
                      <p className="text-xs text-text-muted font-medium mt-0.5">{activeStudentProfile.email}</p>
                      <p className="text-[10px] text-text-secondary font-semibold mt-1">
                        {activeStudentProfile.center} | {activeStudentProfile.specialization}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-left sm:text-right select-none">
                        <span className="text-[9px] font-bold text-text-muted uppercase tracking-widest block">Moyenne Générale</span>
                        <span className="text-2xl font-black text-foreground mt-1 block">{activeStudentAverage || "N/A"}</span>
                      </div>
                      <div className="h-10 w-px bg-border" />
                      <div className="text-left sm:text-right select-none">
                        <span className="text-[9px] font-bold text-text-muted uppercase tracking-widest block">Classement</span>
                        <span className="text-lg font-extrabold text-primary mt-1 block">{rankingDetails.rank} sur {rankingDetails.totalCount}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Grades list table */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center select-none no-print">
                    <h4 className="font-extrabold text-sm text-foreground flex items-center gap-1.5">
                      <BookOpen size={16} className="text-sky-500" /> Relevé de Notes
                    </h4>
                    <Button onClick={() => { resetForm(); setEditingGrade(null); setGradeOpen(true); }} size="sm" className="font-bold rounded-lg cursor-pointer py-1 h-7 text-[10px]">
                      <Plus size={12} className="mr-1" /> Ajouter une note
                    </Button>
                  </div>

                  <div className="overflow-x-auto w-full border border-border rounded-xl">
                    {activeStudentGrades.length === 0 ? (
                      <div className="text-center py-12 text-text-muted text-xs font-semibold select-none">
                        Aucune note n&apos;est actuellement enregistrée pour ce stagiaire.
                      </div>
                    ) : (
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-border text-[10px] text-text-muted uppercase tracking-widest font-extrabold bg-surface">
                            <th className="py-3 px-4">Module</th>
                            <th className="py-3 px-4 text-center">CC1</th>
                            <th className="py-3 px-4 text-center">CC2</th>
                            <th className="py-3 px-4 text-center">Examen</th>
                            <th className="py-3 px-4 text-center">Moyenne</th>
                            <th className="py-3 px-4 text-center">Mention</th>
                            <th className="py-3 px-4 text-right no-print">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border text-xs font-semibold text-text-secondary">
                          {activeStudentGrades.map((g) => (
                            <tr key={g.id} className="hover:bg-surface/10">
                              <td className="py-3.5 px-4 font-extrabold text-foreground">{g.module}</td>
                              <td className="py-3.5 px-4 text-center">{g.cc1}/20</td>
                              <td className="py-3.5 px-4 text-center">{g.cc2}/20</td>
                              <td className="py-3.5 px-4 text-center">{g.exam}/20</td>
                              <td className="py-3.5 px-4 text-center">
                                <span className={cn(
                                  "px-2 py-0.5 rounded font-black",
                                  g.average >= 10 ? "text-emerald-700 bg-emerald-50" : "text-rose-700 bg-rose-50"
                                )}>
                                  {g.average}/20
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-center">
                                <Badge className={cn("text-[9px] px-1.5 py-0.2 rounded-md font-bold border", getPerformanceIndicator(g.average).color)}>
                                  {getPerformanceIndicator(g.average).label}
                                </Badge>
                              </td>
                              <td className="py-3.5 px-4 text-right no-print">
                                <div className="flex justify-end gap-1.5">
                                  <button onClick={() => handleEditClick(g)} className="text-text-muted hover:text-sky-600 transition-colors p-0.5 cursor-pointer">
                                    <Edit2 size={12} />
                                  </button>
                                  <button onClick={() => handleDeleteClick(g.id)} className="text-text-muted hover:text-red-600 transition-colors p-0.5 cursor-pointer">
                                    <Trash2 size={12} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>

                {/* SVG Visual Grade tier distribution (For Admin overview stats) */}
                {isAdmin && Object.values(tierDistribution).some(v => v > 0) && (
                  <div className="bg-surface border border-border p-5 rounded-2xl space-y-4 no-print">
                    <div>
                      <h4 className="font-extrabold text-xs text-foreground uppercase tracking-wider">Répartition analytique des promotions</h4>
                      <p className="text-[10px] text-text-muted mt-0.5 font-medium">Répartition générale des stagiaires évalués par mention</p>
                    </div>

                    <div className="flex items-end justify-around h-32 pt-4 select-none">
                      {Object.entries(tierDistribution).map(([tierName, count]) => {
                        const maxCount = Math.max(...Object.values(tierDistribution)) || 1;
                        const heightPercent = `${(count / maxCount) * 75}%`;
                        const colorMap: Record<string, string> = {
                          Excellent: "bg-emerald-500",
                          TresBien: "bg-teal-500",
                          Bien: "bg-blue-500",
                          Passable: "bg-amber-500",
                          Risque: "bg-rose-500",
                        };
                        return (
                          <div key={tierName} className="flex flex-col items-center gap-2 w-16">
                            <span className="text-[10px] font-black text-text-secondary">{count}</span>
                            <div className={cn("w-6 rounded-t-md transition-all duration-500", colorMap[tierName])} style={{ height: heightPercent }} />
                            <span className="text-[9px] font-bold text-text-muted uppercase truncate w-full text-center">{tierName === "TresBien" ? "Tr. Bien" : tierName}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* Grade entry dialog modal */}
      <Dialog open={gradeOpen} onOpenChange={setGradeOpen}>
        <DialogContent className="max-w-md border-border bg-surface text-foreground rounded-[24px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-extrabold text-foreground">
              {editingGrade ? "Modifier les notes" : "Enregistrer les notes"}
            </DialogTitle>
            <DialogDescription className="text-text-secondary text-xs font-medium">
              Veuillez saisir les notes sur 20. La moyenne générale sera calculée automatiquement.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleGradeSubmit} className="space-y-4 pt-2">
            {/* Module selection */}
            <div className="space-y-1">
              <Label htmlFor="gradeModule" className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Module pédagogique</Label>
              <select
                id="gradeModule"
                className="w-full h-9 rounded-lg border border-border bg-surface text-xs px-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500 cursor-pointer"
                value={form.module}
                onChange={(e) => setForm({ ...form, module: e.target.value })}
                disabled={!!editingGrade}
              >
                {MODULES.map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>

            {/* CC1, CC2, Exam inputs */}
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label htmlFor="cc1" className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Note CC1</Label>
                <Input
                  id="cc1"
                  type="number"
                  step="0.25"
                  min="0"
                  max="20"
                  placeholder="Ex: 14"
                  className="h-9 text-xs border-border"
                  value={form.cc1}
                  onChange={(e) => setForm({ ...form, cc1: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="cc2" className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Note CC2</Label>
                <Input
                  id="cc2"
                  type="number"
                  step="0.25"
                  min="0"
                  max="20"
                  placeholder="Ex: 15.5"
                  className="h-9 text-xs border-border"
                  value={form.cc2}
                  onChange={(e) => setForm({ ...form, cc2: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="exam" className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Examen</Label>
                <Input
                  id="exam"
                  type="number"
                  step="0.25"
                  min="0"
                  max="20"
                  placeholder="Ex: 12.75"
                  className="h-9 text-xs border-border"
                  value={form.exam}
                  onChange={(e) => setForm({ ...form, exam: e.target.value })}
                  required
                />
              </div>
            </div>

            {/* Appreciations / Remarks */}
            <div className="space-y-1">
              <Label htmlFor="remark" className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Appréciation / Remarque</Label>
              <Input
                id="remark"
                className="h-9 text-xs border-border"
                placeholder="Ex: Bon travail, à encourager..."
                value={form.remark}
                onChange={(e) => setForm({ ...form, remark: e.target.value })}
              />
            </div>

            <DialogFooter className="pt-4 border-t border-border mt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setGradeOpen(false)}
                className="border-border text-text-secondary hover:bg-surface rounded-xl font-semibold text-xs cursor-pointer h-9 px-4"
              >
                Annuler
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={formLoading}
                className="font-bold text-xs rounded-xl cursor-pointer h-9 px-4"
              >
                {formLoading ? (
                  <>
                    <Loader2 className="w-3 h-3 mr-1.5 animate-spin" />
                    Sauvegarde...
                  </>
                ) : (
                  "Enregistrer"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
