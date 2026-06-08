"use client";

import { useAuth } from "@/components/providers/AuthProvider";
import { Bell, Search, LogOut, ChevronDown, Command } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";

export default function Navbar() {
  const { user, profile, signOut } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="flex items-center justify-between h-14 px-6 bg-[#0F172A] border-b border-white/[0.06] z-20 sticky top-0">
      {/* Search */}
      <div className="hidden md:flex items-center gap-2 max-w-md w-full relative">
        <Search className="absolute left-3 text-slate-500 w-4 h-4" />
        <input
          type="text"
          placeholder="Rechercher..."
          className="w-full pl-9 pr-20 py-1.5 border border-white/[0.08] rounded-lg text-sm bg-[#111827] focus:outline-none focus:ring-1 focus:ring-[#2563EB]/50 focus:border-[#2563EB]/50 transition-all text-slate-300 placeholder:text-slate-600"
        />
        <div className="absolute right-3 flex items-center gap-1 text-slate-600 select-none">
          <kbd className="text-[10px] font-medium bg-white/[0.06] border border-white/[0.08] rounded px-1.5 py-0.5 flex items-center gap-0.5">
            <Command size={10} /> K
          </kbd>
        </div>
      </div>

      {/* Mobile Logo */}
      <div className="flex md:hidden font-extrabold text-lg text-white">
        ISTA Hub
      </div>

      {/* Action Controls */}
      <div className="flex items-center gap-2 ml-auto">
        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setNotifOpen(!notifOpen)}
            className="p-2 text-slate-400 hover:text-slate-200 hover:bg-white/[0.04] rounded-lg relative cursor-pointer transition-colors duration-150"
            aria-label="Notifications"
          >
            <Bell size={18} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#2563EB] rounded-full" />
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-[#111827] border border-white/[0.08] rounded-xl shadow-2xl shadow-black/40 p-4 animate-fade-in z-50">
              <h4 className="font-semibold text-sm text-slate-200 border-b border-white/[0.06] pb-2 mb-3 select-none">
                Notifications
              </h4>
              <div className="space-y-3">
                <div className="text-xs">
                  <p className="font-semibold text-slate-200">Planning d&apos;examen publié</p>
                  <p className="text-slate-500 mt-0.5 line-clamp-2">L&apos;examen du module &quot;Développement Fullstack&quot; a été mis à jour.</p>
                  <span className="text-[10px] text-slate-600 mt-1 block">Il y a 2 heures</span>
                </div>
                <div className="text-xs border-t border-white/[0.06] pt-2">
                  <p className="font-semibold text-slate-200">Nouveau Secteur ajouté</p>
                  <p className="text-slate-500 mt-0.5 line-clamp-2">Le secteur &quot;Energies Renouvelables&quot; a été configuré.</p>
                  <span className="text-[10px] text-slate-600 mt-1 block">Hier</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Separator */}
        <div className="w-px h-6 bg-white/[0.06] mx-1" />

        {/* User Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2.5 p-1.5 rounded-lg hover:bg-white/[0.04] cursor-pointer transition-colors duration-150"
          >
            <div className="flex items-center justify-center w-7 h-7 rounded-full bg-[#2563EB]/20 text-[#60A5FA] font-bold text-xs shrink-0 select-none">
              {profile?.full_name ? profile.full_name.charAt(0).toUpperCase() : "U"}
            </div>
            <span className="hidden sm:inline text-sm font-medium text-slate-300">
              {profile?.full_name || "Utilisateur"}
            </span>
            <ChevronDown
              size={14}
              className={cn(
                "text-slate-500 hidden sm:block transition-transform duration-200",
                dropdownOpen && "rotate-180"
              )}
            />
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-[#111827] border border-white/[0.08] rounded-xl shadow-2xl shadow-black/40 py-1.5 animate-fade-in z-50">
              <div className="px-4 py-2.5 border-b border-white/[0.06]">
                <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Connecté en tant que</p>
                <p className="text-xs font-medium text-slate-300 truncate mt-0.5">
                  {user?.email}
                </p>
              </div>
              <button
                onClick={signOut}
                className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 w-full text-left cursor-pointer transition-colors duration-150 font-medium"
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
