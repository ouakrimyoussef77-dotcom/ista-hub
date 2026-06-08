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
        loading: "Création de la sauvegarde de la base de données...",
        success: "Sauvegarde database_backup_20260607.sql créée avec succès !",
        error: "Erreur lors de la sauvegarde.",
      }
    );
  };

  return (
    <DashboardShell>
      <div className="select-none">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Configuration & Paramètres
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 font-medium">
          Gérez les paramètres de l&apos;application, l&apos;affichage et les sauvegardes du système.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Forms */}
        <div className="lg:col-span-2 space-y-6">
          {/* General Platform Settings */}
          <Card className="bg-white/85 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-850 rounded-[24px]">
            <CardHeader className="flex flex-row items-center gap-3">
              <div className="p-2.5 rounded-xl bg-sky-500/10 text-sky-500 border border-sky-400/20">
                <Layout size={18} />
              </div>
              <div>
                <CardTitle className="text-lg">Paramètres Généraux</CardTitle>
                <CardDescription className="text-xs">Configurez l&apos;apparence et les méta-données globales.</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveGeneral} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="platform-name" className="text-xs font-bold text-slate-450 uppercase tracking-wider">Nom de la Plateforme</Label>
                    <Input
                      id="platform-name"
                      value={platformName}
                      onChange={(e) => setPlatformName(e.target.value)}
                      disabled={!isAdmin}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="academic-year" className="text-xs font-bold text-slate-450 uppercase tracking-wider">Année Académique Active</Label>
                    <Input
                      id="academic-year"
                      value={academicYear}
                      onChange={(e) => setAcademicYear(e.target.value)}
                      disabled={!isAdmin}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="contact-email" className="text-xs font-bold text-slate-450 uppercase tracking-wider">Email de Support/Contact</Label>
                  <Input
                    id="contact-email"
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    disabled={!isAdmin}
                  />
                </div>

                {isAdmin && (
                  <Button type="submit" disabled={loading} className="cursor-pointer font-bold tracking-wide mt-2">
                    {loading ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Save size={16} className="mr-2" />
                    )}
                    Sauvegarder
                  </Button>
                )}
              </form>
            </CardContent>
          </Card>

          {/* Security Card Settings */}
          <Card className="bg-white/85 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-850 rounded-[24px]">
            <CardHeader className="flex flex-row items-center gap-3">
              <div className="p-2.5 rounded-xl bg-red-500/10 text-red-500 border border-red-400/20">
                <Shield size={18} />
              </div>
              <div>
                <CardTitle className="text-lg">Sécurité et Accès</CardTitle>
                <CardDescription className="text-xs">Règles d&apos;authentification et autorisations.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-3.5 bg-slate-50/50 dark:bg-slate-950/40 border border-slate-200/40 dark:border-slate-800 rounded-xl">
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">Validation double facteur (2FA)</p>
                  <p className="text-xs text-slate-500 mt-0.5 font-medium">Exiger le code 2FA pour l&apos;accès administrateur.</p>
                </div>
                <Badge variant="outline" className="text-[10px] font-bold uppercase rounded-md">Désactivé</Badge>
              </div>
              <div className="flex items-center justify-between p-3.5 bg-slate-50/50 dark:bg-slate-950/40 border border-slate-200/40 dark:border-slate-800 rounded-xl">
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">Régulation des Sessions</p>
                  <p className="text-xs text-slate-500 mt-0.5 font-medium">Expiration automatique de la session après 60 min.</p>
                </div>
                <Badge variant="success" className="text-[10px] font-bold uppercase rounded-md bg-emerald-500/10 text-emerald-500 border-emerald-450/20">Actif</Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Side: Maintenance & Backups */}
        <div className="space-y-6">
          {/* Database Backups Panel */}
          {isAdmin && (
            <Card className="bg-white/85 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-850 rounded-[24px]">
              <CardHeader className="flex flex-row items-center gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-500 border border-emerald-400/20">
                  <Database size={18} />
                </div>
                <div>
                  <CardTitle className="text-lg">Sauvegarde & Restauration</CardTitle>
                  <CardDescription className="text-xs">Exportez les tables du système.</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-xs text-slate-500 leading-relaxed font-medium">
                  Il est fortement conseillé de procéder régulièrement à des sauvegardes de la base de données PostgreSQL pour prévenir toute perte de données.
                </p>
                <Button onClick={handleBackup} className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-450 hover:to-teal-550 border-emerald-450/20 hover:scale-[1.01] text-white cursor-pointer text-sm font-bold py-2 shadow-md shadow-emerald-500/10 hover:shadow-lg hover:shadow-emerald-500/20">
                  Déclencher un Backup SQL
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Maintenance Mode */}
          {isAdmin && (
            <Card className="bg-white/85 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-850 rounded-[24px]">
              <CardHeader>
                <CardTitle className="text-base text-red-500 font-extrabold select-none">Zone de Danger</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">Mode Maintenance</p>
                    <p className="text-xs text-slate-500 mt-0.5 font-medium">Bloque l&apos;accès aux formateurs et stagiaires.</p>
                  </div>
                  <input
                    type="checkbox"
                    className="w-10 h-5 accent-red-600 cursor-pointer rounded-full"
                    checked={maintenanceMode}
                    onChange={(e) => {
                      setMaintenanceMode(e.target.checked);
                      if (e.target.checked) {
                        toast.warning("Mode maintenance activé. Les accès non-admin sont restreints.");
                      } else {
                        toast.success("Mode maintenance désactivé.");
                      }
                    }}
                  />
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
