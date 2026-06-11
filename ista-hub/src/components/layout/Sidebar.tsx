"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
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
  ClipboardList,
  Menu,
  X,
  GraduationCap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

export default function Sidebar() {
  const pathname = usePathname();
  const { profile, signOut } = useAuth();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const role = profile?.role || "student";

  const menuGroups = [
    {
      title: "Principal",
      items: [
        { name: "Tableau de Bord", href: "/dashboard", icon: LayoutDashboard, roles: ["admin", "trainer", "student"] },
      ],
    },
    {
      title: "Gestion",
      items: [
        { name: "Profils", href: "/profiles", icon: Users, roles: ["admin", "trainer"] },
        { name: "Clubs", href: "/clubs", icon: Compass, roles: ["admin", "trainer", "student"] },
        { name: "Membres Clubs", href: "/club-members", icon: UserCheck, roles: ["admin", "trainer"] },
        { name: "Événements", href: "/events", icon: Calendar, roles: ["admin", "trainer", "student"] },
        { name: "Présences", href: "/attendance", icon: ClipboardList, roles: ["admin", "trainer", "student"] },
        { name: "Inscriptions", href: "/registrations", icon: FileText, roles: ["admin", "trainer"] },
        { name: "Emploi du Temps", href: "/schedules", icon: Calendar, roles: ["admin", "trainer", "student"] },
        { name: "Notes", href: "/grades", icon: GraduationCap, roles: ["admin", "trainer", "student"] },
      ],
    },
    {
      title: "Portail",
      items: [
        { name: "Opportunités", href: "/opportunities", icon: Briefcase, roles: ["admin", "trainer", "student"] },
        { name: "Médiathèque", href: "/resources", icon: BookOpen, roles: ["admin", "trainer", "student"] },
        { name: "Notifications", href: "/notifications", icon: Bell, roles: ["admin", "trainer", "student"] },
      ],
    },
    {
      title: "Administration",
      items: [
        { name: "Utilisateurs", href: "/users", icon: Users, roles: ["admin"] },
        { name: "Paramètres", href: "/settings", icon: Settings, roles: ["admin"] },
      ],
    },
  ];

  const sidebarContent = (
    <>
      <div className="flex items-center justify-between h-16 px-4 border-b border-sidebar-border shrink-0">
        <Link
          href="/dashboard"
          className="flex items-center gap-3 font-bold text-lg tracking-tight select-none"
        >
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-primary/70 shadow-lg shadow-primary/20">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          {!isCollapsed && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="font-extrabold text-white tracking-wide"
            >
              ISTA Hub
            </motion.span>
          )}
        </Link>
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-1.5 rounded-lg hover:bg-sidebar-hover text-sidebar-muted hover:text-sidebar-text hidden lg:flex items-center justify-center cursor-pointer transition-colors duration-200"
          aria-label={isCollapsed ? "Développer" : "Réduire"}
        >
          {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6 scrollbar-thin">
        {menuGroups.map((group, groupIdx) => {
          const filteredItems = group.items.filter((item) =>
            item.roles.includes(role)
          );
          if (filteredItems.length === 0) return null;

          return (
            <div key={groupIdx} className="space-y-1">
              {!isCollapsed && (
                <span className="text-[10px] font-semibold text-sidebar-muted uppercase tracking-widest px-3 select-none">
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
                    <motion.li
                      key={itemIdx}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: itemIdx * 0.03 }}
                    >
                      <Link
                        href={item.href}
                        className={cn(
                          "flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-all duration-150 group relative cursor-pointer overflow-hidden",
                          isActive
                            ? "bg-primary/10 text-primary font-semibold"
                            : "text-sidebar-text hover:bg-sidebar-hover hover:text-white"
                        )}
                      >
                        {isActive && (
                          <>
                            <motion.div
                              layoutId="sidebar-active"
                              className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-primary rounded-r-full"
                            />
                            <div className="absolute inset-0 bg-gradient-to-r from-primary/[0.03] to-transparent pointer-events-none" />
                          </>
                        )}
                        <div
                          className={cn(
                            "shrink-0 flex items-center justify-center w-8 h-8 rounded-lg transition-all duration-200",
                            isActive
                              ? "bg-primary/15 text-primary"
                              : "text-sidebar-muted group-hover:bg-sidebar-hover group-hover:text-sidebar-text"
                          )}
                        >
                          <Icon size={17} />
                        </div>
                        {!isCollapsed && (
                          <span className={cn(isActive && "tracking-wide")}>{item.name}</span>
                        )}

                        {isCollapsed && (
                          <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-sidebar-hover text-sidebar-text text-xs font-medium rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap shadow-xl border border-sidebar-border z-50">
                            {item.name}
                          </div>
                        )}
                      </Link>
                    </motion.li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      <div className="p-3 border-t border-sidebar-border shrink-0 space-y-1">
        <div
          className={cn(
            "flex items-center gap-3 px-3 py-2.5 rounded-lg",
            !isCollapsed && "bg-white/[0.03]"
          )}
        >
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-primary to-primary/70 text-white font-bold text-sm shrink-0 shadow-sm">
            {profile?.full_name ? profile.full_name.charAt(0).toUpperCase() : "U"}
          </div>
          {!isCollapsed && (
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-sidebar-text truncate leading-tight">
                {profile?.full_name || "Utilisateur"}
              </p>
              <span className="text-[10px] font-medium text-sidebar-muted capitalize block">
                {role === "admin" ? "Administrateur" : role === "trainer" ? "Formateur" : "Stagiaire"}
              </span>
            </div>
          )}
        </div>
        <button
          onClick={signOut}
          className={cn(
            "flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium text-sidebar-muted hover:bg-danger/10 hover:text-danger transition-colors w-full cursor-pointer",
            isCollapsed ? "justify-center" : "justify-start"
          )}
        >
          <LogOut size={16} />
          {!isCollapsed && <span>Déconnexion</span>}
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed top-3 left-3 z-50 p-2 rounded-lg bg-surface border border-border shadow-sm text-foreground"
        aria-label="Ouvrir le menu"
      >
        <Menu size={20} />
      </button>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            />
            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed left-0 top-0 bottom-0 w-[280px] bg-sidebar z-50 lg:hidden flex flex-col"
            >
              <div className="flex items-center justify-end p-3">
                <button
                  onClick={() => setMobileOpen(false)}
                  className="p-2 text-sidebar-muted hover:text-sidebar-text cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Desktop sidebar */}
      <aside
        className={cn(
          "hidden lg:flex flex-col h-screen bg-sidebar border-r border-sidebar-border transition-all duration-300 shrink-0 relative z-30",
          isCollapsed ? "w-[72px]" : "w-[280px]"
        )}
      >
        {sidebarContent}
      </aside>
    </>
  );
}
