"use client";

import { useState, useEffect } from "react";
import { Search, X, Users, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { messagingService } from "@/services/messagingService";
import type { Profile } from "@/services/messagingService";

interface NewConversationModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (memberIds: string[], title?: string) => Promise<void>;
  currentUserId: string;
}

export default function NewConversationModal({
  open,
  onClose,
  onCreate,
  currentUserId,
}: NewConversationModalProps) {
  const [search, setSearch] = useState("");
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [groupTitle, setGroupTitle] = useState("");

  useEffect(() => {
    if (!open) {
      setSearch("");
      setSelected([]);
      setGroupTitle("");
      return;
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(async () => {
      setLoading(true);
      const supabase = createClient();
      const results = await messagingService.getProfiles(supabase, search || undefined);
      setProfiles(results.filter((p) => p.id !== currentUserId));
      setLoading(false);
    }, 300);
    return () => clearTimeout(timer);
  }, [search, open, currentUserId]);

  const isGroup = selected.length > 1;

  const toggleProfile = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((pid) => pid !== id) : [...prev, id]
    );
  };

  const handleCreate = async () => {
    if (selected.length === 0) return;
    setSubmitting(true);
    try {
      await onCreate(selected, isGroup ? groupTitle || undefined : undefined);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-surface border border-border rounded-2xl shadow-2xl animate-scale-in overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h3 className="text-sm font-bold text-foreground">
            {isGroup ? "Nouveau groupe" : "Nouveau message"}
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-text-muted hover:text-foreground hover:bg-surface-elevated transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {isGroup && (
          <div className="px-4 pt-3">
            <input
              value={groupTitle}
              onChange={(e) => setGroupTitle(e.target.value)}
              placeholder="Nom du groupe (optionnel)"
              className="w-full h-9 px-3 text-sm rounded-lg bg-surface-elevated border border-input text-foreground placeholder:text-text-muted outline-none focus:ring-1 focus:ring-primary/30"
            />
          </div>
        )}

        <div className="px-4 py-3">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher des personnes..."
              className="w-full h-9 pl-9 pr-3 text-sm rounded-lg bg-surface-elevated border border-input text-foreground placeholder:text-text-muted outline-none focus:ring-1 focus:ring-primary/30"
            />
          </div>
        </div>

        {selected.length > 0 && (
          <div className="px-4 pb-2 flex flex-wrap gap-1.5">
            {selected.map((id) => {
              const p = profiles.find((pr) => pr.id === id);
              return (
                <span
                  key={id}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium"
                >
                  {p?.full_name ?? "..."}
                  <button
                    onClick={() => toggleProfile(id)}
                    className="text-primary/60 hover:text-primary cursor-pointer"
                  >
                    <X size={12} />
                  </button>
                </span>
              );
            })}
          </div>
        )}

        <div className="max-h-[300px] overflow-y-auto border-t border-border">
          {loading ? (
            <div className="flex justify-center py-6">
              <Loader2 size={20} className="animate-spin text-text-muted" />
            </div>
          ) : profiles.length === 0 ? (
            <div className="flex flex-col items-center py-6 text-center">
              <Users size={28} className="text-text-muted mb-2" />
              <p className="text-xs text-text-secondary">Aucune personne trouvée</p>
            </div>
          ) : (
            profiles.map((profile) => {
              const isSelected = selected.includes(profile.id);
              return (
                <button
                  key={profile.id}
                  onClick={() => toggleProfile(profile.id)}
                  className={cn(
                    "w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors cursor-pointer",
                    isSelected ? "bg-primary/5" : "hover:bg-surface-elevated"
                  )}
                >
                  <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center shrink-0 shadow-sm">
                    <span className="text-white font-bold text-sm select-none">
                      {(profile.full_name ?? "?").charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {profile.full_name ?? "Sans nom"}
                    </p>
                    <p className="text-xs text-text-muted truncate">
                      {profile.role === "admin"
                        ? "Administrateur"
                        : profile.role === "trainer"
                        ? "Formateur"
                        : profile.role === "club_leader"
                        ? "Responsable Club"
                        : `Étudiant${profile.department ? ` • ${profile.department}` : ""}`}
                    </p>
                  </div>
                  <div
                    className={cn(
                      "w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors",
                      isSelected
                        ? "border-primary bg-primary"
                        : "border-border"
                    )}
                  >
                    {isSelected && <span className="text-white text-[10px] font-bold">✓</span>}
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="p-4 border-t border-border">
          <button
            onClick={handleCreate}
            disabled={selected.length === 0 || submitting}
            className="w-full h-9 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary-hover disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            {submitting && <Loader2 size={14} className="animate-spin" />}
            {isGroup
              ? `Créer le groupe (${selected.length})`
              : `Démarrer la discussion`}
          </button>
        </div>
      </div>
    </div>
  );
}
