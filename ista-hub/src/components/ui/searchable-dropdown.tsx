"use client";

import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Search, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface SearchableDropdownProps {
  options: string[];
  value: string;
  onChange: (val: string) => void;
  placeholder: string;
  label: string;
  error?: string;
  disabled?: boolean;
  theme?: "light" | "dark";
}

export default function SearchableDropdown({
  options,
  value,
  onChange,
  placeholder,
  label,
  error,
  disabled,
  theme = "light"
}: SearchableDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  const isDark = theme === "dark";

  const filteredOptions = options.filter(option =>
    option.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="space-y-1.5 relative w-full text-left" ref={containerRef}>
      <label className={cn(
        "text-xs font-bold uppercase tracking-wider block select-none",
        isDark ? "text-slate-200" : "text-[#0F172A]"
      )}>
        {label}
      </label>
      
      <div
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={cn(
          "h-11 w-full flex items-center justify-between border rounded-xl px-3 text-sm cursor-pointer transition-all focus-visible:outline-none focus-visible:ring-2",
          isDark 
            ? "border-white/10 bg-white/[0.03] text-white focus-within:ring-blue-500/20 focus-within:border-blue-500 focus-visible:ring-blue-500/25" 
            : "border-slate-300 bg-white text-[#0F172A] focus-within:ring-[#2563EB]/20 focus-within:border-[#2563EB] focus-visible:ring-[#2563EB]/25",
          disabled && "opacity-50 cursor-not-allowed",
          isOpen && (isDark ? "border-blue-500 ring-2 ring-blue-500/20" : "border-[#2563EB] ring-2 ring-[#2563EB]/20")
        )}
        tabIndex={disabled ? -1 : 0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            if (!disabled) setIsOpen(!isOpen);
          }
        }}
      >
        <span className={cn("truncate", !value && (isDark ? "text-slate-500" : "text-slate-400"))}>
          {value || placeholder}
        </span>
        <ChevronDown className={cn("h-4 w-4 transition-transform duration-200 shrink-0", isDark ? "text-slate-400" : "text-slate-500", isOpen && "rotate-180")} />
      </div>

      {isOpen && (
        <div className={cn(
          "absolute z-50 left-0 right-0 mt-1 border shadow-2xl rounded-2xl p-2 max-h-60 overflow-y-auto space-y-1.5 animate-in fade-in slide-in-from-top-1 duration-155",
          isDark 
            ? "bg-[#0b1329] border-white/10 text-white" 
            : "bg-white border-slate-200 text-[#0F172A]"
        )}>
          <div className={cn(
            "relative flex items-center border-b pb-1.5 mb-1 px-1",
            isDark ? "border-white/5" : "border-slate-100"
          )}>
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5" />
            <input
              type="text"
              placeholder="Rechercher..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={cn(
                "w-full text-xs border-none rounded-lg py-1.5 px-2.5 pl-8 focus:outline-none focus:ring-1",
                isDark 
                  ? "bg-white/[0.04] text-white focus:ring-blue-500/50" 
                  : "bg-slate-50 text-slate-700 focus:ring-[#2563EB]/50"
              )}
              onClick={(e) => e.stopPropagation()}
              autoFocus
            />
          </div>
          
          <div className="space-y-0.5 max-h-[160px] overflow-y-auto">
            {filteredOptions.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-2 select-none">Aucune option trouvée</p>
            ) : (
              filteredOptions.map((option) => (
                <div
                  key={option}
                  onClick={(e) => {
                    e.stopPropagation();
                    onChange(option);
                    setIsOpen(false);
                    setSearch("");
                  }}
                  className={cn(
                    "flex items-center justify-between text-xs px-2.5 py-2 rounded-lg cursor-pointer transition-colors",
                    value === option 
                      ? (isDark ? "bg-blue-500/20 text-blue-400 font-bold" : "bg-[#2563EB]/10 text-[#2563EB] font-bold") 
                      : (isDark ? "text-slate-300 hover:bg-white/[0.05]" : "text-slate-700 hover:bg-slate-50")
                  )}
                >
                  <span className="truncate">{option}</span>
                  {value === option && <Check className={cn("h-3.5 w-3.5 shrink-0", isDark ? "text-blue-400" : "text-[#2563EB]")} />}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {error && (
        <p className="text-xs font-medium text-red-400 mt-1">{error}</p>
      )}
    </div>
  );
}

