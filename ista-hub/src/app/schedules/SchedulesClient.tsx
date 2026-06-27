"use client";

import React, { useEffect } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { Calendar as CalendarIcon, FileText, Printer, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import type { Profile } from "@/services/profilesService";
import { useSchedules, DAYS, TIME_SLOTS } from "./use-schedules";
import { ScheduleFilters } from "./schedule-filters";
import { ScheduleTable } from "./schedule-table";
import { ScheduleForm } from "./schedule-form";

interface SchedulesClientProps {
  trainers: Profile[];
}

export default function SchedulesClient({ trainers }: SchedulesClientProps) {
  const { profile } = useAuth();
  const isAdmin = profile?.role === "admin";
  const isTrainer = profile?.role === "trainer" || profile?.role === "admin";

  const {
    schedules, loading, viewMode, setViewMode,
    selectedCenter, setSelectedCenter, selectedFiliere, setSelectedFiliere,
    selectedTrainer, setSelectedTrainer, groupInput, handleGroupChange,
    activeDay, setActiveDay,
    createOpen, setCreateOpen, editingItem, setEditingItem, formLoading, form, setForm,
    handleCreateSubmit, handleEditClick, handleDeleteClick, resetForm, exportCSV,
    dailySchedules, dayCounts, calendarGridData, getBlockColor,
  } = useSchedules(trainers);

  useEffect(() => {
    if (profile) {
      if (isTrainer) {
        setSelectedTrainer(profile.id || "");
      } else if (profile.role === "student") {
        if (profile.center) setSelectedCenter(profile.center);
        if (profile.specialization) setSelectedFiliere(profile.specialization);
      }
    }
  }, [profile, isTrainer]);

  return (
    <div className="space-y-6">
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #print-area, #print-area * { visibility: visible; }
          #print-area { position: absolute; left: 0; top: 0; width: 100%; }
          .no-print { display: none !important; }
        }
      `}</style>

      <PageHeader
        title="Emploi du Temps"
        description="Consultez le calendrier des cours, gérez les réservations de salles et évitez les conflits."
        actions={
          <div className="flex items-center gap-2">
            <Button onClick={exportCSV} variant="outline" size="sm" className="font-bold border-border cursor-pointer">
              <FileText size={15} className="mr-1.5" /> Exporter Excel
            </Button>
            <Button onClick={() => window.print()} variant="outline" size="sm" className="font-bold border-border cursor-pointer">
              <Printer size={15} className="mr-1.5" /> Imprimer / PDF
            </Button>
            {isAdmin && (
              <Button onClick={() => { resetForm(); setEditingItem(null); setCreateOpen(true); }} size="sm" className="font-bold cursor-pointer">
                <Plus size={16} className="mr-1.5" /> Ajouter un cours
              </Button>
            )}
          </div>
        }
      />

      <ScheduleFilters
        selectedCenter={selectedCenter}
        setSelectedCenter={setSelectedCenter}
        selectedFiliere={selectedFiliere}
        setSelectedFiliere={setSelectedFiliere}
        groupInput={groupInput}
        handleGroupChange={handleGroupChange}
        selectedTrainer={selectedTrainer}
        setSelectedTrainer={setSelectedTrainer}
        viewMode={viewMode}
        setViewMode={setViewMode}
        profile={profile}
        isTrainer={isTrainer}
        trainers={trainers}
      />

      <div
        id="print-area"
      >
        <ScheduleTable
          loading={loading}
          schedules={schedules}
          viewMode={viewMode}
          dailySchedules={dailySchedules}
          dayCounts={dayCounts}
          calendarGridData={calendarGridData}
          activeDay={activeDay}
          setActiveDay={setActiveDay}
          getBlockColor={getBlockColor}
          handleEditClick={handleEditClick}
          handleDeleteClick={handleDeleteClick}
          isAdmin={isAdmin}
          DAYS={DAYS}
          TIME_SLOTS={TIME_SLOTS}
        />
      </div>

      <ScheduleForm
        open={createOpen}
        onOpenChange={setCreateOpen}
        editingItem={editingItem}
        form={form}
        setForm={setForm}
        formLoading={formLoading}
        onSubmit={handleCreateSubmit}
        trainers={trainers}
      />
    </div>
  );
}
