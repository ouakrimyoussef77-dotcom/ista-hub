"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { registrationsService, RegistrationWithDetails } from "@/services/registrationsService";
import { CheckCircle, XCircle, Clock, Loader2, Calendar, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface RegistrationsClientProps {
  initialRegistrations: RegistrationWithDetails[];
}

export default function RegistrationsClient({ initialRegistrations }: RegistrationsClientProps) {
  const { profile } = useAuth();
  const supabase = createClient();
  const [registrations, setRegistrations] = useState<RegistrationWithDetails[]>(initialRegistrations);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(false);

const loadRegistrations = useCallback(async () => {
    setLoading(true);
    try {
      const data = await registrationsService.list(supabase, {
        status: statusFilter || undefined,
      });
      setRegistrations(data);
    } catch (err: unknown) {
      toast.error("Erreur de chargement: " + (err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, supabase]);

   useEffect(() => {
    Promise.resolve().then(() => {
      loadRegistrations();
    });
  }, [loadRegistrations]);

const handleUpdateStatus = async (id: number, status: "approved" | "rejected") => {
    try {
      await registrationsService.updateStatus(supabase, id, status);
      toast.success(status === "approved" ? "Inscription approuvée !" : "Inscription refusée.");
      loadRegistrations();
    } catch (err: unknown) {
      toast.error("Erreur lors de la mise à jour: " + (err as Error).message);
    }
  };

  const isAdmin = profile?.role === "admin" || profile?.role === "trainer";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Inscriptions aux Événements
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 font-medium">
          Gérez et validez les demandes de participation des stagiaires aux événements du campus.
        </p>
      </div>

      {/* Filter status */}
      <div className="bg-white/85 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-850 p-4 rounded-2xl flex gap-3 items-center justify-between shadow-sm backdrop-blur-md">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <Clock className="text-sky-500 shrink-0" size={20} />
          <span className="text-xs font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Statut :</span>
          <select
            className="h-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-xs px-3 focus:outline-none focus:ring-2 focus:ring-sky-400 cursor-pointer w-full sm:w-48"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">Tous les statuts</option>
            <option value="pending">En attente</option>
            <option value="approved">Approuvées</option>
            <option value="rejected">Refusées</option>
          </select>
        </div>
      </div>

      {/* Grid List */}
      <div className="bg-white/90 dark:bg-slate-900/90 border border-slate-200/60 dark:border-slate-850 rounded-[24px] overflow-hidden shadow-sm backdrop-blur-md">
        <div className="overflow-x-auto w-full">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 text-slate-400">
              <Loader2 className="w-8 h-8 animate-spin text-sky-500 mb-2" />
              <p className="text-xs font-semibold select-none">Chargement...</p>
            </div>
          ) : registrations.length === 0 ? (
            <div className="text-center py-16 text-slate-500 text-sm font-semibold select-none">
              Aucune inscription trouvée.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-150 dark:border-slate-800 text-[10px] text-slate-400 uppercase tracking-widest font-extrabold bg-slate-50/50 dark:bg-slate-950/20 select-none">
                  <th className="py-4 px-6">Stagiaire</th>
                  <th className="py-4 px-6">Événement</th>
                  <th className="py-4 px-6">Date de demande</th>
                  <th className="py-4 px-6">Statut</th>
                  {isAdmin && <th className="py-4 px-6 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-850/60 text-xs">
                {registrations.map((r) => {
                  const ev = r.events;
                  const p = r.profiles;
                  if (!ev || !p) return null;

                  return (
                    <tr key={r.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/20 transition-colors">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-sky-500/10 text-sky-500 border border-sky-400/20 flex items-center justify-center font-extrabold select-none">
                            {p.full_name ? p.full_name.charAt(0).toUpperCase() : "U"}
                          </div>
                          <div>
                            <p className="font-extrabold text-slate-900 dark:text-white">{p.full_name || "Sans Nom"}</p>
                            <p className="text-[10px] text-slate-400 mt-0.5">{p.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="space-y-0.5 text-slate-650 dark:text-slate-350">
                          <p className="font-bold flex items-center gap-1.5">
                            <Tag size={13} className="text-slate-450 shrink-0" />
                            {ev.title}
                          </p>
                          <p className="text-[10px] text-slate-400 flex items-center gap-1">
                            <Calendar size={11} className="shrink-0" />
                            {new Date(ev.event_date).toLocaleDateString("fr-FR")}
                          </p>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-slate-450 font-semibold">
                        {new Date(r.created_at).toLocaleString("fr-FR")}
                      </td>
                      <td className="py-4 px-6">
                        <Badge
                          variant="secondary"
                          className={cn(
                            "text-[9px] font-bold px-2.5 py-0.5 rounded-lg border",
                            r.status === "approved" && "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
                            r.status === "rejected" && "bg-rose-500/10 text-rose-500 border-rose-500/20",
                            r.status === "pending" && "bg-amber-500/10 text-amber-500 border-amber-500/20"
                          )}
                        >
                          {r.status === "approved" ? "Approuvé" : r.status === "rejected" ? "Refusé" : "En attente"}
                        </Badge>
                      </td>
                      {isAdmin && (
                        <td className="py-4 px-6 text-right">
                          {r.status === "pending" && (
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-8 px-2.5 font-bold text-xs select-none border-slate-200 hover:border-emerald-250 cursor-pointer"
                                onClick={() => handleUpdateStatus(r.id, "approved")}
                              >
                                <CheckCircle className="w-3.5 h-3.5 text-emerald-500 mr-1" /> Accepter
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-8 px-2.5 font-bold text-xs select-none border-slate-200 hover:border-red-250 cursor-pointer"
                                onClick={() => handleUpdateStatus(r.id, "rejected")}
                              >
                                <XCircle className="w-3.5 h-3.5 text-red-500 mr-1" /> Refuser
                              </Button>
                            </div>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
