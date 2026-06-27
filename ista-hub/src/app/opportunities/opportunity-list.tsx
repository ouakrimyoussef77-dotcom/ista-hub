"use client";

import { Search, MapPin, Calendar, Trash2, Loader2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import type { Opportunity } from "@/services/opportunitiesService";

interface OpportunityListProps {
  loading: boolean;
  opportunities: Opportunity[];
  search: string;
  setSearch: (v: string) => void;
  typeFilter: string;
  setTypeFilter: (v: string) => void;
  isEditor: boolean;
  onSearch: (e: React.FormEvent) => void;
  onEdit: (opp: Opportunity) => void;
  onDelete: (id: number) => void;
}

export function OpportunityList({ loading, opportunities, search, setSearch, typeFilter, setTypeFilter, isEditor, onSearch, onEdit, onDelete }: OpportunityListProps) {
  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-surface/85 border border-border p-4 rounded-2xl flex flex-col sm:flex-row gap-4 items-center justify-between shadow-sm backdrop-blur-md">
        <form onSubmit={onSearch} className="flex gap-2 max-w-sm w-full">
          <div className="relative w-full">
            <Search className="absolute left-3 top-2.5 text-text-muted w-4 h-4" />
            <Input placeholder="Rechercher par titre, entreprise..." className="pl-9 h-9 text-xs" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Button type="submit" size="sm" className="h-9 font-bold text-xs">Rechercher</Button>
        </form>
        <div className="flex gap-3 items-center w-full sm:w-auto justify-end">
          <select className="h-9 rounded-lg border border-border bg-surface text-xs px-3 focus:outline-none focus:ring-2 focus:ring-sky-400 cursor-pointer w-full sm:w-48" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="">Tous les Types</option>
            <option value="internship">Stages</option>
            <option value="job">Offre d&apos;Emploi</option>
            <option value="scholarship">Bourse d&apos;Études</option>
          </select>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 text-text-muted">
          <Loader2 className="w-8 h-8 animate-spin text-sky-500 mb-2" />
          <p className="text-xs font-semibold">Chargement des offres...</p>
        </div>
      ) : opportunities.length === 0 ? (
        <EmptyState title="Aucune opportunité trouvée" description="Aucune offre ne correspond à vos critères." />
      ) : (
        <div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {opportunities.map((o) => (
            <div
              key={o.id}
              className="bg-surface/80 border border-border rounded-[28px] p-6 shadow-sm flex flex-col justify-between backdrop-blur-md group hover:-translate-y-1 hover:border-slate-350 transition-all duration-300 relative overflow-hidden"
            >
              <div>
                <div className="flex justify-between items-start gap-3">
                  <Badge variant="secondary" className="text-[9px] font-bold px-2 py-0.5 rounded-lg capitalize border border-sky-400/20 text-sky-600 bg-sky-500/10">
                    {o.type === "internship" ? "Stage" : o.type === "job" ? "Emploi" : "Bourse"}
                  </Badge>
                  {isEditor && (
                    <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="outline" size="sm" className="h-8 w-8 p-0 cursor-pointer border-border" onClick={() => onEdit(o)}>
                        <span className="text-sky-500 text-xs">✏️</span>
                      </Button>
                      <Button variant="outline" size="sm" className="h-8 w-8 p-0 cursor-pointer border-border hover:border-red-200" onClick={() => onDelete(o.id)}>
                        <Trash2 className="w-3.5 h-3.5 text-red-500" />
                      </Button>
                    </div>
                  )}
                </div>
                <h3 className="text-lg font-bold text-foreground mt-4">{o.title}</h3>
                <p className="text-xs text-indigo-500 font-extrabold mt-1">{o.company || "Entreprise Partenaire"}</p>
                <p className="text-xs text-text-secondary mt-2 font-medium leading-relaxed min-h-[40px] line-clamp-3">{o.description || "Aucune description de l'offre."}</p>
                <div className="mt-4 space-y-2 border-t border-border pt-3 text-xs font-semibold text-text-secondary">
                  <p className="flex items-center gap-2"><MapPin size={14} className="text-text-muted" />{o.location || "Distance / Tanger"}</p>
                  {o.deadline && <p className="flex items-center gap-2"><Calendar size={14} className="text-text-muted" />Limite: {new Date(o.deadline).toLocaleDateString("fr-FR")}</p>}
                </div>
              </div>
              {o.apply_url && (
                <div className="pt-4 mt-6 border-t border-border flex justify-end">
                  <a href={o.apply_url} target="_blank" rel="noopener noreferrer">
                    <Button size="sm" className="h-8 text-xs font-bold select-none cursor-pointer">Postuler <ExternalLink size={12} className="ml-1.5" /></Button>
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
