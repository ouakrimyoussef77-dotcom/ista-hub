"use client";

import { useAuth } from "@/components/providers/AuthProvider";
import { Bell, LogOut, ChevronDown, Bot } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import { ThemeSwitcher } from "@/components/ui/theme-switcher";
import Link from "next/link";
import dynamic from "next/dynamic";

const CommandPalette = dynamic(() => import("@/components/ui/command-palette").then((m) => m.CommandPalette), { ssr: false });

export default function Navbar() {
  const { user, profile, signOut } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const roleLabel =
    profile?.role === "admin"
      ? "Administrateur"
      : profile?.role === "trainer"
        ? "Formateur"
        : "Stagiaire";

  return (
    <header className="glass sticky top-0 z-20 flex items-center justify-between h-14 px-4 sm:px-6 border-b border-border">
      <div className="flex items-center gap-3">
        <div className="hidden md:flex items-center gap-2 max-w-md w-full">
          <CommandPalette />
        </div>
      </div>

      <div className="flex md:hidden font-bold text-base text-foreground ml-12">
        ISTA Hub
      </div>

      <div className="flex items-center gap-1 ml-auto">
        <ThemeSwitcher />

        <Link
          href="/assistant"
          className="p-2 text-text-secondary hover:text-foreground hover:bg-surface-elevated rounded-lg transition-colors cursor-pointer"
          aria-label="Assistant IA"
        >
          <Bot size={18} />
        </Link>

        <Link
          href="/notifications"
          className="p-2 text-text-secondary hover:text-foreground hover:bg-surface-elevated rounded-lg relative transition-colors cursor-pointer"
          aria-label="Notifications"
        >
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full animate-pulse-glow" />
        </Link>

        <div className="w-px h-6 bg-border mx-1" />

        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2.5 p-1.5 rounded-lg hover:bg-surface-elevated cursor-pointer transition-colors"
          >
            <div className="flex items-center justify-center w-7 h-7 rounded-full bg-gradient-to-br from-primary to-primary/70 text-white font-bold text-xs shrink-0 select-none shadow-sm">
              {profile?.full_name ? profile.full_name.charAt(0).toUpperCase() : "U"}
            </div>
            <span className="hidden sm:inline text-sm font-medium text-foreground">
              {profile?.full_name || "Utilisateur"}
            </span>
            <ChevronDown
              size={14}
              className={cn(
                "text-text-muted hidden sm:block transition-transform duration-200",
                dropdownOpen && "rotate-180"
              )}
            />
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-56 glass-card py-1.5 animate-fade-in z-50 shadow-lg">
              <div className="px-4 py-2.5 border-b border-border">
                <p className="text-[10px] font-semibold text-text-muted uppercase tracking-wider">
                  Connecté en tant que
                </p>
                <p className="text-xs font-medium text-foreground truncate mt-0.5">
                  {user?.email}
                </p>
                <span className="text-[10px] font-medium text-text-muted capitalize block mt-1">
                  {roleLabel}
                </span>
              </div>
              <Link
                href="/profile"
                className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-foreground hover:bg-primary/5 w-full text-left transition-colors font-medium"
              >
                Mon Profil
              </Link>
              <button
                onClick={signOut}
                className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-danger hover:bg-danger/10 w-full text-left cursor-pointer transition-colors font-medium"
              >
                <LogOut size={16} />
                <span>Déconnexion</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
