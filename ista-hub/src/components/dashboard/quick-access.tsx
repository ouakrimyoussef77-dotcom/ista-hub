"use client";

import Link from "next/link";
import { Users, Compass, Calendar, BookOpen, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

const QUICK_LINKS = [
  {
    title: "Profiles",
    description: "Manage student & staff profiles",
    href: "/profiles",
    icon: Users,
    color: "text-[#2563EB] bg-[#2563EB]/10 border-[#2563EB]/20 group-hover:bg-[#2563EB]/15",
  },
  {
    title: "Clubs",
    description: "Explore student clubs",
    href: "/clubs",
    icon: Compass,
    color: "text-indigo-600 bg-indigo-500/10 border-indigo-500/20 group-hover:bg-indigo-500/15",
  },
  {
    title: "Events",
    description: "View academic calendar",
    href: "/events",
    icon: Calendar,
    color: "text-emerald-600 bg-emerald-500/10 border-emerald-500/20 group-hover:bg-emerald-500/15",
  },
  {
    title: "Resources",
    description: "Browse the médiathèque",
    href: "/resources",
    icon: BookOpen,
    color: "text-violet-600 bg-violet-500/10 border-violet-500/20 group-hover:bg-violet-500/15",
  },
] as const;

export function QuickAccess() {
  return (
    <section aria-label="Quick actions" className="space-y-4">
      <div>
        <span className="text-[10px] font-bold uppercase tracking-widest text-[#64748B]">
          Quick Actions
        </span>
        <h2 className="mt-1 text-xl font-extrabold text-[#0F172A]">
          Navigate the platform
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {QUICK_LINKS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group relative flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5",
                "shadow-[0_4px_24px_rgba(15,23,42,0.06)] transition-all duration-300 ease-out",
                "hover:-translate-y-1 hover:border-slate-300 hover:shadow-xl"
              )}
            >
              <div className="flex items-start justify-between">
                <div
                  className={cn(
                    "flex h-11 w-11 items-center justify-center rounded-xl border transition-colors duration-300",
                    item.color
                  )}
                >
                  <Icon size={20} />
                </div>
                <ArrowUpRight
                  size={16}
                  className="text-slate-400 transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-0.5 group-hover:text-[#2563EB]"
                />
              </div>
              <div>
                <span className="text-base font-bold text-[#0F172A]">{item.title}</span>
                <p className="mt-1 text-xs font-medium text-[#64748B]">{item.description}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
