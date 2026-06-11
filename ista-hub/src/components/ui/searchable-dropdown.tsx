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
}

export default function SearchableDropdown({
  options,
  value,
  onChange,
  placeholder,
  label,
  error,
  disabled
}: SearchableDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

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
    <div className="space-y-1.5 relative w-full" ref={containerRef}>
      <label className="text-xs font-bold uppercase tracking-wider text-[#0F172A] block select-none">
        {label}
      </label>
      
      <div
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={cn(
          "h-10 w-full flex items-center justify-between border border-slate-300 rounded-xl bg-white px-3 text-sm text-[#0F172A] cursor-pointer focus-within:ring-2 focus-within:ring-[#2563EB]/20 focus-within:border-[#2563EB] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/25",
          disabled && "opacity-50 cursor-not-allowed",
          isOpen && "border-[#2563EB] ring-2 ring-[#2563EB]/20"
        )}
        tabIndex={disabled ? -1 : 0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            if (!disabled) setIsOpen(!isOpen);
          }
        }}
      >
        <span className={cn("truncate", !value && "text-slate-400")}>
          {value || placeholder}
        </span>
        <ChevronDown className={cn("h-4 w-4 text-slate-500 transition-transform duration-200 shrink-0", isOpen && "rotate-180")} />
      </div>

      {isOpen && (
        <div className="absolute z-50 left-0 right-0 mt-1 bg-white border border-slate-200 shadow-2xl rounded-2xl p-2 max-h-60 overflow-y-auto space-y-1.5 animate-in fade-in slide-in-from-top-1 duration-155">
          <div className="relative flex items-center border-b border-slate-100 pb-1.5 mb-1 px-1">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5" />
            <input
              type="text"
              placeholder="Rechercher..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-xs bg-slate-50 border-none rounded-lg py-1.5 px-2.5 pl-8 focus:outline-none focus:ring-1 focus:ring-[#2563EB]/50"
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
                    value === option ? "bg-[#2563EB]/10 text-[#2563EB] font-bold" : "text-slate-700 hover:bg-slate-50"
                  )}
                >
                  <span className="truncate">{option}</span>
                  {value === option && <Check className="h-3.5 w-3.5 text-[#2563EB] shrink-0" />}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {error && (
        <p className="text-xs font-medium text-red-500 mt-1">{error}</p>
      )}
    </div>
  );
}
