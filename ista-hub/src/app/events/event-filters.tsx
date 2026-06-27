"use client";

import { Search, Grid, Calendar } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface EventFiltersProps {
  search: string;
  setSearch: (v: string) => void;
  categoryFilter: string;
  setCategoryFilter: (v: string) => void;
  viewMode: "grid" | "calendar";
  setViewMode: (v: "grid" | "calendar") => void;
  onSearch: (e: React.FormEvent) => void;
}

export function EventFilters({ search, setSearch, categoryFilter, setCategoryFilter, viewMode, setViewMode, onSearch }: EventFiltersProps) {
  return (
    <div className="bg-surface/85 border border-border p-4 rounded-2xl flex flex-col sm:flex-row gap-4 items-center justify-between shadow-sm backdrop-blur-md">
      <form onSubmit={onSearch} className="flex gap-2 max-w-sm w-full">
        <div className="relative w-full">
          <Search className="absolute left-3 top-2.5 text-text-muted w-4 h-4" />
          <Input placeholder="Rechercher un événement..." className="pl-9 h-9 text-xs" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Button type="submit" size="sm" className="h-9 font-bold text-xs">Rechercher</Button>
      </form>

      <div className="flex gap-3 items-center w-full sm:w-auto justify-end">
        <select
          className="h-9 rounded-lg border border-border bg-surface text-xs px-3 focus:outline-none focus:ring-2 focus:ring-sky-400 cursor-pointer w-full sm:w-40"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="">Toutes catégories</option>
          <option value="innovation">Innovation</option>
          <option value="tech">Technologie</option>
          <option value="staff">Réunion Staff</option>
          <option value="sports">Sports</option>
          <option value="cultural">Culturel</option>
        </select>

        <div className="flex border border-border rounded-lg p-0.5 shrink-0 bg-surface">
          <button onClick={() => setViewMode("grid")} className={cn("p-1.5 rounded-md cursor-pointer", viewMode === "grid" ? "bg-surface text-sky-500 shadow-sm" : "text-text-muted")}>
            <Grid size={16} />
          </button>
          <button onClick={() => setViewMode("calendar")} className={cn("p-1.5 rounded-md cursor-pointer", viewMode === "calendar" ? "bg-surface text-sky-500 shadow-sm" : "text-text-muted")}>
            <Calendar size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
