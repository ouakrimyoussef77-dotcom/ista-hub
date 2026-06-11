"use client";

import { useAuth } from "@/components/providers/AuthProvider";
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
  Bell,
  Clock,
  ArrowRight,
  Activity,
  TrendingUp,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/ui/stat-card";
import { PageHeader } from "@/components/ui/page-header";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { formatRelativeTime } from "@/lib/utils";

const attendanceData = [
  { month: "Sep", taux: 92 },
  { month: "Oct", taux: 88 },
  { month: "Nov", taux: 95 },
  { month: "Déc", taux: 85 },
  { month: "Jan", taux: 91 },
  { month: "Fév", taux: 94 },
  { month: "Mar", taux: 89 },
  { month: "Avr", taux: 96 },
];

const clubParticipation = [
  { name: "Club Dev", membres: 45 },
  { name: "Club Robotique", membres: 32 },
  { name: "Club Design", membres: 28 },
  { name: "Club Sport", membres: 50 },
  { name: "Club Music", membres: 22 },
];

const resourceUsage = [
  { name: "Cours", value: 45 },
  { name: "Examens", value: 25 },
  { name: "Outils", value: 18 },
  { name: "Autres", value: 12 },
];

const COLORS = ["#2563EB", "#06B6D4", "#10B981", "#F59E0B"];

const quickActions = [
  { label: "Ajouter un Stagiaire", href: "/profiles", icon: UserPlus, color: "primary" },
  { label: "Ajouter un Formateur", href: "/profiles", icon: GraduationCap, color: "info" },
  { label: "Créer un Cours", href: "/schedules", icon: PlusCircle, color: "success" },
  { label: "Planifier un Événement", href: "/events", icon: Calendar, color: "warning" },
  { label: "Ajouter une Ressource", href: "/resources", icon: FilePlus, color: "primary" },
  { label: "Nouvelle Opportunité", href: "/opportunities", icon: Briefcase, color: "info" },
];

const recentActivities = [
  { action: "Nouveau stagiaire inscrit", user: "Ahmed Benali", time: new Date(Date.now() - 1000 * 60 * 15) },
  { action: "Club Robotique mis à jour", user: "Sara El Amrani", time: new Date(Date.now() - 1000 * 60 * 45) },
  { action: "Événement Hackathon créé", user: "Admin", time: new Date(Date.now() - 1000 * 60 * 120) },
  { action: "Ressource ajoutée: Guide React", user: "Khalid Ouazzani", time: new Date(Date.now() - 1000 * 60 * 180) },
  { action: "Emploi du temps modifié", user: "Admin", time: new Date(Date.now() - 1000 * 60 * 300) },
];

const upcomingEvents = [
  { title: "Hackathon OFPPT 2026", date: "15 Juin 2026", time: "09:00", participants: 45 },
  { title: "Atelier React & TypeScript", date: "18 Juin 2026", time: "14:00", participants: 30 },
  { title: "Tournoi de Football", date: "22 Juin 2026", time: "10:00", participants: 60 },
  { title: "Conférence IA", date: "25 Juin 2026", time: "11:00", participants: 80 },
];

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
}

export default function DashboardClient({
  initialCounts,
  profile,
  adminStats,
}: DashboardClientProps) {
  const role = profile?.role || "student";

  return (
    <div className="space-y-8 pb-8">
      <PageHeader
        title={`Bon retour, ${profile?.full_name?.split(" ")[0] || "Utilisateur"} 👋`}
        description={`Tableau de bord ${
          role === "admin" ? "Administrateur" : role === "trainer" ? "Formateur" : "Stagiaire"
        } - Aperçu général de la plateforme`}
      />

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
          value={`${attendanceData[attendanceData.length - 1].taux}%`}
          icon={<ClipboardCheck size={18} />}
          color="success"
          trend={{ value: 3, positive: true }}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Attendance Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="surface-card p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                Taux de Présence
              </h3>
              <p className="text-xs text-text-muted mt-0.5">
                Évolution sur l&apos;année académique
              </p>
            </div>
            <TrendingUp size={20} className="text-primary" />
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={attendanceData}>
                <defs>
                  <linearGradient id="attendanceGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 11, fill: "var(--text-muted)" }}
                  axisLine={{ stroke: "var(--border)" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "var(--text-muted)" }}
                  axisLine={false}
                  tickLine={false}
                  domain={[75, 100]}
                />
                <Tooltip
                  contentStyle={{
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    borderRadius: "12px",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="taux"
                  stroke="#2563EB"
                  strokeWidth={2}
                  fill="url(#attendanceGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Club Participation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="surface-card p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                Participation aux Clubs
              </h3>
              <p className="text-xs text-text-muted mt-0.5">
                Membres par club
              </p>
            </div>
            <Compass size={20} className="text-primary" />
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={clubParticipation} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis
                  type="number"
                  tick={{ fontSize: 11, fill: "var(--text-muted)" }}
                  axisLine={{ stroke: "var(--border)" }}
                  tickLine={false}
                />
                <YAxis
                  dataKey="name"
                  type="category"
                  tick={{ fontSize: 11, fill: "var(--text-muted)" }}
                  axisLine={false}
                  tickLine={false}
                  width={100}
                />
                <Tooltip
                  contentStyle={{
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    borderRadius: "12px",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="membres" radius={[0, 6, 6, 0]}>
                  {clubParticipation.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                      fillOpacity={0.8}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Second Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="surface-card p-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <Sparkles size={18} className="text-primary" />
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
                    className="w-full h-auto flex-col gap-1.5 py-3 px-2 text-xs font-medium"
                  >
                    <Icon size={18} />
                    {action.label}
                  </Button>
                </Link>
              );
            })}
          </div>
        </motion.div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="surface-card p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Activity size={18} className="text-primary" />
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
            {recentActivities.map((activity, i) => (
              <div
                key={i}
                className="flex items-start gap-3 pb-3 border-b border-border last:border-0 last:pb-0"
              >
                <div className="w-2 h-2 mt-1.5 rounded-full bg-primary shrink-0" />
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
            ))}
          </div>
        </motion.div>

        {/* Upcoming Events */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="surface-card p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Calendar size={18} className="text-primary" />
              <h3 className="text-sm font-semibold text-foreground">
                Événements à Venir
              </h3>
            </div>
            <Link href="/events">
              <Button variant="ghost" size="sm" className="text-xs">
                Voir tout <ArrowRight size={12} className="ml-1" />
              </Button>
            </Link>
          </div>
          <div className="space-y-3">
            {upcomingEvents.map((event, i) => (
              <div
                key={i}
                className="flex items-start gap-3 pb-3 border-b border-border last:border-0 last:pb-0"
              >
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex flex-col items-center justify-center shrink-0">
                  <span className="text-[10px] font-bold leading-none">
                    {event.date.split(" ")[0]}
                  </span>
                  <span className="text-[8px] font-medium">
                    {event.date.split(" ")[1]}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">
                    {event.title}
                  </p>
                  <div className="flex items-center gap-3 mt-0.5 text-xs text-text-muted">
                    <span className="flex items-center gap-1">
                      <Clock size={11} />
                      {event.time}
                    </span>
                    <span>{event.participants} participants</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Resource Usage Pie */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="surface-card p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-sm font-semibold text-foreground">
              Répartition des Ressources
            </h3>
            <p className="text-xs text-text-muted mt-0.5">
              Par catégorie dans la médiathèque
            </p>
          </div>
          <BookOpen size={20} className="text-primary" />
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-8">
          <div className="h-56 w-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={resourceUsage}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {resourceUsage.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                      fillOpacity={0.85}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    borderRadius: "12px",
                    fontSize: "12px",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-3">
            {resourceUsage.map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: COLORS[i] }}
                />
                <span className="text-sm text-foreground">{item.name}</span>
                <span className="text-sm font-semibold text-foreground ml-auto">
                  {item.value}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
