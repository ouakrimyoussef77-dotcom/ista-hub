"use client";

import { useState } from "react";
import {
  Activity,
  User,
  Mail,
  MapPin,
  Building,
  BookOpen,
  GraduationCap,
  Calendar,
  Compass,
  Clock,
  Award,
  TrendingUp,
  ClipboardCheck,
  ClipboardList,
  Users,
} from "lucide-react";

import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDate } from "@/lib/utils";
import dynamic from "next/dynamic";

const ProfileGradesChart = dynamic(() => import("./ProfileGradesChart"), { ssr: false });
const ProfileAttendanceChart = dynamic(() => import("./ProfileAttendanceChart"), { ssr: false });

type Tab = "overview" | "academic" | "attendance" | "clubs" | "activity";

const COLORS = ["#2563EB", "#06B6D4", "#10B981", "#F59E0B"];

interface ProfileDetailClientProps {
  profile: any;
  grades: any[];
  attendanceStats: { totalDays: number; presentDays: number; attendanceRate: number };
  gradeStats: { totalModules: number; avgGrade: number; passedModules: number };
  clubMemberships: any[];
  registrations: any[];
}

export default function ProfileDetailClient({
  profile,
  grades,
  attendanceStats,
  gradeStats,
  clubMemberships,
  registrations,
}: ProfileDetailClientProps) {
  const [activeTab, setActiveTab] = useState<Tab>("overview");

  const tabs: { key: Tab; label: string; icon: typeof User }[] = [
    { key: "overview", label: "Aperçu", icon: User },
    { key: "academic", label: "Académique", icon: GraduationCap },
    { key: "attendance", label: "Présences", icon: ClipboardCheck },
    { key: "clubs", label: "Clubs", icon: Compass },
    { key: "activity", label: "Activité", icon: Clock },
  ];

  const roleLabel = profile?.role === "admin" ? "Administrateur" : profile?.role === "trainer" ? "Formateur" : "Stagiaire";

  const attendancePie = [
    { name: "Présent", value: attendanceStats.presentDays },
    { name: "Absent", value: attendanceStats.totalDays - attendanceStats.presentDays },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mon Profil"
        description="Vue complète de votre profil académique"
      />

      {/* Profile Header */}
      <div
        className="surface-card p-6 flex flex-col sm:flex-row items-start sm:items-center gap-5"
      >
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-primary/70 text-white flex items-center justify-center text-xl font-bold shrink-0 shadow-lg">
          {profile?.full_name?.charAt(0).toUpperCase() || "?"}
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-lg font-bold text-foreground">{profile?.full_name || "Utilisateur"}</h2>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-xs text-text-muted">
            <span className="flex items-center gap-1"><Mail size={12} />{profile?.email}</span>
            {profile?.center && <span className="flex items-center gap-1"><Building size={12} />{profile.center}</span>}
            {profile?.specialization && <span className="flex items-center gap-1"><BookOpen size={12} />{profile.specialization}</span>}
            <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-semibold">{roleLabel}</span>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex items-center gap-1 bg-surface-elevated rounded-xl p-1 border border-border overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === tab.key
                  ? "bg-surface text-foreground shadow-sm"
                  : "text-text-muted hover:text-foreground"
              }`}
            >
              <Icon size={14} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div key={activeTab}>
        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* Bio */}
            {profile?.bio && (
              <div className="surface-card p-5">
                <h3 className="text-sm font-semibold text-foreground mb-2">À propos</h3>
                <p className="text-sm text-text-secondary">{profile.bio}</p>
              </div>
            )}

            {/* Quick Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-surface-elevated border border-border text-center">
                <GraduationCap size={20} className="mx-auto text-primary mb-2" />
                <p className="text-xl font-bold text-foreground">{gradeStats.totalModules}</p>
                <p className="text-xs text-text-muted mt-1">Modules</p>
              </div>
              <div className="p-4 rounded-xl bg-surface-elevated border border-border text-center">
                <Award size={20} className="mx-auto text-success mb-2" />
                <p className="text-xl font-bold text-success">{gradeStats.avgGrade}/20</p>
                <p className="text-xs text-text-muted mt-1">Moyenne</p>
              </div>
              <div className="p-4 rounded-xl bg-surface-elevated border border-border text-center">
                <TrendingUp size={20} className="mx-auto text-primary mb-2" />
                <p className="text-xl font-bold text-primary">{attendanceStats.attendanceRate}%</p>
                <p className="text-xs text-text-muted mt-1">Présence</p>
              </div>
              <div className="p-4 rounded-xl bg-surface-elevated border border-border text-center">
                <Compass size={20} className="mx-auto text-warning mb-2" />
                <p className="text-xl font-bold text-warning">{clubMemberships.length}</p>
                <p className="text-xs text-text-muted mt-1">Clubs</p>
              </div>
            </div>

            {/* Info */}
            <div className="surface-card p-5">
              <h3 className="text-sm font-semibold text-foreground mb-3">Informations</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { label: "Email", value: profile?.email, icon: Mail },
                  { label: "Centre", value: profile?.center, icon: Building },
                  { label: "Spécialisation", value: profile?.specialization, icon: BookOpen },
                  { label: "Ville", value: profile?.city, icon: MapPin },
                  { label: "Rôle", value: roleLabel, icon: User },
                  { label: "Membre depuis", value: profile?.created_at ? formatDate(profile.created_at) : "", icon: Calendar },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-surface-elevated">
                    <item.icon size={16} className="text-text-muted shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[10px] text-text-muted font-medium">{item.label}</p>
                      <p className="text-sm text-foreground font-medium truncate">{item.value || "—"}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "academic" && (
          <div className="surface-card p-5">
            <h3 className="text-sm font-semibold text-foreground mb-4">Relevé de Notes</h3>
            {grades.length > 0 ? (
              <>
                <ProfileGradesChart grades={grades} />
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left py-2 px-3 text-xs font-semibold text-text-muted">Module</th>
                        <th className="text-center py-2 px-3 text-xs font-semibold text-text-muted">CC1</th>
                        <th className="text-center py-2 px-3 text-xs font-semibold text-text-muted">CC2</th>
                        <th className="text-center py-2 px-3 text-xs font-semibold text-text-muted">Examen</th>
                        <th className="text-center py-2 px-3 text-xs font-semibold text-text-muted">Moyenne</th>
                      </tr>
                    </thead>
                    <tbody>
                      {grades.map((g, i) => (
                        <tr key={i} className="border-b border-border last:border-0 hover:bg-surface-elevated transition-colors">
                          <td className="py-2.5 px-3 text-foreground font-medium">{g.module}</td>
                          <td className="py-2.5 px-3 text-center text-foreground">{g.cc1}</td>
                          <td className="py-2.5 px-3 text-center text-foreground">{g.cc2}</td>
                          <td className="py-2.5 px-3 text-center text-foreground">{g.exam}</td>
                          <td className={`py-2.5 px-3 text-center font-bold ${g.average >= 10 ? "text-success" : "text-danger"}`}>
                            {g.average}/20
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <EmptyState icon={<ClipboardList />} title="Aucune note" description="Aucune note disponible pour le moment." compact />
            )}
          </div>
        )}

        {activeTab === "attendance" && (
          <div className="surface-card p-5">
            <h3 className="text-sm font-semibold text-foreground mb-4">Statistiques de Présence</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="p-4 rounded-xl bg-success/5 border border-success/10 text-center">
                <p className="text-2xl font-bold text-success">{attendanceStats.presentDays}</p>
                <p className="text-xs text-text-muted mt-1">Jours présents</p>
              </div>
              <div className="p-4 rounded-xl bg-danger/5 border border-danger/10 text-center">
                <p className="text-2xl font-bold text-danger">{attendanceStats.totalDays - attendanceStats.presentDays}</p>
                <p className="text-xs text-text-muted mt-1">Jours absents</p>
              </div>
              <div className="p-4 rounded-xl bg-primary/5 border border-primary/10 text-center">
                <p className="text-2xl font-bold text-primary">{attendanceStats.attendanceRate}%</p>
                <p className="text-xs text-text-muted mt-1">Taux de présence</p>
              </div>
            </div>
            <ProfileAttendanceChart attendancePie={attendancePie} />
          </div>
        )}

        {activeTab === "clubs" && (
          <div className="surface-card p-5">
            <h3 className="text-sm font-semibold text-foreground mb-4">Mes Clubs</h3>
            {clubMemberships.length > 0 ? (
              <div className="space-y-3">
                {clubMemberships.map((m, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-surface-elevated border border-border">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/15 to-primary/5 flex items-center justify-center text-primary shrink-0">
                      <Compass size={18} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground">{(m as any).clubs?.name || "Club"}</p>
                      <p className="text-xs text-text-muted">Membre depuis {formatDate(m.joined_at)}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState icon={<Users />} title="Aucun club" description="Vous n'êtes membre d'aucun club pour le moment." compact />
            )}
          </div>
        )}

        {activeTab === "activity" && (
          <div className="surface-card p-5">
            <h3 className="text-sm font-semibold text-foreground mb-4">Activité Récente</h3>
            {registrations.length > 0 ? (
              <div className="space-y-3">
                {registrations.map((r, i) => (
                  <div key={i} className="flex items-start gap-3 pb-3 border-b border-border last:border-0">
                    <div className="w-2 h-2 rounded-full bg-primary/60 mt-1.5 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground">
                        Inscription à {(r as any).events?.title || "un événement"}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5 text-xs text-text-muted">
                        <span>{formatDate(r.created_at)}</span>
                        <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-medium ${
                          r.status === "approved" ? "bg-success/10 text-success" :
                          r.status === "rejected" ? "bg-danger/10 text-danger" :
                          "bg-warning/10 text-warning"
                        }`}>
                          {r.status}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState icon={<Activity />} title="Aucune activité" description="Aucune activité récente à afficher." compact />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
