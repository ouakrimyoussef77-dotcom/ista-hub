"use client";

import React from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { FileText, Printer, Search, BookOpen, Plus, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";
import { useGrades, MODULES } from "./use-grades";
import { GradeStats } from "./grade-stats";
import { GradeTable } from "./grade-table";
import { GradeForm } from "./grade-form";

interface GradesClientProps {
  students: any[];
}

export default function GradesClient({ students }: GradesClientProps) {
  const { profile } = useAuth();
  const isAdmin = profile?.role === "admin";
  const isTrainer = profile?.role === "trainer";

  const {
    loading, selectedCenter, setSelectedCenter,
    selectedFiliere, setSelectedFiliere, studentSearch, setStudentSearch,
    selectedStudentId, setSelectedStudentId, gradeOpen, setGradeOpen,
    editingGrade, formLoading, form, setForm,
    handleGradeSubmit, handleEditClick, handleDeleteClick, resetForm, setEditingGrade,
    getPerformanceIndicator, filteredStudentsList, activeStudentProfile,
    activeStudentGrades, activeStudentAverage, rankingDetails, tierDistribution,
    exportReportCard, isStudent,
  } = useGrades(students);

  return (
    <div className="space-y-6">
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #print-bulletin, #print-bulletin * { visibility: visible; }
          #print-bulletin { position: absolute; left: 0; top: 0; width: 100%; }
          .no-print { display: none !important; }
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
        <div id="print-bulletin" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <GradeStats
            activeStudentAverage={activeStudentAverage}
            activeStudentGrades={activeStudentGrades}
            getPerformanceIndicator={getPerformanceIndicator}
            rankingDetails={rankingDetails}
          />
          <div className="lg:col-span-2 bg-surface border border-border rounded-[24px] p-6 shadow-sm space-y-6">
            <h3 className="text-base font-extrabold text-foreground border-b border-border pb-3">Bulletin de notes officiel</h3>
            <GradeTable
              grades={activeStudentGrades}
              getPerformanceIndicator={getPerformanceIndicator}
              onEdit={handleEditClick}
              onDelete={handleDeleteClick}
              showActions={false}
            />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 select-none">
          <div className="lg:col-span-4 bg-surface border border-border rounded-[24px] p-5 shadow-sm space-y-4 no-print">
            <h3 className="text-xs font-black text-text-muted uppercase tracking-widest pb-2 border-b border-border">Stagiaires</h3>
            <div className="space-y-3">
              <div className="relative">
                <Input placeholder="Rechercher par nom..." className="h-9 text-xs pl-8 border-border" value={studentSearch} onChange={(e) => setStudentSearch(e.target.value)} />
                <Search className="absolute left-2.5 top-2.5 text-text-muted w-3.5 h-3.5" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select className="h-8 rounded-lg border border-border bg-surface text-[10px] font-bold px-2 focus:outline-none focus:ring-2 focus:ring-sky-500 cursor-pointer" value={selectedCenter} onChange={(e) => setSelectedCenter(e.target.value)}>
                  <option value="">Tous Centres</option>
                  <option value="ISTA Kasba Tadla">Kasba Tadla</option>
                  <option value="ISTA Beni Mellal">Beni Mellal</option>
                  <option value="ISTA Khouribga">Khouribga</option>
                  <option value="ISTA Fquih Ben Salah">Fquih B.S.</option>
                  <option value="ISTA Azilal">Azilal</option>
                  <option value="ISTA Khenifra">Khenifra</option>
                </select>
                <select className="h-8 rounded-lg border border-border bg-surface text-[10px] font-bold px-2 focus:outline-none focus:ring-2 focus:ring-sky-500 cursor-pointer" value={selectedFiliere} onChange={(e) => setSelectedFiliere(e.target.value)}>
                  <option value="">Toutes Filières</option>
                  {MODULES.map(m => <option key={m} value={m}>{m.substring(0, 15)}...</option>)}
                </select>
              </div>
            </div>
            <div className="space-y-2 overflow-y-auto max-h-[400px] pr-1">
              {filteredStudentsList.map((st: any) => {
                const isActive = selectedStudentId === st.id;
                return (
                  <button key={st.id} onClick={() => { setSelectedStudentId(st.id); resetForm(); }} className={cn("w-full text-left p-3 rounded-xl border flex flex-col justify-between cursor-pointer transition-all duration-150", isActive ? "bg-primary/10 border-primary/30 text-foreground font-extrabold" : "border-border hover:border-slate-200 text-text-secondary bg-surface")}>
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

          <div className="lg:col-span-8 bg-surface border border-border rounded-[24px] p-6 shadow-sm space-y-6">
            {!selectedStudentId ? (
              <EmptyState icon={<Award size={24} />} title="Aucun stagiaire sélectionné" description="Sélectionnez un stagiaire dans la liste pour consulter et éditer son bulletin de notes." />
            ) : (
              <div id="print-bulletin" className="space-y-6">
                {activeStudentProfile && (
                  <div className="bg-surface border border-border p-4.5 rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-black text-foreground">{activeStudentProfile.full_name}</h3>
                      <p className="text-xs text-text-muted font-medium mt-0.5">{activeStudentProfile.email}</p>
                      <p className="text-[10px] text-text-secondary font-semibold mt-1">{activeStudentProfile.center} | {activeStudentProfile.specialization}</p>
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

                <div className="space-y-4">
                  <div className="flex justify-between items-center select-none no-print">
                    <h4 className="font-extrabold text-sm text-foreground flex items-center gap-1.5">
                      <BookOpen size={16} className="text-sky-500" /> Relevé de Notes
                    </h4>
                    <Button onClick={() => { resetForm(); setEditingGrade(null); setGradeOpen(true); }} size="sm" className="font-bold rounded-lg cursor-pointer py-1 h-7 text-[10px]">
                      <Plus size={12} className="mr-1" /> Ajouter une note
                    </Button>
                  </div>
                  <GradeTable grades={activeStudentGrades} getPerformanceIndicator={getPerformanceIndicator} onEdit={handleEditClick} onDelete={handleDeleteClick} emptyTitle="Aucune note" emptyDescription="Aucune note n'est actuellement enregistrée pour ce stagiaire." />
                </div>

                {(isAdmin || isTrainer) && Object.values(tierDistribution).some(v => v > 0) && (
                  <div className="bg-surface border border-border p-5 rounded-2xl space-y-4 no-print">
                    <div>
                      <h4 className="font-extrabold text-xs text-foreground uppercase tracking-wider">Répartition analytique des promotions</h4>
                      <p className="text-[10px] text-text-muted mt-0.5 font-medium">Répartition générale des stagiaires évalués par mention</p>
                    </div>
                    <div className="flex items-end justify-around h-32 pt-4 select-none">
                      {Object.entries(tierDistribution).map(([tierName, count]) => {
                        const maxCount = Math.max(...Object.values(tierDistribution)) || 1;
                        const heightPercent = `${(Number(count) / maxCount) * 75}%`;
                        const colorMap: Record<string, string> = {
                          Excellent: "bg-emerald-500", TresBien: "bg-teal-500", Bien: "bg-blue-500",
                          Passable: "bg-amber-500", Risque: "bg-rose-500",
                        };
                        return (
                          <div key={tierName} className="flex flex-col items-center gap-2 w-16">
                            <span className="text-[10px] font-black text-text-secondary">{String(count)}</span>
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
        </div>
      )}

      <GradeForm open={gradeOpen} onOpenChange={setGradeOpen} editingGrade={editingGrade} form={form} setForm={setForm} formLoading={formLoading} onSubmit={handleGradeSubmit} />
    </div>
  );
}
