"use client";

interface AttendanceStatsProps {
  filteredStudentsLength: number;
  dateStats: { present: number; absent: number; late: number; excused: number };
  dailyPresenceRate: number;
}

export function AttendanceStats({ filteredStudentsLength, dateStats, dailyPresenceRate }: AttendanceStatsProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
      <div className="bg-surface p-5 rounded-2xl border border-border shadow-sm flex flex-col justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-text-secondary">Total Stagiaires</span>
        <p className="text-2xl font-black text-foreground mt-2">{filteredStudentsLength}</p>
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
          <path className="text-border" strokeWidth="3.5" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
          <path className="text-primary" strokeDasharray={`${dailyPresenceRate}, 100`} strokeWidth="3.5" strokeLinecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
          <text x="18" y="20.5" className="font-black text-[9px] text-foreground" textAnchor="middle">{dailyPresenceRate}%</text>
        </svg>
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 block">Taux Présence</span>
          <p className="text-[9px] text-text-muted font-medium">Moyenne du jour</p>
        </div>
      </div>
    </div>
  );
}
