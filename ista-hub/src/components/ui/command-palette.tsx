"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Search, Users, Compass, Calendar, BookOpen, Briefcase, GraduationCap, Loader2, Command } from "lucide-react";

import { cn } from "@/lib/utils";

interface SearchResult {
  id: string | number;
  label: string;
  description?: string;
  href: string;
  category: "student" | "module" | "club" | "event" | "resource" | "opportunity";
}

const CATEGORY_ICONS: Record<string, typeof Users> = {
  student: Users,
  module: GraduationCap,
  club: Compass,
  event: Calendar,
  resource: BookOpen,
  opportunity: Briefcase,
};

const CATEGORY_LABELS: Record<string, string> = {
  student: "Stagiaires",
  module: "Modules",
  club: "Clubs",
  event: "Événements",
  resource: "Ressources",
  opportunity: "Opportunités",
};

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setOpen(false);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery("");
      setResults([]);
    }
  }, [open]);

  const doSearch = useCallback(async (q: string) => {
    if (!q.trim()) {
      setResults([]);
      return;
    }
    setLoading(true);
    const term = `%${q.trim()}%`;
    const allResults: SearchResult[] = [];

    try {
      const { data: profiles } = await (supabase
        .from("profiles") as any)
        .select("id, full_name, role")
        .or(`full_name.ilike.${term},email.ilike.${term}`)
        .limit(5);

      if (profiles) {
        for (const p of profiles) {
          allResults.push({
            id: p.id,
            label: p.full_name || "Inconnu",
            description: p.role === "student" ? "Stagiaire" : p.role === "trainer" ? "Formateur" : "Admin",
            href: "/profiles",
            category: "student",
          });
        }
      }
    } catch { /* ignore */ }

    try {
      const { data: modules } = await (supabase
        .from("schedules") as any)
        .select("module")
        .ilike("module", term)
        .limit(5);

      if (modules) {
        const seen = new Set<string>();
        for (const m of modules) {
          if (!seen.has(m.module)) {
            seen.add(m.module);
            allResults.push({
              id: m.module,
              label: m.module,
              href: "/schedules",
              category: "module",
            });
          }
        }
      }
    } catch { /* ignore */ }

    try {
      const { data: clubs } = await (supabase
        .from("clubs") as any)
        .select("id, name")
        .ilike("name", term)
        .limit(5);

      if (clubs) {
        for (const c of clubs) {
          allResults.push({
            id: c.id,
            label: c.name,
            href: "/clubs",
            category: "club",
          });
        }
      }
    } catch { /* ignore */ }

    try {
      const { data: events } = await (supabase
        .from("events") as any)
        .select("id, title")
        .or(`title.ilike.${term},description.ilike.${term}`)
        .limit(5);

      if (events) {
        for (const e of events) {
          allResults.push({
            id: e.id,
            label: e.title,
            href: "/events",
            category: "event",
          });
        }
      }
    } catch { /* ignore */ }

    try {
      const { data: resources } = await (supabase
        .from("resources") as any)
        .select("id, title")
        .or(`title.ilike.${term},description.ilike.${term}`)
        .limit(5);

      if (resources) {
        for (const r of resources) {
          allResults.push({
            id: r.id,
            label: r.title,
            href: "/resources",
            category: "resource",
          });
        }
      }
    } catch { /* ignore */ }

    try {
      const { data: opportunities } = await (supabase
        .from("opportunities") as any)
        .select("id, title")
        .or(`title.ilike.${term},description.ilike.${term}`)
        .limit(5);

      if (opportunities) {
        for (const o of opportunities) {
          allResults.push({
            id: o.id,
            label: o.title,
            href: "/opportunities",
            category: "opportunity",
          });
        }
      }
    } catch { /* ignore */ }

    setResults(allResults);
    setSelectedIndex(0);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    const timer = setTimeout(() => doSearch(query), 200);
    return () => clearTimeout(timer);
  }, [query, doSearch]);

  function handleSelect(result: SearchResult) {
    setOpen(false);
    router.push(result.href);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => Math.min(prev + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === "Enter" && results[selectedIndex]) {
      handleSelect(results[selectedIndex]);
    }
  }

  const grouped = results.reduce<Record<string, SearchResult[]>>((acc, r) => {
    if (!acc[r.category]) acc[r.category] = [];
    acc[r.category].push(r);
    return acc;
  }, {});

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="hidden md:flex items-center gap-2 px-3 py-1.5 border border-input rounded-[var(--radius-button)] text-sm bg-surface/50 backdrop-blur-sm text-text-muted hover:text-foreground hover:border-primary/50 transition-all cursor-pointer"
        aria-label="Rechercher (Ctrl+K)"
      >
        <Search size={14} />
        <span>Rechercher...</span>
        <kbd className="ml-4 px-1.5 py-0.5 rounded bg-surface-elevated border border-border text-[10px] font-mono text-text-muted">
          <Command size={10} className="inline" />K
        </kbd>
      </button>

      {open && (
        <>
          <div
            onClick={() => setOpen(false)}
            className="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm"
          />
          <div
            className="fixed top-[15%] left-1/2 -translate-x-1/2 w-full max-w-lg z-50"
          >
            <div className="bg-surface border border-border rounded-2xl shadow-2xl overflow-hidden">
              <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
                <Search size={16} className="text-text-muted shrink-0" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Rechercher des stagiaires, clubs, événements..."
                  className="flex-1 bg-transparent text-sm text-foreground placeholder:text-text-muted outline-none"
                />
                {loading && <Loader2 size={14} className="animate-spin text-text-muted" />}
                <kbd className="px-1.5 py-0.5 rounded bg-surface-elevated border border-border text-[10px] font-mono text-text-muted">ESC</kbd>
              </div>

              <div className="max-h-80 overflow-y-auto p-2">
                {Object.keys(grouped).length === 0 && query.trim() && !loading && (
                  <div className="text-center py-8 text-sm text-text-muted">
                    Aucun résultat pour &quot;{query}&quot;
                  </div>
                )}

                {Object.entries(grouped).map(([category, items]) => {
                  const Icon = CATEGORY_ICONS[category];
                  const categoryStartIdx = results.findIndex((r) => r.category === category);
                  return (
                    <div key={category}>
                      <div className="flex items-center gap-2 px-2 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                        {Icon && <Icon size={12} />}
                        {CATEGORY_LABELS[category] || category}
                      </div>
                      {items.map((item) => {
                        const idx = categoryStartIdx + items.indexOf(item);
                        return (
                          <button
                            key={`${category}-${item.id}`}
                            onClick={() => handleSelect(item)}
                            className={cn(
                              "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-left transition-colors",
                              idx === selectedIndex
                                ? "bg-primary/10 text-primary"
                                : "text-foreground hover:bg-surface-elevated"
                            )}
                          >
                            <div className={cn(
                              "w-7 h-7 rounded-lg flex items-center justify-center shrink-0",
                              idx === selectedIndex ? "bg-primary/15" : "bg-surface-elevated"
                            )}>
                              {Icon && <Icon size={14} className={idx === selectedIndex ? "text-primary" : "text-text-muted"} />}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium truncate">{item.label}</p>
                              {item.description && (
                                <p className="text-[11px] text-text-muted truncate">{item.description}</p>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  );
                })}

                {!query.trim() && (
                  <div className="text-center py-8 text-sm text-text-muted">
                    Tapez pour lancer une recherche
                  </div>
                )}
              </div>

              <div className="flex items-center gap-4 px-4 py-2 border-t border-border text-[10px] text-text-muted">
                <span><kbd className="px-1 py-0.5 rounded bg-surface-elevated border border-border font-mono">↑↓</kbd> Naviguer</span>
                <span><kbd className="px-1 py-0.5 rounded bg-surface-elevated border border-border font-mono">↵</kbd> Ouvrir</span>
                <span><kbd className="px-1 py-0.5 rounded bg-surface-elevated border border-border font-mono">ESC</kbd> Fermer</span>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
