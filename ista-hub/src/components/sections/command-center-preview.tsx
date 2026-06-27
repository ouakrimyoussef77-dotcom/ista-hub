"use client";

import React, { useRef, useEffect } from "react";
import {
  GraduationCap,
  Users,
  Calendar,
  Clock,
  TrendingUp,
  MapPin,
  MessageSquare,
  Zap,
  Briefcase
} from "lucide-react";

interface CommandCenterPreviewProps {
  stats: {
    students: number;
    instructors: number;
    clubs: number;
    opportunities: number;
    events: number;
  };
  attendanceRate: number;
  latestSchedule: {
    module: string;
    room: string;
    day: string;
    start_time: string;
    end_time: string;
    profiles?: {
      full_name: string | null;
    } | null;
  };
  latestEvent: {
    title: string;
    event_date: string;
    time: string;
  };
  latestNotification: {
    title: string;
    message: string;
    created_at: string;
  };
}

export function CommandCenterPreview({
  stats,
  attendanceRate,
  latestSchedule,
  latestEvent,
  latestNotification,
}: CommandCenterPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cardTopRef = useRef<HTMLDivElement>(null);
  const cardAttendanceRef = useRef<HTMLDivElement>(null);
  const cardCourseRef = useRef<HTMLDivElement>(null);
  const cardSessionRef = useRef<HTMLDivElement>(null);
  const cardEventRef = useRef<HTMLDivElement>(null);
  const cardNotifRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;

      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      
      rafRef.current = requestAnimationFrame(() => {
        // Subtle overall 3D rotation of the CommandCenter mockup
        container.style.transform = `rotateY(${x * 10}deg) rotateX(${y * -10}deg)`;

        // Adjust layered translations (translateZ depth mapping) for premium depth
        if (cardTopRef.current) {
          cardTopRef.current.style.transform = `translate3d(${x * -6}px, ${y * -6}px, 20px)`;
        }
        if (cardAttendanceRef.current) {
          cardAttendanceRef.current.style.transform = `translate3d(${x * 12}px, ${y * 12}px, 40px)`;
        }
        if (cardCourseRef.current) {
          cardCourseRef.current.style.transform = `translate3d(${x * -10}px, ${y * -10}px, 25px)`;
        }
        if (cardSessionRef.current) {
          cardSessionRef.current.style.transform = `translate3d(${x * 6}px, ${y * 6}px, 30px)`;
        }
        if (cardEventRef.current) {
          cardEventRef.current.style.transform = `translate3d(${x * -14}px, ${y * -14}px, 45px)`;
        }
        if (cardNotifRef.current) {
          cardNotifRef.current.style.transform = `translate3d(${x * 16}px, ${y * 16}px, 50px)`;
        }
      });
    };

    const handleMouseLeave = () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        container.style.transform = "rotateY(0deg) rotateX(0deg)";
        
        // Reset card elements to default depths
        if (cardTopRef.current) cardTopRef.current.style.transform = "translate3d(0px, 0px, 20px)";
        if (cardAttendanceRef.current) cardAttendanceRef.current.style.transform = "translate3d(0px, 0px, 40px)";
        if (cardCourseRef.current) cardCourseRef.current.style.transform = "translate3d(0px, 0px, 25px)";
        if (cardSessionRef.current) cardSessionRef.current.style.transform = "translate3d(0px, 0px, 30px)";
        if (cardEventRef.current) cardEventRef.current.style.transform = "translate3d(0px, 0px, 45px)";
        if (cardNotifRef.current) cardNotifRef.current.style.transform = "translate3d(0px, 0px, 50px)";
      });
    };

    container.addEventListener("mousemove", handleMouseMove);
    container.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      container.removeEventListener("mousemove", handleMouseMove);
      container.removeEventListener("mouseleave", handleMouseLeave);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full aspect-[5/4.6] sm:aspect-[5/4.5] max-w-[620px] mx-auto rounded-[36px] transition-all duration-700 ease-out transform-gpu z-30"
      style={{
        perspective: "1400px",
        transformStyle: "preserve-3d",
      }}
    >
      <style>{`
        @keyframes sparklineDraw {
          0% { stroke-dashoffset: 100; }
          100% { stroke-dashoffset: 0; }
        }
        @keyframes dotPulse {
          0%, 100% { transform: scale(1); opacity: 0.3; }
          50% { transform: scale(1.6); opacity: 0.95; }
        }
        .sparkline-glow {
          stroke-dasharray: 100;
          animation: sparklineDraw 3s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
        .center-reflection::after {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, rgba(255,255,255,0.05) 0%, transparent 60%);
          pointer-events: none;
          border-radius: inherit;
        }
      `}</style>

      {/* Background radial glow integrated within CommandCenter */}
      <div className="absolute -inset-12 bg-gradient-to-tr from-blue-500/10 via-cyan-500/5 to-transparent blur-3xl pointer-events-none rounded-[40px] dark:opacity-80 opacity-40" />

      {/* TOP ROW: Dynamic metric cards with neon sparklines (Sleek horizontal panel at the top) */}
      <div
        ref={cardTopRef}
        className="absolute top-[3%] left-[3%] w-[94%] p-3.5 sm:p-4 rounded-2xl hero-glass-panel center-reflection transform-gpu z-20"
        style={{ transform: "translate3d(0, 0, 20px)" }}
      >
          <div className="grid grid-cols-4 gap-3 text-left">
            {/* Card 1: Students */}
            <div className="flex flex-col p-2 hero-card-glass relative overflow-hidden group transition-colors">
              <div className="flex items-center justify-between">
                <Users size={12} className="text-cyan-500 dark:text-cyan-400" />
                <span className="text-[9px] text-text-muted font-bold uppercase tracking-wider">Élèves</span>
              </div>
              <span className="text-base sm:text-lg font-black text-foreground dark:text-white mt-1 leading-none">{stats.students}</span>
            <div className="w-full h-5 mt-2.5 opacity-60 group-hover:opacity-100 transition-opacity">
              <svg className="w-full h-full" viewBox="0 0 100 30" preserveAspectRatio="none">
                <path
                  d="M0,25 Q15,5 30,22 T60,8 T80,18 T100,5"
                  fill="none"
                  stroke="#22d3ee"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  className="sparkline-glow drop-shadow-[0_0_4px_rgba(34,211,238,0.5)]"
                />
              </svg>
            </div>
          </div>

            {/* Card 2: Formateurs */}
            <div className="flex flex-col p-2 hero-card-glass relative overflow-hidden group transition-colors">
              <div className="flex items-center justify-between">
                <GraduationCap size={12} className="text-blue-500 dark:text-blue-400" />
                <span className="text-[9px] text-text-muted font-bold uppercase tracking-wider">Admins</span>
              </div>
              <span className="text-base sm:text-lg font-black text-foreground dark:text-white mt-1 leading-none">{stats.instructors}</span>
            <div className="w-full h-5 mt-2.5 opacity-60 group-hover:opacity-100 transition-opacity">
              <svg className="w-full h-full" viewBox="0 0 100 30" preserveAspectRatio="none">
                <path
                  d="M0,20 Q15,25 35,10 T65,22 T85,5 T100,15"
                  fill="none"
                  stroke="#3b82f6"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  className="sparkline-glow drop-shadow-[0_0_4px_rgba(59,130,246,0.5)]"
                />
              </svg>
            </div>
          </div>

            {/* Card 3: Clubs */}
            <div className="flex flex-col p-2 hero-card-glass relative overflow-hidden group transition-colors">
              <div className="flex items-center justify-between">
                <Zap size={12} className="text-purple-500 dark:text-purple-400" />
                <span className="text-[9px] text-text-muted font-bold uppercase tracking-wider">Clubs</span>
              </div>
              <span className="text-base sm:text-lg font-black text-foreground dark:text-white mt-1 leading-none">{stats.clubs}</span>
            <div className="w-full h-5 mt-2.5 opacity-60 group-hover:opacity-100 transition-opacity">
              <svg className="w-full h-full" viewBox="0 0 100 30" preserveAspectRatio="none">
                <path
                  d="M0,15 Q20,5 40,25 T70,10 T90,20 T100,8"
                  fill="none"
                  stroke="#c084fc"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  className="sparkline-glow drop-shadow-[0_0_4px_rgba(192,132,252,0.5)]"
                />
              </svg>
            </div>
          </div>

            {/* Card 4: Opportunities */}
            <div className="flex flex-col p-2 hero-card-glass relative overflow-hidden group transition-colors">
              <div className="flex items-center justify-between">
                <Briefcase size={12} className="text-emerald-500 dark:text-emerald-400" />
                <span className="text-[9px] text-text-muted font-bold uppercase tracking-wider">Offres</span>
              </div>
              <span className="text-base sm:text-lg font-black text-foreground dark:text-white mt-1 leading-none">{stats.opportunities}</span>
            <div className="w-full h-5 mt-2.5 opacity-60 group-hover:opacity-100 transition-opacity">
              <svg className="w-full h-full" viewBox="0 0 100 30" preserveAspectRatio="none">
                <path
                  d="M0,25 Q20,28 40,15 T70,5 T90,12 T100,3"
                  fill="none"
                  stroke="#34d399"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  className="sparkline-glow drop-shadow-[0_0_4px_rgba(52,211,153,0.5)]"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* MIDDLE ROW — LEFT: Attendance Card (Circular progress bar) */}
      <div
        ref={cardAttendanceRef}
        className="absolute top-[28%] left-[3%] w-[42%] p-4 sm:p-5 rounded-2xl hero-glass-panel center-reflection transform-gpu z-30"
        style={{ transform: "translate3d(0, 0, 40px)" }}
      >
        <div className="flex items-center justify-between mb-4">
          <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">Assiduité</span>
          <TrendingUp size={12} className="text-emerald-400" />
        </div>
        <div className="flex items-center gap-3">
          <div className="relative w-14 h-14 shrink-0">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
              <defs>
                <linearGradient id="attendanceGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#34d399" />
                  <stop offset="100%" stopColor="#059669" />
                </linearGradient>
                <filter id="neonShadow">
                  <feGaussianBlur stdDeviation="1" result="coloredBlur"/>
                  <feMerge>
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/>
                  </feMerge>
                </filter>
              </defs>
              <path
                className="text-slate-200/60 dark:text-white/5"
                strokeWidth="3.5"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                strokeWidth="3.5"
                strokeDasharray={`${attendanceRate}, 100`}
                strokeLinecap="round"
                stroke="url(#attendanceGlow)"
                fill="none"
                filter="url(#neonShadow)"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-[10px] font-black text-foreground dark:text-white">{Math.round(attendanceRate)}%</span>
            </div>
          </div>
          <div>
            <h5 className="text-sm font-black text-foreground dark:text-white leading-none">{attendanceRate}%</h5>
            <span className="text-[8px] text-text-muted font-bold uppercase block mt-1">Moyenne Globale</span>
          </div>
        </div>
      </div>

      {/* MIDDLE ROW — RIGHT: Upcoming Course Card (Course Title) */}
      <div
        ref={cardCourseRef}
        className="absolute top-[28%] right-[3%] w-[50%] p-4 sm:p-5 rounded-2xl hero-glass-panel center-reflection transform-gpu z-15"
        style={{ transform: "translate3d(0, 0, 25px)" }}
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">Prochain Cours</span>
          <Clock size={12} className="text-text-muted" />
        </div>
        <h4 className="text-sm font-bold text-foreground dark:text-white truncate leading-tight">{latestSchedule.module}</h4>
        <p className="text-[11px] text-text-secondary mt-1 font-medium truncate">
          Formateur: {latestSchedule.profiles?.full_name || "M. Bouhlal"}
        </p>
      </div>

      {/* MIDDLE ROW — MIDDLE: Next Session Info Card (Overlay) */}
      <div
        ref={cardSessionRef}
        className="absolute top-[59%] right-[6%] w-[46%] p-3.5 rounded-xl hero-glass-panel center-reflection transform-gpu z-25"
        style={{ transform: "translate3d(0, 0, 30px)" }}
      >
        <div className="flex items-center justify-between text-[9px] text-text-muted font-bold uppercase tracking-wider mb-1.5">
          <span>Session Info</span>
          <MapPin size={10} className="text-cyan-500 dark:text-cyan-400" />
        </div>
        <div className="flex items-center justify-between text-[11px] font-semibold text-foreground dark:text-white">
          <span>{latestSchedule.day || "Lundi"}</span>
          <span className="bg-[var(--hero-glass-bg)] px-1.5 py-0.5 rounded text-cyan-500 dark:text-cyan-400 font-bold text-[10px]">
            {latestSchedule.start_time || "08:30"} - {latestSchedule.end_time || "10:30"}
          </span>
        </div>
        <div className="text-[9px] text-text-secondary mt-1.5">
          Salle: <span className="font-bold text-foreground dark:text-white">{latestSchedule.room || "Salle B1"}</span>
        </div>
      </div>

      {/* BOTTOM ROW — LEFT: Latest Event Card */}
      <div
        ref={cardEventRef}
        className="absolute bottom-[4%] left-[3%] w-[45%] p-4 sm:p-5 rounded-2xl hero-glass-panel center-reflection transform-gpu z-45"
        style={{ transform: "translate3d(0, 0, 45px)" }}
      >
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider">Événement</span>
          <div className="flex items-center gap-1">
            <span className="relative flex h-1.5 w-1.5 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-amber-500"></span>
            </span>
            <span className="text-[8px] text-amber-400 font-black uppercase tracking-wider">Live</span>
          </div>
        </div>
        <h4 className="text-xs font-bold text-foreground dark:text-white line-clamp-1 leading-normal">{latestEvent.title}</h4>
        <div className="flex items-center justify-between mt-3.5 pt-2 border-t border-[var(--hero-glass-border)] text-[10px] text-text-muted">
          <span>
            {latestEvent.event_date ? new Date(latestEvent.event_date).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }) : "Workshop"}
          </span>
          <span className="font-bold text-foreground/80 dark:text-white/80">{latestEvent.time}</span>
        </div>
      </div>

      {/* BOTTOM ROW — RIGHT: Latest Notification Card */}
      <div
        ref={cardNotifRef}
        className="absolute bottom-[4%] right-[3%] w-[48%] p-4 sm:p-5 rounded-2xl hero-glass-panel center-reflection transform-gpu z-50"
        style={{ transform: "translate3d(0, 0, 50px)" }}
      >
        <div className="flex items-center gap-2 mb-2.5">
          <span className="relative flex h-1.5 w-1.5 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-cyan-500"></span>
          </span>
          <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider">Notification</span>
        </div>
        <h4 className="text-xs font-bold text-foreground dark:text-white truncate leading-normal">{latestNotification.title}</h4>
        <p className="text-[11px] text-text-secondary leading-snug mt-1 font-medium line-clamp-2">
          {latestNotification.message}
        </p>
      </div>
    </div>
  );
}
