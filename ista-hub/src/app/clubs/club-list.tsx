"use client";

import { useState } from "react";
import Image from "next/image";
import { Search, Trash2, Plus, Users, UserMinus, Loader2, Edit2, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import type { Club } from "@/services/clubsService";
import { isValidImageUrl } from "@/lib/utils";

function ClubAvatar({ logoUrl, name }: { logoUrl: string | null | undefined; name: string }) {
  const [hasError, setHasError] = useState(false);

  const showFallback = hasError || !isValidImageUrl(logoUrl);

  if (showFallback) {
    return (
      <div className="flex flex-col items-center justify-center text-center">
        <span className="text-[14px] font-black tracking-wider leading-none">
          {name.substring(0, 2).toUpperCase()}
        </span>
        <Building2 size={12} className="opacity-40 mt-1" />
      </div>
    );
  }

  return (
    <Image
      src={logoUrl!}
      alt={name}
      width={48}
      height={48}
      className="object-cover rounded-2xl animate-fade-in"
      onError={() => setHasError(true)}
    />
  );
}

interface ClubListProps {
  loading: boolean;
  clubs: Club[];
  search: string;
  setSearch: (v: string) => void;
  isAdmin: boolean;
  memberships: number[];
  onSearch: (e: React.FormEvent) => void;
  onEdit: (club: Club) => void;
  onDelete: (id: number) => void;
  onToggleJoin: (clubId: number) => void;
}

export function ClubList({ loading, clubs, search, setSearch, isAdmin, memberships, onSearch, onEdit, onDelete, onToggleJoin }: ClubListProps) {
  return (
    <>
      {/* Search Bar */}
      <div className="bg-surface/85 border border-border p-4 rounded-2xl flex gap-3 items-center justify-between shadow-sm backdrop-blur-md">
        <form onSubmit={onSearch} className="flex gap-2 max-w-sm w-full">
          <div className="relative w-full">
            <Search className="absolute left-3 top-2.5 text-text-muted w-4 h-4" />
            <Input placeholder="Rechercher un club..." className="pl-9 h-9 text-xs" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Button type="submit" size="sm" className="h-9 font-bold text-xs">Rechercher</Button>
        </form>
      </div>

      {/* Grid List */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 text-text-muted">
          <Loader2 className="w-8 h-8 animate-spin text-sky-500 mb-2" />
          <p className="text-xs font-semibold">Chargement des clubs...</p>
        </div>
      ) : clubs.length === 0 ? (
        <EmptyState icon={<Building2 size={20} />} title="Aucun club disponible" description="Il n'y a pas encore de clubs. Revenez plus tard ou créez-en un nouveau." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {clubs.map((c) => {
            const isMember = memberships.includes(c.id);
            return (
              <div key={c.id} className="bg-surface/80 border border-border rounded-[28px] p-6 shadow-sm flex flex-col justify-between backdrop-blur-md group hover:-translate-y-1 hover:border-slate-350 transition-all duration-300 relative overflow-hidden">
                <div>
                  <div className="flex justify-between items-start gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-sky-400 to-indigo-500 text-white flex items-center justify-center font-black shadow-md border border-white/20 select-none relative">
                      <ClubAvatar logoUrl={c.logo_url} name={c.name} />
                    </div>
                    {isAdmin && (
                      <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button variant="outline" size="sm" className="h-8 w-8 p-0 cursor-pointer border-border hover:border-primary/30" onClick={() => onEdit(c)}>
                          <Edit2 className="w-3.5 h-3.5 text-primary" />
                        </Button>
                        <Button variant="outline" size="sm" className="h-8 w-8 p-0 cursor-pointer border-border hover:border-red-200" onClick={() => onDelete(c.id)}>
                          <Trash2 className="w-3.5 h-3.5 text-red-500" />
                        </Button>
                      </div>
                    )}
                  </div>
                  <h3 className="text-lg font-bold text-foreground mt-4">{c.name}</h3>
                  <p className="text-xs text-text-secondary mt-2 font-medium leading-relaxed min-h-[40px] line-clamp-3">
                    {c.description || "Aucune description fournie pour ce club."}
                  </p>
                </div>
                <div className="pt-4 mt-6 border-t border-border flex items-center justify-between">
                  <div className="text-[10px] text-text-muted font-bold flex items-center gap-1.5">
                    <Users size={14} /> Membres actifs
                  </div>
                  <Button size="sm" variant={isMember ? "outline" : "default"} className="h-8 text-xs font-bold cursor-pointer" onClick={() => onToggleJoin(c.id)}>
                    {isMember ? <><UserMinus size={14} className="mr-1.5" /> Quitter</> : <><Plus size={14} className="mr-1.5" /> Rejoindre</>}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
