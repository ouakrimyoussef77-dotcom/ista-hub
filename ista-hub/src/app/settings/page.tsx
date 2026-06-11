"use client";

import { useState } from "react";
import DashboardShell from "@/components/layout/DashboardShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Save, Shield, Database, Layout, Loader2 } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { PageHeader } from "@/components/ui/page-header";

export default function SettingsPage() {
  const { profile } = useAuth();
  const isAdmin = profile?.role === "admin";

  const [loading, setLoading] = useState(false);
  const [platformName, setPlatformName] = useState("ISTA Hub");
  const [contactEmail, setContactEmail] = useState("support@istahub.ma");
  const [academicYear, setAcademicYear] = useState("2025/2026");
  const [maintenanceMode, setMaintenanceMode] = useState(false);

  const handleSaveGeneral = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast.success("Paramètres généraux sauvegardés avec succès !");
    }, 1000);
  };

  const handleBackup = () => {
    toast.promise(
      new Promise((resolve) => setTimeout(resolve, 2000)),
      {
        loading: "Création de la sauvegarde...",
        success: "Sauvegarde créée avec succès !",
        error: "Erreur lors de la sauvegarde.",
      }
    );
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <PageHeader
          title="Configuration & Paramètres"
          description="Gérez les paramètres de l'application, l'affichage et les sauvegardes du système."
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader className="flex flex-row items-center gap-3">
                <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
                  <Layout size={18} />
                </div>
                <div>
                  <CardTitle>Paramètres Généraux</CardTitle>
                  <CardDescription>Configurez l'apparence et les méta-données globales.</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSaveGeneral} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="platform-name" className="text-xs font-semibold uppercase tracking-wider text-text-muted">Nom de la Plateforme</Label>
                      <Input id="platform-name" value={platformName} onChange={(e) => setPlatformName(e.target.value)} disabled={!isAdmin} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="academic-year" className="text-xs font-semibold uppercase tracking-wider text-text-muted">Année Académique</Label>
                      <Input id="academic-year" value={academicYear} onChange={(e) => setAcademicYear(e.target.value)} disabled={!isAdmin} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contact-email" className="text-xs font-semibold uppercase tracking-wider text-text-muted">Email de Support</Label>
                    <Input id="contact-email" type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} disabled={!isAdmin} />
                  </div>
                  {isAdmin && (
                    <Button type="submit" disabled={loading}>
                      {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save size={16} className="mr-2" />}
                      Sauvegarder
                    </Button>
                  )}
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center gap-3">
                <div className="p-2.5 rounded-xl bg-danger/10 text-danger">
                  <Shield size={18} />
                </div>
                <div>
                  <CardTitle>Sécurité et Accès</CardTitle>
                  <CardDescription>Règles d'authentification et autorisations.</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3.5 bg-surface-elevated border border-border rounded-xl">
                  <div>
                    <p className="text-sm font-semibold text-foreground">Validation double facteur (2FA)</p>
                    <p className="text-xs text-text-muted mt-0.5">Exiger le code 2FA pour l'accès administrateur.</p>
                  </div>
                  <Badge variant="outline" className="text-[10px] font-bold uppercase rounded-md">Désactivé</Badge>
                </div>
                <div className="flex items-center justify-between p-3.5 bg-surface-elevated border border-border rounded-xl">
                  <div>
                    <p className="text-sm font-semibold text-foreground">Régulation des Sessions</p>
                    <p className="text-xs text-text-muted mt-0.5">Expiration automatique après 60 min.</p>
                  </div>
                  <Badge variant="success" className="text-[10px] font-bold uppercase rounded-md">Actif</Badge>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            {isAdmin && (
              <>
                <Card>
                  <CardHeader className="flex flex-row items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-success/10 text-success">
                      <Database size={18} />
                    </div>
                    <div>
                      <CardTitle>Sauvegarde</CardTitle>
                      <CardDescription>Exportez les données du système.</CardDescription>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-xs text-text-secondary leading-relaxed">
                      Il est conseillé de procéder régulièrement à des sauvegardes.
                    </p>
                    <Button onClick={handleBackup} className="w-full bg-gradient-to-r from-success to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-md">
                      Déclencher un Backup
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base text-danger font-bold">Zone de Danger</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-foreground">Mode Maintenance</p>
                        <p className="text-xs text-text-muted mt-0.5">Bloque l'accès non-admin.</p>
                      </div>
                      <input
                        type="checkbox"
                        className="w-10 h-5 accent-danger cursor-pointer rounded-full"
                        checked={maintenanceMode}
                        onChange={(e) => {
                          setMaintenanceMode(e.target.checked);
                          toast[e.target.checked ? "warning" : "success"](
                            e.target.checked ? "Mode maintenance activé." : "Mode maintenance désactivé."
                          );
                        }}
                      />
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
