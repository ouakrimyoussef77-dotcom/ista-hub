"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { toast } from "sonner";

export const MODULES = [
  "Développement Digital", "Infrastructure Digitale", "Gestion des Entreprises",
  "Administration Réseaux", "Électromécanique",
  "Électricité de Maintenance Industrielle", "Génie Civil",
];

export function useGrades(students: any[]) {
  const { profile, user } = useAuth();
  const isStudent = profile?.role === "student";

  const [allGrades, setAllGrades] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedCenter, setSelectedCenter] = useState("");
  const [selectedFiliere, setSelectedFiliere] = useState("");
  const [studentSearch, setStudentSearch] = useState("");
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);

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

  useEffect(() => { loadAllGrades(); }, [loadAllGrades]);

  useEffect(() => {
    if (isStudent && user) setSelectedStudentId(user.id);
  }, [isStudent, user]);

  const handleGradeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId) return;
    setFormLoading(true);
    try {
      const res = await fetch("/api/grades", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, id: editingGrade?.id || undefined, student_id: selectedStudentId }),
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
      const res = await fetch(`/api/grades?id=${id}`, { method: "DELETE" });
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
    setForm({ module: "Développement Digital", cc1: "", cc2: "", exam: "", remark: "" });
  };

  const getPerformanceIndicator = (avg: number) => {
    if (avg >= 16) return { label: "Excellent", color: "text-emerald-600 bg-emerald-50 border-emerald-250", badgeColor: "bg-emerald-500" };
    if (avg >= 14) return { label: "Très Bien", color: "text-teal-600 bg-teal-50 border-teal-250", badgeColor: "bg-teal-500" };
    if (avg >= 12) return { label: "Bien", color: "text-blue-600 bg-blue-50 border-blue-250", badgeColor: "bg-blue-500" };
    if (avg >= 10) return { label: "Passable", color: "text-amber-600 bg-amber-50 border-amber-250", badgeColor: "bg-amber-500" };
    return { label: "À Risque", color: "text-rose-600 bg-rose-50 border-rose-250", badgeColor: "bg-rose-500" };
  };

  const filteredStudentsList = useMemo(() =>
    students.filter((s) => {
      const matchesSearch = s.full_name?.toLowerCase().includes(studentSearch.toLowerCase()) || s.email?.toLowerCase().includes(studentSearch.toLowerCase());
      const matchesCenter = selectedCenter === "" || s.center === selectedCenter;
      const matchesFiliere = selectedFiliere === "" || s.specialization === selectedFiliere;
      return matchesSearch && matchesCenter && matchesFiliere;
    }),
    [students, studentSearch, selectedCenter, selectedFiliere]
  );

  const activeStudentProfile = useMemo(() => {
    if (!selectedStudentId) return null;
    return students.find((s) => s.id === selectedStudentId) || (isStudent ? profile : null);
  }, [selectedStudentId, students, isStudent, profile]);

  const activeStudentGrades = useMemo(() =>
    allGrades.filter((g) => g.student_id === selectedStudentId),
    [selectedStudentId, allGrades]
  );

  const activeStudentAverage = useMemo(() => {
    if (activeStudentGrades.length === 0) return 0;
    const sum = activeStudentGrades.reduce((acc, curr) => acc + curr.average, 0);
    return Number((sum / activeStudentGrades.length).toFixed(2));
  }, [activeStudentGrades]);

  const rankingDetails = useMemo(() => {
    const averagesByStudent: Record<string, any> = {};
    allGrades.forEach(g => {
      if (!averagesByStudent[g.student_id]) averagesByStudent[g.student_id] = { sum: 0, count: 0 };
      averagesByStudent[g.student_id].sum += g.average;
      averagesByStudent[g.student_id].count += 1;
    });
    const rankList = Object.keys(averagesByStudent).map(sid => ({
      studentId: sid,
      average: Number((averagesByStudent[sid].sum / averagesByStudent[sid].count).toFixed(2)),
    })).sort((a, b) => b.average - a.average);
    const rankIndex = rankList.findIndex(r => r.studentId === selectedStudentId);
    return { rank: rankIndex === -1 ? "-" : rankIndex + 1, totalCount: rankList.length === 0 ? students.length : rankList.length };
  }, [allGrades, selectedStudentId, students]);

  const tierDistribution = useMemo(() => {
    const averagesByStudent: Record<string, { sum: number; count: number }> = {};
    allGrades.forEach(g => {
      if (!averagesByStudent[g.student_id]) averagesByStudent[g.student_id] = { sum: 0, count: 0 };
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

  const exportReportCard = () => {
    if (!activeStudentProfile) return;
    const headers = ["Module", "Contrôle 1", "Contrôle 2", "Examen", "Moyenne", "Appréciation"];
    const rows = activeStudentGrades.map(g => [g.module, g.cc1, g.cc2, g.exam, g.average, g.remark || "-"]);
    const csvContent = "data:text/csv;charset=utf-8,\uFEFF" + [
      [`Bulletin de notes de : ${activeStudentProfile.full_name}`].join(","),
      [`Email : ${activeStudentProfile.email}`].join(","),
      [`Centre : ${activeStudentProfile.center || "Non configuré"}`].join(","),
      [`Filière : ${activeStudentProfile.specialization || "Non configurée"}`].join(","),
      [],
      headers.join(","),
      ...rows.map(e => e.join(",")),
    ].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `bulletin_${activeStudentProfile.full_name?.replace(/\s+/g, "_")}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return {
    allGrades, loading, selectedCenter, setSelectedCenter,
    selectedFiliere, setSelectedFiliere, studentSearch, setStudentSearch,
    selectedStudentId, setSelectedStudentId, gradeOpen, setGradeOpen,
    editingGrade, formLoading, form, setForm,
    handleGradeSubmit, handleEditClick, handleDeleteClick, resetForm, setEditingGrade,
    getPerformanceIndicator, filteredStudentsList, activeStudentProfile,
    activeStudentGrades, activeStudentAverage, rankingDetails, tierDistribution,
    exportReportCard, loadAllGrades, isStudent,
  };
}
