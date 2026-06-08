"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import {
  Users,
  Compass,
  Calendar as CalendarIcon,
  Sun,
  FileText,
  Briefcase,
  BookOpen,
} from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { User } from "@supabase/supabase-js";
import { Database } from "@/lib/supabase/types";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];

interface DashboardClientProps {
  initialCounts: {
    profiles: number;
    clubs: number;
    events: number;
    registrations: number;
    opportunities: number;
    resources: number;
  };
  profile: Profile | null;
  user: User | null;
}

export default function DashboardClient({ initialCounts, profile, user }: DashboardClientProps) {
  const [counts, setCounts] = useState(initialCounts);
  const supabase = createClient();

  const refreshCounts = async () => {
    try {
      const [
        { count: profiles },
        { count: clubs },
        { count: events },
        { count: registrations },
        { count: opportunities },
        { count: resources }
      ] = await Promise.all([
        supabase.from("profiles").select("*", { count: "exact", head: true }),
        supabase.from("clubs").select("*", { count: "exact", head: true }),
        supabase.from("events").select("*", { count: "exact", head: true }),
        supabase.from("registrations").select("*", { count: "exact", head: true }),
        supabase.from("opportunities").select("*", { count: "exact", head: true }),
        supabase.from("resources").select("*", { count: "exact", head: true }),
      ]);

      setCounts({
        profiles: profiles || 0,
        clubs: clubs || 0,
        events: events || 0,
        registrations: registrations || 0,
        opportunities: opportunities || 0,
        resources: resources || 0,
      });
    } catch (err) {
      console.error("Failed to refresh realtime counters:", err);
    }
  };

  // Realtime Supabase Subscription
  useEffect(() => {
    const channel = supabase
      .channel("dashboard-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public" },
        (payload) => {
          console.log("Realtime update received:", payload);
          toast.info(`Mise à jour en direct: modification de la table ${payload.table}`);
          
          // Dynamically refresh counts
          refreshCounts();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  const statCards = [
    {
      title: "Utilisateurs",
      value: counts.profiles,
      icon: Users,
      color: "text-sky-500 bg-sky-500/10 border-sky-400/30",
      borderGlow: "border-t-4 border-t-sky-400",
      shadowGlow: "shadow-sky-400/5",
    },
    {
      title: "Clubs Étudiants",
      value: counts.clubs,
      icon: Compass,
      color: "text-indigo-500 bg-indigo-500/10 border-indigo-400/30",
      borderGlow: "border-t-4 border-t-indigo-400",
      shadowGlow: "shadow-indigo-400/5",
    },
    {
      title: "Événements",
      value: counts.events,
      icon: CalendarIcon,
      color: "text-emerald-500 bg-emerald-500/10 border-emerald-400/30",
      borderGlow: "border-t-4 border-t-emerald-400",
      shadowGlow: "shadow-emerald-400/5",
    },
    {
      title: "Inscriptions",
      value: counts.registrations,
      icon: FileText,
      color: "text-amber-500 bg-amber-500/10 border-amber-400/30",
      borderGlow: "border-t-4 border-t-amber-400",
      shadowGlow: "shadow-amber-400/5",
    },
    {
      title: "Opportunités",
      value: counts.opportunities,
      icon: Briefcase,
      color: "text-rose-500 bg-rose-500/10 border-rose-400/30",
      borderGlow: "border-t-4 border-t-rose-450",
      shadowGlow: "shadow-rose-400/5",
    },
    {
      title: "Médiathèque",
      value: counts.resources,
      icon: BookOpen,
      color: "text-violet-500 bg-violet-500/10 border-violet-400/30",
      borderGlow: "border-t-4 border-t-violet-400",
      shadowGlow: "shadow-violet-400/5",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 select-none">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Tableau de Bord
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 font-medium">
            Ravi de vous revoir, <span className="font-bold text-slate-700 dark:text-slate-350">{profile?.full_name || user?.email}</span> <span className="text-slate-400 font-normal">({profile?.role || "student"})</span>.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-white/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center gap-2 shadow-sm border border-slate-200/50 dark:border-slate-700/50 backdrop-blur-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            Supabase Connecté
          </span>
        </div>
      </div>

      {/* Grid counters */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className={cn(
                "bg-white/80 dark:bg-slate-900/80 border border-slate-200/55 dark:border-slate-800 rounded-3xl p-5 flex flex-col justify-between shadow-[0_10px_30px_rgba(0,0,0,0.02)] hover:shadow-lg transition-all duration-300 hover:-translate-y-1 hover:border-slate-300 dark:hover:border-slate-750 group relative overflow-hidden",
                card.borderGlow,
                card.shadowGlow
              )}
            >
              <div className="flex justify-between items-start w-full">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                  {card.title}
                </p>
                <div className={cn("p-1.5 rounded-lg border shadow-sm z-10 shrink-0", card.color)}>
                  <Icon size={14} />
                </div>
              </div>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight mt-4">
                {card.value}
              </h3>
            </div>
          );
        })}
      </div>

      {/* Row 3 - Analytical Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Card 1: Registrations Progress (Area Chart SVG) */}
        <div className="bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-850 rounded-[28px] p-6 shadow-sm flex flex-col justify-between backdrop-blur-md">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Activité Hub</span>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white mt-1">Courbe d&apos;Inscriptions</h3>
            </div>
            <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 font-bold text-[9px] uppercase">En direct</Badge>
          </div>

          <div className="h-44 w-full relative flex items-end pt-4 select-none">
            <svg viewBox="0 0 300 120" className="w-full h-full">
              <defs>
                <linearGradient id="areaGradDashboard" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <line x1="0" y1="30" x2="300" y2="30" stroke="currentColor" className="text-slate-100 dark:text-slate-800" strokeDasharray="3,3" />
              <line x1="0" y1="60" x2="300" y2="60" stroke="currentColor" className="text-slate-100 dark:text-slate-800" strokeDasharray="3,3" />
              <line x1="0" y1="90" x2="300" y2="90" stroke="currentColor" className="text-slate-100 dark:text-slate-800" strokeDasharray="3,3" />
              
              <path d="M 0 110 Q 50 80, 100 90 T 200 50 T 300 35 L 300 120 L 0 120 Z" fill="url(#areaGradDashboard)" />
              <path d="M 0 110 Q 50 80, 100 90 T 200 50 T 300 35" fill="none" stroke="#0EA5E9" strokeWidth="2.5" />
              
              <circle cx="100" cy="90" r="4" fill="#0EA5E9" stroke="#FFFFFF" strokeWidth="1.5" />
              <circle cx="200" cy="50" r="4" fill="#6366F1" stroke="#FFFFFF" strokeWidth="1.5" />
              <circle cx="300" cy="35" r="4" fill="#0EA5E9" stroke="#FFFFFF" strokeWidth="1.5" />
            </svg>
          </div>

          <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold uppercase tracking-wider border-t border-slate-100 dark:border-slate-850 pt-3 mt-2">
            <span>Taux de conversion</span>
            <span className="text-emerald-500 font-extrabold">+18% ce mois</span>
          </div>
        </div>

        {/* Card 2: User Roles Distribution (Donut Chart SVG) */}
        <div className="bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-850 rounded-[28px] p-6 shadow-sm flex flex-col justify-between backdrop-blur-md">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Communauté</span>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white mt-1">Répartition des Profils</h3>
          </div>

          <div className="flex items-center gap-6 py-2 select-none">
            <div className="relative w-28 h-28 flex items-center justify-center shrink-0">
              <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#E2E8F0" strokeWidth="3" className="dark:stroke-slate-800" />
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#38BDF8" strokeWidth="3" strokeDasharray="65 35" strokeDashoffset="0" />
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#6366F1" strokeWidth="3" strokeDasharray="25 75" strokeDashoffset="-65" />
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#10B981" strokeWidth="3" strokeDasharray="10 90" strokeDashoffset="-90" />
              </svg>
              <div className="absolute text-center">
                <span className="text-xs font-black text-slate-900 dark:text-white block">{counts.profiles}</span>
                <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider block">Membres</span>
              </div>
            </div>

            <div className="space-y-1.5 text-[10px] font-bold text-slate-600 dark:text-slate-400 w-full">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-sky-400" />
                  Stagiaires
                </span>
                <span className="text-slate-800 dark:text-white">65%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-indigo-500" />
                  Formateurs
                </span>
                <span className="text-slate-800 dark:text-white">25%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  Admins
                </span>
                <span className="text-slate-800 dark:text-white">10%</span>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 dark:border-slate-850 pt-3 text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-2">
            <span>Majorité de Stagiaires actifs</span>
          </div>
        </div>

        {/* Card 3: Opportunities Tracking (Progress bar list) */}
        <div className="bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-850 rounded-[28px] p-6 shadow-sm flex flex-col justify-between backdrop-blur-md">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Portail</span>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white mt-1">Type d&apos;Opportunités</h3>
          </div>

          <div className="space-y-3.5 py-2">
            <div className="space-y-1">
              <div className="flex justify-between items-center text-xs font-bold">
                <span className="text-slate-700 dark:text-slate-300">Stages (PFE/Alternance)</span>
                <span className="text-sky-500">60%</span>
              </div>
              <div className="w-full bg-slate-150 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div className="bg-sky-400 h-full rounded-full w-[60%]" />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between items-center text-xs font-bold">
                <span className="text-slate-700 dark:text-slate-300">Offres d&apos;Emplois</span>
                <span className="text-indigo-500">30%</span>
              </div>
              <div className="w-full bg-slate-150 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div className="bg-indigo-500 h-full rounded-full w-[30%]" />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between items-center text-xs font-bold">
                <span className="text-slate-700 dark:text-slate-300">Bourses d&apos;Études</span>
                <span className="text-emerald-500">10%</span>
              </div>
              <div className="w-full bg-slate-150 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full rounded-full w-[10%]" />
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 dark:border-slate-850 pt-3 text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-2">
            <span>Partenariats entreprises actifs</span>
          </div>
        </div>
      </div>

      {/* Row 4 - Widgets Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Quick access buttons and weather */}
        <div className="space-y-6">
          {/* Weather Widget */}
          <div className="bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-850 rounded-3xl p-5 shadow-sm backdrop-blur-md select-none">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Météo Campus</span>
            <div className="flex items-center justify-between mt-3.5">
              <div>
                <h4 className="text-2xl font-black text-slate-900 dark:text-white">24°C</h4>
                <p className="text-xs font-bold text-slate-705 dark:text-slate-200 mt-0.5">Tanger, Maroc</p>
                <p className="text-[10px] text-slate-400 font-semibold mt-1">Ensoleillé • Vent 14km/h</p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-500 border border-amber-450/20 flex items-center justify-center shadow-sm">
                <Sun size={26} className="animate-pulse" />
              </div>
            </div>
          </div>

          {/* Quick Actions Panel */}
          <div className="bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-850 rounded-3xl p-6 shadow-sm backdrop-blur-md">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
              Actions Rapides
            </h3>
            <div className="grid grid-cols-1 gap-3">
              <Link href="/clubs">
                <Button variant="outline" className="w-full justify-start text-slate-700 dark:text-slate-250 cursor-pointer font-bold border-slate-200 hover:border-slate-350 dark:border-slate-800">
                  <Compass className="mr-2.5 h-4 w-4 text-sky-500" />
                  Découvrir les Clubs
                </Button>
              </Link>
              <Link href="/events">
                <Button variant="outline" className="w-full justify-start text-slate-700 dark:text-slate-250 cursor-pointer font-bold border-slate-200 hover:border-slate-350 dark:border-slate-800">
                  <CalendarIcon className="mr-2.5 h-4 w-4 text-emerald-500" />
                  Agenda Événements
                </Button>
              </Link>
              <Link href="/opportunities">
                <Button variant="outline" className="w-full justify-start text-slate-700 dark:text-slate-250 cursor-pointer font-bold border-slate-200 hover:border-slate-350 dark:border-slate-800">
                  <Briefcase className="mr-2.5 h-4 w-4 text-rose-500" />
                  Consulter les Offres
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Center: Calendar Widget */}
        <div className="bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-850 rounded-3xl p-5 shadow-sm backdrop-blur-md select-none lg:col-span-2">
          <div className="flex justify-between items-center mb-4">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Calendrier Académique</span>
            <span className="text-xs font-bold text-slate-800 dark:text-white">Juin 2026</span>
          </div>
          <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-bold text-slate-400">
            <span>L</span><span>M</span><span>M</span><span>J</span><span>V</span><span>S</span><span>D</span>
            {Array.from({ length: 30 }, (_, i) => {
              const dayNum = i + 1;
              const isToday = dayNum === 8;
              const hasEvent = dayNum === 12 || dayNum === 18 || dayNum === 25;
              return (
                <div
                  key={i}
                  className={cn(
                    "aspect-square rounded-lg flex flex-col justify-center items-center relative text-[10px] border border-transparent",
                    isToday && "bg-sky-500 text-white shadow-sm shadow-sky-400/20",
                    !isToday && "hover:bg-slate-50 dark:hover:bg-slate-850 border-slate-100 dark:border-slate-800/20"
                  )}
                >
                  <span>{dayNum}</span>
                  {hasEvent && (
                    <span className={cn("absolute bottom-1 w-1.5 h-1.5 rounded-full", isToday ? "bg-white" : "bg-indigo-500")} />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
