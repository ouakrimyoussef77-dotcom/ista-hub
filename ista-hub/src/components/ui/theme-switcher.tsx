"use client";

import { useTheme } from "@/components/providers/ThemeProvider";
import { Sun, Moon, Monitor } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useRef, useEffect } from "react";

export function ThemeSwitcher() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const options = [
    { value: "light" as const, icon: Sun, label: "Clair" },
    { value: "dark" as const, icon: Moon, label: "Sombre" },
    { value: "system" as const, icon: Monitor, label: "Système" },
  ];

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="p-2 text-text-secondary hover:text-foreground hover:bg-surface-elevated rounded-lg transition-colors cursor-pointer"
        aria-label="Changer le thème"
      >
        {mounted && resolvedTheme === "dark" ? (
          <Moon size={18} />
        ) : (
          <Sun size={18} />
        )}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-36 bg-surface border border-border rounded-xl shadow-lg py-1 animate-fade-in z-50">
          {options.map((opt) => {
            const Icon = opt.icon;
            return (
              <button
                key={opt.value}
                onClick={() => {
                  setTheme(opt.value);
                  setOpen(false);
                }}
                className={cn(
                  "flex items-center gap-2.5 w-full px-3 py-2 text-sm transition-colors cursor-pointer",
                  theme === opt.value
                    ? "text-primary bg-primary/10"
                    : "text-text-secondary hover:text-foreground hover:bg-surface-elevated"
                )}
              >
                <Icon size={15} />
                {opt.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
