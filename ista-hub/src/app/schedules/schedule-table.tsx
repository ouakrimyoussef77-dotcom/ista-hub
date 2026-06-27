"use client";

import { CalendarIcon, Clock, Edit2, Trash2, User, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";

interface ScheduleTableProps {
  loading: boolean;
  schedules: any[];
  viewMode: "calendar" | "daily" | "list";
  dailySchedules: any[];
  dayCounts: Record<string, number>;
  calendarGridData: Record<string, Record<string, any[]>>;
  activeDay: string;
  setActiveDay: (d: string) => void;
  getBlockColor: (f: string) => string;
  handleEditClick: (item: any) => void;
  handleDeleteClick: (id: string) => void;
  isAdmin: boolean;
  DAYS: string[];
  TIME_SLOTS: { start: string; end: string; label: string }[];
}

export function ScheduleTable({
  loading, schedules, viewMode, dailySchedules, dayCounts, calendarGridData,
  activeDay, setActiveDay, getBlockColor, handleEditClick, handleDeleteClick,
  isAdmin, DAYS, TIME_SLOTS,
}: ScheduleTableProps) {
  if (loading && schedules.length === 0) {
    return (
      <div className="bg-surface border border-border rounded-[24px] shadow-sm overflow-hidden p-6 space-y-4 no-print">
        <div className="h-8 bg-surface rounded-lg w-48 animate-pulse" />
        <div className="grid grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="h-4 bg-surface rounded w-full animate-pulse" />
              {Array.from({ length: 4 }).map((_, j) => (
                <div key={j} className="h-20 bg-surface rounded-xl animate-pulse" />
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (schedules.length === 0) {
    return (
      <div className="bg-surface border border-border rounded-[24px] shadow-sm p-6">
        <EmptyState icon={<CalendarIcon size={20} />} title="Aucun cours programmé" description="Aucun cours ne correspond aux filtres sélectionnés. Modifiez vos filtres ou ajoutez un nouveau créneau." />
      </div>
    );
  }

  if (viewMode === "calendar") return <CalendarView DAYS={DAYS} TIME_SLOTS={TIME_SLOTS} calendarGridData={calendarGridData} getBlockColor={getBlockColor} handleEditClick={handleEditClick} handleDeleteClick={handleDeleteClick} isAdmin={isAdmin} />;
  if (viewMode === "daily") return <DailyView DAYS={DAYS} dailySchedules={dailySchedules} dayCounts={dayCounts} activeDay={activeDay} setActiveDay={setActiveDay} handleEditClick={handleEditClick} handleDeleteClick={handleDeleteClick} isAdmin={isAdmin} />;
  return <ListView schedules={schedules} handleEditClick={handleEditClick} handleDeleteClick={handleDeleteClick} isAdmin={isAdmin} />;
}

function CalendarView({ DAYS, TIME_SLOTS, calendarGridData, getBlockColor, handleEditClick, handleDeleteClick, isAdmin }: any) {
  return (
    <div className="bg-surface border border-border rounded-[24px] shadow-sm overflow-hidden p-6 space-y-4">
      <div className="overflow-x-auto w-full">
        <table className="w-full border-collapse min-w-[800px]">
          <thead>
            <tr className="border-b border-border select-none text-[11px] font-extrabold text-text-muted uppercase tracking-widest bg-surface">
              <th className="py-3 px-4 w-[160px] text-left">Créneaux</th>
              {DAYS.map((day: string) => (
                <th key={day} className="py-3 px-4 text-center">{day}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border text-xs">
            {TIME_SLOTS.map((slot: any) => (
              <tr key={slot.start} className="min-h-[120px]">
                <td className="py-5 px-4 font-bold text-foreground align-middle">
                  <div className="flex items-center gap-1.5">
                    <Clock size={14} className="text-text-muted" />
                    <div>
                      <p className="text-[10px] text-text-muted select-none font-medium">{slot.label}</p>
                      <p className="text-xs font-black mt-0.5">{slot.start} - {slot.end}</p>
                    </div>
                  </div>
                </td>
                {DAYS.map((day: string) => {
                  const cellClasses = calendarGridData[day]?.[slot.start] || [];
                  return (
                    <td key={day} className="p-2 align-top w-[140px]">
                      <div className="space-y-2">
                        {cellClasses.map((item: any) => (
                          <div key={item.id} className={cn("p-3 rounded-xl border flex flex-col justify-between group transition-all relative overflow-hidden", getBlockColor(item.filiere))}>
                            <div>
                              <div className="flex justify-between items-start">
                                <p className="font-extrabold tracking-wide uppercase text-[9px] truncate w-[90px]">{item.group}</p>
                                {isAdmin && (
                                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity no-print">
                                    <button onClick={() => handleEditClick(item)} className="text-text-muted hover:text-primary transition-colors p-0.5 cursor-pointer"><Edit2 size={10} /></button>
                                    <button onClick={() => handleDeleteClick(item.id)} className="text-text-muted hover:text-danger transition-colors p-0.5 cursor-pointer"><Trash2 size={10} /></button>
                                  </div>
                                )}
                              </div>
                              <p className="font-black text-foreground mt-1.5 leading-snug line-clamp-2 text-[11px]">{item.module}</p>
                            </div>
                            <div className="mt-3 space-y-1 text-[9px] font-bold text-text-secondary border-t border-border/50 pt-2">
                              <p className="flex items-center gap-1"><User size={11} className="shrink-0" /><span className="truncate">{item.trainer}</span></p>
                              <p className="flex items-center gap-1"><MapPin size={11} className="shrink-0" /><span>Salle {item.room}</span></p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function DailyView({ DAYS, dailySchedules, dayCounts, activeDay, setActiveDay, handleEditClick, handleDeleteClick, isAdmin }: any) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      <div className="lg:col-span-1 bg-surface border border-border rounded-[24px] p-5 shadow-sm space-y-2 select-none no-print">
        <h3 className="text-xs font-black text-text-muted uppercase tracking-widest px-2 pb-2 border-b border-border">Jours de la semaine</h3>
        {DAYS.map((day: string) => {
          const dayCount = dayCounts[day] || 0;
          return (
            <button
              key={day}
              onClick={() => setActiveDay(day)}
              className={cn(
                "w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between cursor-pointer transition-colors duration-150",
                activeDay === day ? "bg-primary/15 text-primary" : "text-text-secondary hover:bg-surface hover:text-foreground"
              )}
            >
              <span>{day}</span>
              <Badge variant="outline" className={cn("text-[9px] px-1.5 py-0.2 rounded-md font-extrabold", activeDay === day ? "bg-primary/10 border-primary/25" : "border-border")}>{dayCount}</Badge>
            </button>
          );
        })}
      </div>

      <div className="lg:col-span-3 bg-surface border border-border rounded-[24px] p-6 shadow-sm space-y-6">
        <div className="border-b border-border pb-3 select-none flex justify-between items-center">
          <div>
            <h3 className="font-extrabold text-foreground text-lg">Planning du {activeDay}</h3>
            <p className="text-[10px] font-bold text-text-muted uppercase tracking-wider mt-0.5">Chronologie des cours programmés</p>
          </div>
          <Badge className="bg-sky-500/10 text-sky-600 border border-sky-400/20 px-2.5 py-0.5 font-bold text-xs select-none">{dailySchedules.length} Cours</Badge>
        </div>

        <div className="relative border-l border-border pl-6 space-y-6">
          {dailySchedules.length === 0 ? (
            <div className="text-center py-10 text-text-muted text-xs font-semibold select-none">Aucun cours programmé ce jour.</div>
          ) : (
            dailySchedules.map((item: any) => (
              <div key={item.id} className="relative group timeline-item">
                <div className="absolute -left-[31px] top-1.5 w-2.5 h-2.5 rounded-full bg-primary border-2 border-surface shadow-sm shadow-primary/30 z-10" />
                <div className="bg-surface hover:bg-surface border border-border hover:border-slate-250 p-4 rounded-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 transition-all">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black text-foreground">{item.start_time} - {item.end_time}</span>
                      <Badge className="text-[8px] font-bold tracking-widest uppercase bg-slate-200/50 text-text-secondary border-none px-1.5 rounded">{item.group}</Badge>
                    </div>
                    <h4 className="font-black text-foreground text-sm">{item.module}</h4>
                    <p className="text-xs text-text-muted font-semibold">{item.filiere}</p>
                  </div>
                  <div className="flex flex-col sm:items-end gap-1.5 text-xs text-text-secondary font-bold shrink-0">
                    <p className="flex items-center gap-1.5"><User size={13} className="text-text-muted" /><span>{item.trainer}</span></p>
                    <p className="flex items-center gap-1.5"><MapPin size={13} className="text-text-muted" /><span>Salle {item.room}</span></p>
                  </div>
                  {isAdmin && (
                    <div className="flex gap-2 justify-end pt-2 sm:pt-0 border-t border-border/20 sm:border-none shrink-0 no-print">
                      <Button variant="outline" size="sm" className="h-8 w-8 p-0 cursor-pointer border-border hover:border-primary/30" onClick={() => handleEditClick(item)}><Edit2 className="w-3.5 h-3.5 text-primary" /></Button>
                      <Button variant="outline" size="sm" className="h-8 w-8 p-0 cursor-pointer border-border hover:border-red-200" onClick={() => handleDeleteClick(item.id)}><Trash2 className="w-3.5 h-3.5 text-red-500" /></Button>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function ListView({ schedules, handleEditClick, handleDeleteClick, isAdmin }: any) {
  return (
    <div className="bg-surface border border-border rounded-[24px] shadow-sm overflow-hidden p-6">
      <div className="overflow-x-auto w-full">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-border text-[10px] text-text-muted uppercase tracking-widest font-extrabold bg-surface select-none">
              <th className="py-4 px-6">Jour & Horaires</th>
              <th className="py-4 px-6">Groupe</th>
              <th className="py-4 px-6">Module & Filière</th>
              <th className="py-4 px-6">Formateur</th>
              <th className="py-4 px-6">Salle</th>
              {isAdmin && <th className="py-4 px-6 text-right no-print">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-border text-xs">
            {schedules.map((item: any) => (
              <tr key={item.id} className="hover:bg-surface/30 transition-colors">
                <td className="py-4 px-6 font-bold text-foreground">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-[9px] font-black uppercase text-primary bg-primary/10 border-none py-0.5 rounded px-2">{item.day}</Badge>
                    <span className="text-xs font-black">{item.start_time} - {item.end_time}</span>
                  </div>
                </td>
                <td className="py-4 px-6 font-black uppercase text-foreground">{item.group}</td>
                <td className="py-4 px-6">
                  <p className="font-extrabold text-foreground">{item.module}</p>
                  <p className="text-[10px] text-text-muted font-medium mt-0.5">{item.filiere}</p>
                </td>
                <td className="py-4 px-6 text-text-secondary font-semibold">{item.trainer}</td>
                <td className="py-4 px-6 font-semibold text-text-secondary">Salle {item.room}</td>
                {isAdmin && (
                  <td className="py-4 px-6 text-right no-print">
                    <div className="flex justify-end gap-1.5">
                      <Button variant="outline" size="sm" className="h-8 w-8 p-0 cursor-pointer border-border" onClick={() => handleEditClick(item)}><Edit2 className="w-3.5 h-3.5 text-primary" /></Button>
                      <Button variant="outline" size="sm" className="h-8 w-8 p-0 cursor-pointer border-border hover:border-red-200" onClick={() => handleDeleteClick(item.id)}><Trash2 className="w-3.5 h-3.5 text-red-500" /></Button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
