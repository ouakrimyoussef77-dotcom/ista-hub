"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import {
  LayoutDashboard,
  Users,
  Compass,
  UserCheck,
  Calendar,
  Bell,
  Briefcase,
  FileText,
  BookOpen,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function Sidebar() {
  const pathname = usePathname();
  const { profile, signOut } = useAuth();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const role = profile?.role || "student";

  const menuGroups = [
    {
      title: "Principal",
      items: [
        {
          name: "Tableau de Bord",
          href: "/dashboard",
          icon: LayoutDashboard,
          roles: ["admin", "trainer", "student"],
        },
      ],
    },
    {
      title: "Gestion",
      items: [
        {
          name: "Profils",
          href: "/profiles",
          icon: Users,
          roles: ["admin", "trainer"],
        },
        {
          name: "Clubs",
          href: "/clubs",
          icon: Compass,
          roles: ["admin", "trainer", "student"],
        },
        {
          name: "Membres Clubs",
          href: "/club-members",
          icon: UserCheck,
          roles: ["admin", "trainer"],
        },
        {
          name: "Événements",
          href: "/events",
          icon: Calendar,
          roles: ["admin", "trainer", "student"],
        },
        {
          name: "Inscriptions",
          href: "/registrations",
          icon: FileText,
          roles: ["admin", "trainer"],
        },
      ],
    },
    {
      title: "Portail",
      items: [
        {
          name: "Opportunités",
          href: "/opportunities",
          icon: Briefcase,
          roles: ["admin", "trainer", "student"],
        },
        {
          name: "Médiathèque",
          href: "/resources",
          icon: BookOpen,
          roles: ["admin", "trainer", "student"],
        },
        {
          name: "Notifications",
          href: "/notifications",
          icon: Bell,
          roles: ["admin", "trainer", "student"],
        },
      ],
    },
    {
      title: "Système",
      items: [
        {
          name: "Paramètres",
          href: "/settings",
          icon: Settings,
          roles: ["admin", "trainer", "student"],
        },
      ],
    },
  ];

  return (
    <aside
      className={cn(
        "flex flex-col h-screen bg-[#0F172A] border-r border-[#E2E8F0]/30 transition-all duration-300 shrink-0 relative z-30",
        isCollapsed ? "w-[72px]" : "w-[280px]"
      )}
    >
      {/* ─── Brand Header ─── */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-white/[0.06]">
        <Link
          href="/dashboard"
          className="flex items-center gap-3 font-bold text-lg tracking-tight text-[#CBD5E1] select-none"
        >
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-[#2563EB] shadow-lg shadow-blue-500/20">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          {!isCollapsed && (
            <span className="font-extrabold text-white tracking-wide">ISTA Hub</span>
          )}
        </Link>
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-1.5 rounded-lg hover:bg-white/[0.06] text-slate-500 hover:text-slate-300 hidden md:flex items-center justify-center cursor-pointer transition-colors duration-200"
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* ─── Navigation Menu ─── */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {menuGroups.map((group, groupIdx) => {
          const filteredItems = group.items.filter((item) =>
            item.roles.includes(role)
          );

          if (filteredItems.length === 0) return null;

          return (
            <div key={groupIdx} className="space-y-1">
              {!isCollapsed && (
                <span className="text-[10px] font-semibold text-[#CBD5E1]/80 uppercase tracking-widest px-3 select-none">
                  {group.title}
                </span>
              )}
              <ul className="space-y-0.5">
                {filteredItems.map((item, itemIdx) => {
                  const isActive =
                    pathname === item.href ||
                    pathname.startsWith(item.href + "/");
                  const Icon = item.icon;

                  return (
                    <li key={itemIdx}>
                      <Link
                        href={item.href}
                        className={cn(
                          "flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium transition-all duration-150 group relative cursor-pointer",
                          isActive
                            ? "bg-[#2563EB]/10 text-[#2563EB] font-semibold"
                            : "text-[#CBD5E1] hover:bg-[#1E293B] hover:text-[#CBD5E1]"
                        )}
                      >
                        {/* Active indicator bar */}
                        {isActive && (
                          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-[#2563EB] rounded-r-full" />
                        )}
                        <Icon
                          size={18}
                          className={cn(
                            "shrink-0 transition-colors",
                            isActive ? "text-[#2563EB]" : "text-[#CBD5E1]/80 group-hover:text-[#CBD5E1]"
                          )}
                        />
                        {!isCollapsed && <span>{item.name}</span>}

                        {/* Collapsed Tooltip */}
                        {isCollapsed && (
                          <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-[#1E293B] text-slate-200 text-xs font-medium rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap shadow-xl border border-white/[0.08] z-50">
                            {item.name}
                          </div>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>

      {/* ─── User Session ─── */}
      <div className="p-3 border-t border-white/[0.06]">
        <div
          className={cn(
            "flex items-center gap-3 px-3 py-2.5 rounded-lg",
            !isCollapsed && "bg-white/[0.03]"
          )}
        >
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-[#2563EB]/20 text-[#60A5FA] font-bold text-sm shrink-0">
            {profile?.full_name ? profile.full_name.charAt(0).toUpperCase() : "U"}
          </div>
          {!isCollapsed && (
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#CBD5E1] truncate leading-tight">
                {profile?.full_name || "Utilisateur"}
              </p>
              <span className="text-[10px] font-medium text-[#CBD5E1]/70 capitalize block">
                {role}
              </span>
            </div>
          )}
        </div>
        <button
          onClick={signOut}
          className={cn(
            "flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium text-[#CBD5E1]/70 hover:bg-red-500/10 hover:text-red-400 transition-colors w-full cursor-pointer mt-1",
            isCollapsed ? "justify-center" : "justify-start"
          )}
        >
          <LogOut size={16} />
          {!isCollapsed && <span>Déconnexion</span>}
        </button>
      </div>
    </aside>
  );
}
