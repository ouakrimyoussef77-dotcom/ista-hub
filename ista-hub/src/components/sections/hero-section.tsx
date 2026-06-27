import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { OFPPTWatermark } from "@/components/ui/ofppt-watermark";
import { HeroBackground } from "@/components/ui/hero-background";
import { FloatingParticles } from "@/components/ui/floating-particles";
import { ArrowRight, Check } from "lucide-react";
import { CommandCenterPreview } from "@/components/sections/command-center-preview";
import { getHeroStats } from "@/lib/data-cache";

interface HeroSectionProps {
  isAuthenticated: boolean;
}

export async function HeroSection({ isAuthenticated }: HeroSectionProps) {
  const {
    studentsCount, instructorsCount, clubsCount, eventsCount, opportunitiesCount,
    attendanceRate, latestSchedule, latestEvent, latestNotification,
  } = await getHeroStats();

  return (
    <section className="relative isolate w-full min-h-[calc(100vh-6.5rem)] flex items-center justify-center pt-8 pb-16 overflow-hidden select-none" aria-label="Section héro">
      <HeroBackground />
      <OFPPTWatermark />
      <FloatingParticles />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center w-full max-w-7xl mx-auto px-4 sm:px-6 relative">

        <div className="lg:col-span-6 flex flex-col space-y-8 text-left relative z-20">
          <div className="animate-hero-fade-in">
            <Badge className="bg-primary/10 text-primary border-primary/25 px-4.5 py-1.5 font-bold uppercase tracking-wider text-[9px] rounded-full shadow-lg shadow-primary/5">
              Plateforme Officielle de l&apos;ISTA Kasba Tadla
            </Badge>
          </div>

          <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black text-slate-900 dark:text-white leading-[0.95] tracking-tight max-w-[700px] dark:drop-shadow-[0_8px_32px_rgba(0,0,0,0.7)] drop-shadow-[0_4px_16px_rgba(0,0,0,0.06)] animate-hero-fade-in-delay-1">
            ISTA HUB <br />
            <span className="bg-gradient-to-r from-slate-900 via-blue-700 to-blue-900 dark:from-white dark:via-blue-300 dark:to-blue-500 bg-clip-text text-transparent">
              Votre Écosystème
            </span> <br />
            <span className="bg-gradient-to-r from-blue-600 via-cyan-600 to-indigo-600 dark:from-blue-400 dark:via-cyan-400 dark:to-indigo-500 bg-clip-text text-transparent bg-[length:200%_auto] animate-[gradientShift_4s_ease_infinite] dark:drop-shadow-[0_2px_15px_rgba(59,130,246,0.3)] drop-shadow-none">
              Académique Intelligent
            </span>
          </h1>

          <p className="text-text-secondary dark:text-slate-300 text-lg sm:text-xl font-medium leading-relaxed max-w-[600px] animate-hero-fade-in-delay-2">
            L&apos;infrastructure académique connectée de l&apos;ISTA Kasba Tadla. Pilotez vos notes, votre assiduité et vos opportunités depuis une plateforme intelligente.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4 pt-2 animate-hero-fade-in-delay-3">
            <Link href={isAuthenticated ? "/dashboard" : "/login"} className="w-full sm:w-auto group">
              <Button size="lg" className="cta-shine w-full font-bold text-base px-10 py-7 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:from-blue-500 hover:via-indigo-500 hover:to-cyan-400 text-white shadow-[0_0_30px_rgba(37,99,235,0.25)] hover:shadow-[0_0_50px_rgba(37,99,235,0.45)] hover:-translate-y-1 hover:scale-[1.03] active:scale-[0.98] transition-all duration-300 border border-white/15 dark:border-white/15">
                <span className="flex items-center gap-2">
                  Démarrer
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </span>
              </Button>
            </Link>
            <a href="#filieres" className="w-full sm:w-auto group">
              <Button size="lg" variant="outline" className="w-full font-semibold text-base px-10 py-7 rounded-2xl border border-primary/20 dark:border-white/10 backdrop-blur-xl bg-primary/[0.03] dark:bg-white/[0.03] hover:bg-primary/[0.08] dark:hover:bg-white/[0.08] hover:border-cyan-500/50 dark:hover:border-cyan-400/50 hover:text-cyan-600 dark:hover:text-cyan-400 hover:shadow-[0_0_25px_rgba(6,182,212,0.15)] hover:-translate-y-1 hover:scale-[1.03] active:scale-[0.98] transition-all duration-300 text-text-primary dark:text-white">
                <span className="flex items-center gap-2">
                  Explorer les Filières
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </span>
              </Button>
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-6 border-t border-[var(--hero-glass-border)] dark:border-white/[0.06] text-sm font-medium text-text-secondary dark:text-text-secondary animate-hero-fade-in-delay-4">
            <div className="flex items-center gap-1.5 bg-[var(--hero-glass-bg)] dark:bg-white/[0.02] border border-[var(--hero-glass-border)] dark:border-white/[0.04] px-3.5 py-1.5 rounded-full">
              <Check className="w-4 h-4 text-cyan-500 dark:text-cyan-400" />
              <span>{studentsCount} Étudiants</span>
            </div>
            <div className="flex items-center gap-1.5 bg-[var(--hero-glass-bg)] dark:bg-white/[0.02] border border-[var(--hero-glass-border)] dark:border-white/[0.04] px-3.5 py-1.5 rounded-full">
              <Check className="w-4 h-4 text-cyan-500 dark:text-cyan-400" />
              <span>{clubsCount} Clubs</span>
            </div>
            <div className="flex items-center gap-1.5 bg-[var(--hero-glass-bg)] dark:bg-white/[0.02] border border-[var(--hero-glass-border)] dark:border-white/[0.04] px-3.5 py-1.5 rounded-full">
              <Check className="w-4 h-4 text-cyan-500 dark:text-cyan-400" />
              <span>{eventsCount} Événements</span>
            </div>
            <div className="flex items-center gap-1.5 bg-[var(--hero-glass-bg)] dark:bg-white/[0.02] border border-[var(--hero-glass-border)] dark:border-white/[0.04] px-3.5 py-1.5 rounded-full">
              <Check className="w-4 h-4 text-cyan-500 dark:text-cyan-400" />
              <span>{opportunitiesCount} Opportunités</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 w-full relative flex justify-center items-center z-30">
          <CommandCenterPreview
            stats={{
              students: studentsCount,
              instructors: instructorsCount,
              clubs: clubsCount,
              opportunities: opportunitiesCount,
              events: eventsCount
            }}
            attendanceRate={attendanceRate}
            latestSchedule={latestSchedule}
            latestEvent={latestEvent}
            latestNotification={latestNotification}
          />
        </div>
      </div>
    </section>
  );
}
