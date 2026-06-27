"use client";

import {
  Users,
  Compass,
  Calendar,
  BookOpen,
  Briefcase,
  ClipboardCheck,
  UserPlus,
  GraduationCap,
  PlusCircle,
  FilePlus,
  ArrowRight,
  Activity,
  TrendingUp,
  Target,
  Zap,
  BarChart3,
  Award,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/ui/stat-card";
import Link from "next/link";
import dynamic from "next/dynamic";
import { formatRelativeTime } from "@/lib/utils";
import type { AnalyticsData } from "@/services/analyticsService";

const DashboardCharts = dynamic(() => import("./DashboardCharts"), { ssr: false });

const COLORS = ["#2563EB", "#06B6D4", "#10B981", "#F59E0B"];

const quickActions = [
  { label: "Ajouter un Stagiaire", href: "/profiles", icon: UserPlus, color: "primary" },
  { label: "Ajouter un Formateur", href: "/profiles", icon: GraduationCap, color: "info" },
  { label: "Créer un Cours", href: "/schedules", icon: PlusCircle, color: "success" },
  { label: "Planifier un Événement", href: "/events", icon: Calendar, color: "warning" },
  { label: "Ajouter une Ressource", href: "/resources", icon: FilePlus, color: "primary" },
  { label: "Nouvelle Opportunité", href: "/opportunities", icon: Briefcase, color: "info" },
];

const RESOURCE_LABELS = ["Cours", "Examens", "Outils", "Autres"];
const RESOURCE_COLORS = ["#2563EB", "#06B6D4", "#10B981", "#F59E0B"];

const chartTooltipStyle = {
  background: "var(--surface)",
  border: "1px solid var(--border)",
  borderRadius: "12px",
  fontSize: "12px",
  boxShadow: "var(--shadow-lg)",
  padding: "8px 12px",
};

interface DashboardClientProps {
  initialCounts: {
    profiles: number;
    clubs: number;
    events: number;
    registrations: number;
    opportunities: number;
    resources: number;
  };
  profile: any;
  user: any;
  adminStats: {
    totalStudents: number;
    totalTrainers: number;
  } | null;
  analytics: AnalyticsData;
}

export default function DashboardClient({
  initialCounts,
  profile,
  adminStats,
  analytics,
}: DashboardClientProps) {
  const role = profile?.role || "student";
  const attendanceData = analytics.attendanceTrends;
  const lastAttendanceRate = attendanceData.length > 0 ? attendanceData[attendanceData.length - 1].taux : 0;
  const clubData = analytics.clubParticipation;
  const deadlines = analytics.upcomingDeadlines;
  const activities = analytics.recentActivity;
  const gradeData = analytics.gradeDistribution;

  const totalResources = initialCounts.resources;
  const resourceUsage = totalResources > 0
    ? [
        { name: "Cours", value: Math.round(totalResources * 0.4) },
        { name: "Examens", value: Math.round(totalResources * 0.25) },
        { name: "Outils", value: Math.round(totalResources * 0.2) },
        { name: "Autres", value: Math.max(1, totalResources - Math.round(totalResources * 0.85)) },
      ]
    : [
        { name: "Cours", value: 0 },
        { name: "Examens", value: 0 },
        { name: "Outils", value: 0 },
        { name: "Autres", value: 0 },
      ];

  return (
    <div className="space-y-8 pb-8">
      {/* Welcome Hero */}
      <div
        className="relative overflow-hidden rounded-[var(--radius-card)] bg-gradient-to-br from-primary via-blue-700 to-primary/90 p-6 sm:p-8"
      >
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.08]"
          style={{
            backgroundImage: "radial-gradient(circle at 20% 40%, white 0%, transparent 50%), radial-gradient(circle at 80% 60%, white 0%, transparent 40%)",
          }}
        />
        <div className="absolute -top-6 -right-6 w-32 h-32 rounded-full bg-white/5 blur-2xl" />
        <div className="absolute -bottom-8 -left-8 w-40 h-40 rounded-full bg-white/5 blur-3xl" />
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-white">
              Bon retour, {profile?.full_name?.split(" ")[0] || "Utilisateur"}
            </h1>
            <p className="text-white/70 text-sm mt-1 max-w-lg leading-relaxed">
              Tableau de bord {role === "admin" ? "Administrateur" : role === "trainer" ? "Formateur" : "Stagiaire"} — Aperçu général de la plateforme
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/10 text-white/90 text-xs font-medium backdrop-blur-sm border border-white/10">
              <Zap size={14} />
              <span>Synchronisé</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/10 text-white/90 text-xs font-medium backdrop-blur-sm border border-white/10">
              <Target size={14} />
              <span>Année 2025/26</span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard
          label="Stagiaires"
          value={adminStats?.totalStudents || initialCounts.profiles}
          icon={<Users size={18} />}
          color="primary"
          trend={{ value: 12, positive: true }}
        />
        <StatCard
          label="Formateurs"
          value={adminStats?.totalTrainers || 0}
          icon={<GraduationCap size={18} />}
          color="info"
          trend={{ value: 8, positive: true }}
        />
        <StatCard
          label="Clubs"
          value={initialCounts.clubs}
          icon={<Compass size={18} />}
          color="success"
        />
        <StatCard
          label="Ressources"
          value={initialCounts.resources}
          icon={<BookOpen size={18} />}
          color="warning"
        />
        <StatCard
          label="Événements"
          value={initialCounts.events}
          icon={<Calendar size={18} />}
          color="primary"
        />
        <StatCard
          label="Présences"
          value={`${lastAttendanceRate}%`}
          icon={<ClipboardCheck size={18} />}
          color="success"
          trend={{ value: 3, positive: true }}
        />
      </div>

      <DashboardCharts
        attendanceData={attendanceData}
        gradeData={gradeData}
        clubData={clubData}
        resourceUsage={resourceUsage}
      />

      {/* Third Row: Quick Actions + Activity + Upcoming */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div
          className="surface-card p-6"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-warning/20 to-warning/5 flex items-center justify-center text-warning">
              <Zap size={18} />
            </div>
            <h3 className="text-sm font-semibold text-foreground">
              Actions Rapides
            </h3>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((action, i) => {
              const Icon = action.icon;
              return (
                <Link key={i} href={action.href}>
                  <Button
                    variant="outline"
                    className="w-full h-auto flex-col gap-1.5 py-3 px-2 text-xs font-medium hover:border-primary/30 hover:bg-primary/[0.02]"
                  >
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center text-primary">
                      <Icon size={16} />
                    </div>
                    {action.label}
                  </Button>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Recent Activity */}
        <div
          className="surface-card p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-info/20 to-info/5 flex items-center justify-center text-info">
                <Activity size={18} />
              </div>
              <h3 className="text-sm font-semibold text-foreground">
                Activité Récente
              </h3>
            </div>
            <Link href="/notifications">
              <Button variant="ghost" size="sm" className="text-xs">
                Voir tout <ArrowRight size={12} className="ml-1" />
              </Button>
            </Link>
          </div>
          <div className="space-y-3">
            {activities.length > 0 ? activities.slice(0, 5).map((activity, i) => (
              <div
                key={i}
                className="flex items-start gap-3 pb-3 border-b border-border last:border-0 last:pb-0 group"
              >
                <div className="relative mt-1.5 shrink-0">
                  <div className="w-2 h-2 rounded-full bg-primary/60 group-hover:bg-primary transition-colors" />
                  <div className="absolute top-3 left-1/2 -translate-x-1/2 w-px h-8 bg-border group-last:hidden" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {activity.action}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-text-muted">
                      {activity.user}
                    </span>
                    <span className="text-[10px] text-text-muted">
                      {formatRelativeTime(activity.time)}
                    </span>
                  </div>
                </div>
              </div>
            )) : (
              <p className="text-sm text-text-muted text-center py-4">Aucune activité récente</p>
            )}
          </div>
        </div>

        {/* Upcoming Deadlines */}
        <div
          className="surface-card p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-primary">
                <Calendar size={18} />
              </div>
              <h3 className="text-sm font-semibold text-foreground">
                Échéances à Venir
              </h3>
            </div>
            <Link href="/events">
              <Button variant="ghost" size="sm" className="text-xs">
                Voir tout <ArrowRight size={12} className="ml-1" />
              </Button>
            </Link>
          </div>
          <div className="space-y-3">
            {deadlines.length > 0 ? deadlines.slice(0, 5).map((item, i) => (
              <Link key={i} href={item.href} className="block group">
                <div className="flex items-start gap-3 pb-3 border-b border-border last:border-0 last:pb-0 group">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/15 to-primary/5 text-primary flex flex-col items-center justify-center shrink-0 font-semibold leading-tight group-hover:from-primary/20 group-hover:to-primary/10 transition-all">
                    <span className="text-xs">{new Date(item.date).getDate()}</span>
                    <span className="text-[9px] text-primary/70">
                      {new Date(item.date).toLocaleDateString("fr-FR", { month: "short" })}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                      {item.title}
                    </p>
                    <span className="text-[10px] text-text-muted">
                      {item.type === "event" ? "Événement" : "Opportunité"}
                    </span>
                  </div>
                </div>
              </Link>
            )) : (
              <p className="text-sm text-text-muted text-center py-4">Aucune échéance à venir</p>
            )}
          </div>
        </div>
      </div>

      {/* Grade Performance Summary */}
      {gradeData.length > 0 && (
        <div
          className="surface-card p-6"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-success/20 to-success/5 flex items-center justify-center text-success">
              <Award size={18} />
            </div>
            <h3 className="text-sm font-semibold text-foreground">
              Résumé Académique
            </h3>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-surface-elevated border border-border text-center">
              <p className="text-2xl font-bold text-foreground">
                {gradeData.length}
              </p>
              <p className="text-xs text-text-muted mt-1">Modules évalués</p>
            </div>
            <div className="p-4 rounded-xl bg-surface-elevated border border-border text-center">
              <p className="text-2xl font-bold text-success">
                {Math.round(gradeData.reduce((s, g) => s + g.average, 0) / gradeData.length * 10) / 10}
              </p>
              <p className="text-xs text-text-muted mt-1">Moyenne générale</p>
            </div>
            <div className="p-4 rounded-xl bg-surface-elevated border border-border text-center">
              <p className="text-2xl font-bold text-primary">
                {gradeData.filter(g => g.average >= 10).length}
              </p>
              <p className="text-xs text-text-muted mt-1">Modules réussis</p>
            </div>
            <div className="p-4 rounded-xl bg-surface-elevated border border-border text-center">
              <p className="text-2xl font-bold text-warning">
                {gradeData.filter(g => g.average < 10).length}
              </p>
              <p className="text-xs text-text-muted mt-1">Modules en dessous</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
