"use client";

import { Users, Compass, Calendar, FileText, BookOpen, UserCheck, ClipboardCheck, TrendingUp, BarChart3, Activity } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import dynamic from "next/dynamic";

const InsightsCharts = dynamic(() => import("./InsightsCharts"), { ssr: false });

interface InsightsClientProps {
  insights: {
    totalProfiles: number;
    totalClubs: number;
    totalEvents: number;
    totalRegistrations: number;
    totalResources: number;
    totalClubMembers: number;
    totalAttendance: number;
  };
}

const COLORS = ["#2563EB", "#06B6D4", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#EC4899"];

export default function InsightsClient({ insights }: InsightsClientProps) {
  const overviewData = [
    { name: "Profils", value: insights.totalProfiles, color: "#2563EB" },
    { name: "Clubs", value: insights.totalClubs, color: "#06B6D4" },
    { name: "Événements", value: insights.totalEvents, color: "#10B981" },
    { name: "Inscriptions", value: insights.totalRegistrations, color: "#F59E0B" },
    { name: "Ressources", value: insights.totalResources, color: "#EF4444" },
    { name: "Membres Clubs", value: insights.totalClubMembers, color: "#8B5CF6" },
    { name: "Présences", value: insights.totalAttendance, color: "#EC4899" },
  ];

  return (
    <div className="space-y-8 pb-8">
      <PageHeader
        title="Insights Plateforme"
        description="Vue d&apos;ensemble des métriques et de l&apos;activité de la plateforme"
      />

      {/* Stats Grid */}
      <div
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4"
      >
        <StatCard label="Total Profils" value={insights.totalProfiles} icon={<Users size={18} />} color="primary" />
        <StatCard label="Clubs" value={insights.totalClubs} icon={<Compass size={18} />} color="info" />
        <StatCard label="Événements" value={insights.totalEvents} icon={<Calendar size={18} />} color="success" />
        <StatCard label="Inscriptions" value={insights.totalRegistrations} icon={<FileText size={18} />} color="warning" />
        <StatCard label="Ressources" value={insights.totalResources} icon={<BookOpen size={18} />} color="danger" />
        <StatCard label="Membres Clubs" value={insights.totalClubMembers} icon={<UserCheck size={18} />} color="primary" />
        <StatCard label="Total Présences" value={insights.totalAttendance} icon={<ClipboardCheck size={18} />} color="info" />
        <StatCard label="Activité Totale" value={insights.totalProfiles + insights.totalEvents + insights.totalRegistrations} icon={<Activity size={18} />} color="success" />
      </div>

      <InsightsCharts overviewData={overviewData} />
    </div>
  );
}
