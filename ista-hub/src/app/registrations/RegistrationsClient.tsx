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
import { motion } from "framer-motion";
import { PageHeader } from "@/components/ui/page-header";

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
      <PageHeader
        title="Inscriptions aux Événements"
        description="Gérez et validez les demandes de participation des stagiaires aux événements du campus."
      />

      {/* Filter status */}
      <div className="bg-surface/85 border border-border p-4 rounded-2xl flex gap-3 items-center justify-between shadow-sm backdrop-blur-md">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <Clock className="text-sky-500 shrink-0" size={20} />
          <span className="text-xs font-extrabold text-foreground uppercase tracking-wider">Statut :</span>
          <select
            className="h-9 rounded-lg border border-border bg-surface text-xs px-3 focus:outline-none focus:ring-2 focus:ring-sky-400 cursor-pointer w-full sm:w-48"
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
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="bg-surface/90 border border-border rounded-[24px] overflow-hidden shadow-sm backdrop-blur-md"
      >
        <div className="overflow-x-auto w-full">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 text-text-muted">
              <Loader2 className="w-8 h-8 animate-spin text-sky-500 mb-2" />
              <p className="text-xs font-semibold select-none">Chargement...</p>
            </div>
          ) : registrations.length === 0 ? (
            <div className="text-center py-16 text-text-secondary text-sm font-semibold select-none">
              Aucune inscription trouvée.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border text-[10px] text-text-muted uppercase tracking-widest font-extrabold bg-surface select-none">
                  <th className="py-4 px-6">Stagiaire</th>
                  <th className="py-4 px-6">Événement</th>
                  <th className="py-4 px-6">Date de demande</th>
                  <th className="py-4 px-6">Statut</th>
                  {isAdmin && <th className="py-4 px-6 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-xs">
                {registrations.map((r) => {
                  const ev = r.events;
                  const p = r.profiles;
                  if (!ev || !p) return null;

                  return (
                    <tr key={r.id} className="hover:bg-surface/50 transition-colors">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-sky-500/10 text-sky-500 border border-sky-400/20 flex items-center justify-center font-extrabold select-none">
                            {p.full_name ? p.full_name.charAt(0).toUpperCase() : "U"}
                          </div>
                          <div>
                            <p className="font-extrabold text-foreground">{p.full_name || "Sans Nom"}</p>
                            <p className="text-[10px] text-text-muted mt-0.5">{p.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="space-y-0.5 text-text-secondary">
                          <p className="font-bold flex items-center gap-1.5">
                            <Tag size={13} className="text-text-muted shrink-0" />
                            {ev.title}
                          </p>
                          <p className="text-[10px] text-text-muted flex items-center gap-1">
                            <Calendar size={11} className="shrink-0" />
                            {new Date(ev.event_date).toLocaleDateString("fr-FR")}
                          </p>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-text-secondary font-semibold">
                        {new Date(r.created_at).toLocaleString("fr-FR")}
                      </td>
                      <td className="py-4 px-6">
                        <Badge
                          variant="secondary"
                          className={cn(
                            "text-[9px] font-bold px-2.5 py-0.5 rounded-lg border",
                            r.status === "approved" && "bg-success/10 text-success border-success/20",
                            r.status === "rejected" && "bg-danger/10 text-danger border-danger/20",
                            r.status === "pending" && "bg-warning/10 text-warning border-warning/20"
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
                                className="h-8 px-2.5 font-bold text-xs select-none border-border hover:border-emerald-250 cursor-pointer"
                                onClick={() => handleUpdateStatus(r.id, "approved")}
                              >
                                <CheckCircle className="w-3.5 h-3.5 text-emerald-500 mr-1" /> Accepter
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-8 px-2.5 font-bold text-xs select-none border-border hover:border-red-250 cursor-pointer"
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
      </motion.div>
    </div>
  );
}
