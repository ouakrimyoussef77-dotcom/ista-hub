"use client";

import { Users, Compass, Calendar, BookOpen } from "lucide-react";
import { ImageFadeCarousel } from "@/components/ui/image-fade-carousel";
import { DASHBOARD_HERO_IMAGES } from "@/lib/campus-images";
import { cn } from "@/lib/utils";

interface DashboardHeroProps {
  counts: {
    profiles: number;
    clubs: number;
    events: number;
    resources: number;
  };
}

const HERO_STATS = [
  { key: "profiles" as const, label: "Students", icon: Users },
  { key: "clubs" as const, label: "Clubs", icon: Compass },
  { key: "events" as const, label: "Events", icon: Calendar },
  { key: "resources" as const, label: "Resources", icon: BookOpen },
];

export function DashboardHero({ counts }: DashboardHeroProps) {
  return (
    <section
      aria-label="ISTA Hub hero"
      className="relative -mx-6 -mt-6 w-[calc(100%+3rem)] overflow-hidden rounded-none md:rounded-2xl"
    >
      <ImageFadeCarousel
        images={DASHBOARD_HERO_IMAGES}
        intervalMs={5000}
        priority
        className="relative h-[260px] md:h-[320px] lg:h-[400px]"
        overlayClassName="bg-black/55 bg-gradient-to-b from-black/50 via-black/40 to-black/70"
      >
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-6 px-4 py-6 sm:px-8 md:gap-8">
          <div className="text-center">
            <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl">
              ISTA Hub
            </h1>
            <p className="mt-2 text-base font-semibold text-white/95 sm:text-lg lg:text-xl">
              Digital Academic Platform
            </p>
            <p className="mt-1.5 text-xs font-bold uppercase tracking-[0.28em] text-white/80 sm:text-sm">
              ISTA Kasba Tadla
            </p>
          </div>

          <div className="grid w-full max-w-3xl grid-cols-2 gap-2 sm:gap-3 lg:max-w-4xl lg:grid-cols-4">
            {HERO_STATS.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.key}
                  className={cn(
                    "flex items-center gap-2.5 rounded-xl border border-white/20 bg-black/35 px-3 py-2.5 backdrop-blur-xl sm:gap-3 sm:rounded-2xl sm:px-4 sm:py-3",
                    "shadow-[0_8px_32px_rgba(0,0,0,0.2)]"
                  )}
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/25 bg-white/10 sm:h-9 sm:w-9 sm:rounded-xl">
                    <Icon size={15} className="text-white" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-[9px] font-bold uppercase tracking-wider text-white/75 sm:text-[10px]">
                      {stat.label}
                    </p>
                    <p className="text-lg font-black leading-none text-white sm:text-xl">
                      {counts[stat.key]}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </ImageFadeCarousel>
    </section>
  );
}
