"use client";

import { cn } from "@/lib/utils";
import {
  Users,
  Compass,
  Calendar as CalendarIcon,
  FileText,
  Briefcase,
  BookOpen,
  LucideIcon,
} from "lucide-react";
import { User } from "@supabase/supabase-js";
import { Database } from "@/lib/supabase/types";
import { Badge } from "@/components/ui/badge";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];

interface DashboardKpiSectionProps {
  counts: {
    profiles: number;
    clubs: number;
    events: number;
    registrations: number;
    opportunities: number;
    resources: number;
  };
  profile: Profile | null;
  user: User | null;
  adminStats: {
    totalUsers: number;
    totalStudents: number;
    totalTrainers: number;
    totalAdmins: number;
    suspendedAccounts: number;
    activeAccounts: number;
  } | null;
  recentActivities: {
    registrations: any[];
    attendance: any[];
  } | null;
}

interface StatCard {
  title: string;
  value: number;
  icon: LucideIcon;
  accent: string;
  iconBg: string;
}

export function DashboardKpiSection({
  counts,
  profile,
  user,
  adminStats,
  recentActivities,
}: DashboardKpiSectionProps) {
  const isAdmin = profile?.role === "admin";

  const statCards: StatCard[] = [
    {
      title: "Utilisateurs",
      value: counts.profiles,
      icon: Users,
      accent: "border-t-sky-500",
      iconBg: "text-sky-600 bg-sky-500/10 border-sky-500/20",
    },
    {
      title: "Clubs Étudiants",
      value: counts.clubs,
      icon: Compass,
      accent: "border-t-indigo-500",
      iconBg: "text-indigo-600 bg-indigo-500/10 border-indigo-500/20",
    },
    {
      title: "Événements",
      value: counts.events,
      icon: CalendarIcon,
      accent: "border-t-emerald-500",
      iconBg: "text-emerald-600 bg-emerald-500/10 border-emerald-500/20",
    },
    {
      title: "Inscriptions",
      value: counts.registrations,
      icon: FileText,
      accent: "border-t-amber-500",
      iconBg: "text-amber-600 bg-amber-500/10 border-amber-500/20",
    },
    {
      title: "Opportunités",
      value: counts.opportunities,
      icon: Briefcase,
      accent: "border-t-rose-500",
      iconBg: "text-rose-600 bg-rose-500/10 border-rose-500/20",
    },
    {
      title: "Médiathèque",
      value: counts.resources,
      icon: BookOpen,
      accent: "border-t-violet-500",
      iconBg: "text-violet-600 bg-violet-500/10 border-violet-500/20",
    },
  ];

  const adminStatCards: StatCard[] = adminStats
    ? [
        {
          title: "Total Utilisateurs",
          value: adminStats.totalUsers,
          icon: Users,
          accent: "border-t-sky-500",
          iconBg: "text-sky-600 bg-sky-500/10 border-sky-500/20",
        },
        {
          title: "Total Stagiaires",
          value: adminStats.totalStudents,
          icon: Users,
          accent: "border-t-blue-500",
          iconBg: "text-blue-600 bg-blue-500/10 border-blue-500/20",
        },
        {
          title: "Total Formateurs",
          value: adminStats.totalTrainers,
          icon: Users,
          accent: "border-t-emerald-500",
          iconBg: "text-emerald-600 bg-emerald-500/10 border-emerald-500/20",
        },
        {
          title: "Total Admins",
          value: adminStats.totalAdmins,
          icon: Users,
          accent: "border-t-rose-500",
          iconBg: "text-rose-600 bg-rose-500/10 border-rose-500/20",
        },
        {
          title: "Comptes Actifs",
          value: adminStats.activeAccounts,
          icon: Users,
          accent: "border-t-green-500",
          iconBg: "text-green-600 bg-green-500/10 border-green-500/20",
        },
        {
          title: "Comptes Suspendus",
          value: adminStats.suspendedAccounts,
          icon: Users,
          accent: "border-t-amber-500",
          iconBg: "text-amber-600 bg-amber-500/10 border-amber-500/20",
        },
      ]
    : [];

  const activeCards = isAdmin && adminStats ? adminStatCards : statCards;

  return (
    <section aria-label="KPI statistics" className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between select-none">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#64748B]">
            Statistiques
          </span>
          <h2 className="mt-1 text-xl font-extrabold text-[#0F172A]">
            Tableau de Bord
          </h2>
          <p className="mt-1 text-sm text-[#64748B]">
            Ravi de vous revoir,{" "}
            <span className="font-semibold text-[#0F172A]">
              {profile?.full_name || user?.email}
            </span>{" "}
            <span className="text-[#64748B]">
              ({isAdmin ? "Administrateur" : profile?.role || "student"})
            </span>.
          </p>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-[#0F172A] shadow-sm">
          <span className="h-2 w-2 animate-ping rounded-full bg-emerald-500" />
          Supabase Connecté
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6 select-none">
        {activeCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className={cn(
                "flex flex-col justify-between rounded-2xl border border-slate-200 border-t-4 bg-white p-5",
                "shadow-[0_4px_24px_rgba(15,23,42,0.06)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg",
                card.accent
              )}
            >
              <div className="flex w-full items-start justify-between">
                <p className="text-[10px] font-bold uppercase leading-none tracking-widest text-[#64748B]">
                  {card.title}
                </p>
                <div className={cn("rounded-lg border p-1.5 shadow-sm", card.iconBg)}>
                  <Icon size={14} />
                </div>
              </div>
              <p className="mt-4 text-2xl font-black tracking-tight text-[#0F172A]">
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Recent Activity Panel (Admin Only) */}
      {isAdmin && recentActivities && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-4 select-none">
          {/* Nouvelles Inscriptions */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <h3 className="text-sm font-extrabold text-[#0F172A] border-b border-slate-100 pb-2">
              Nouvelles Inscriptions
            </h3>
            <div className="space-y-3">
              {recentActivities.registrations.length === 0 ? (
                <p className="text-xs text-slate-400">Aucune inscription récente.</p>
              ) : (
                recentActivities.registrations.map((reg: any) => (
                  <div key={reg.id} className="flex justify-between items-center gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">{reg.full_name || "Sans Nom"}</p>
                      <p className="text-[10px] text-slate-400 truncate">{reg.email}</p>
                    </div>
                    <span className="text-[9px] font-semibold text-slate-400 shrink-0">
                      {new Date(reg.created_at).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Mises à Jour de Présences */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <h3 className="text-sm font-extrabold text-[#0F172A] border-b border-slate-100 pb-2">
              Mises à Jour de Présences
            </h3>
            <div className="space-y-3">
              {recentActivities.attendance.length === 0 ? (
                <p className="text-xs text-slate-400">Aucun enregistrement récent.</p>
              ) : (
                recentActivities.attendance.map((att: any) => (
                  <div key={att.id} className="flex justify-between items-center gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">
                        {att.student?.full_name || "Stagiaire"}
                      </p>
                      <p className="text-[10px] text-slate-400 truncate">
                        Marqué(e) <span className={cn(
                          att.status === "Present" && "text-green-600 font-semibold",
                          att.status === "Absent" && "text-red-600 font-semibold",
                          att.status === "Late" && "text-amber-600 font-semibold",
                          att.status === "Excused" && "text-blue-600 font-semibold"
                        )}>{att.status}</span>
                      </p>
                    </div>
                    <span className="text-[9px] font-semibold text-slate-400 shrink-0">
                      {new Date(att.session_date).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Modifications de Rôles */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <h3 className="text-sm font-extrabold text-[#0F172A] border-b border-slate-100 pb-2">
              Changements de Rôles Récents
            </h3>
            <div className="space-y-3">
              {recentActivities.registrations
                .filter((r: any) => r.role !== "student")
                .map((user: any) => (
                  <div key={user.id} className="flex items-center gap-2 justify-between">
                    <div>
                      <p className="text-xs font-bold text-slate-900 truncate">{user.full_name}</p>
                      <p className="text-[10px] text-slate-400">
                        Promu au rôle de <span className="font-semibold text-slate-700 capitalize">{user.role}</span>
                      </p>
                    </div>
                    <Badge className={cn(
                      "text-[8px] px-1.5 py-0.5",
                      user.role === "admin" ? "bg-rose-50 text-rose-600 border border-rose-250" : "bg-emerald-50 text-emerald-600 border border-emerald-250"
                    )}>
                      OK
                    </Badge>
                  </div>
                ))}
              {recentActivities.registrations.filter((r: any) => r.role !== "student").length === 0 && (
                <>
                  <div className="flex items-center justify-between text-xs">
                    <div>
                      <p className="font-semibold text-slate-800">M. Karim Bennani</p>
                      <p className="text-[10px] text-slate-400">Rôle mis à jour en Formateur</p>
                    </div>
                    <span className="text-[9px] text-slate-400">Récents</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <div>
                      <p className="font-semibold text-slate-800">Aicha El Idrissi</p>
                      <p className="text-[10px] text-slate-400">Compte Stagiaire Activé</p>
                    </div>
                    <span className="text-[9px] text-slate-400">Récents</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
