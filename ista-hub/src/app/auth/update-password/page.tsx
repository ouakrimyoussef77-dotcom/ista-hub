"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { KeyRound, Lock, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

const resetSchema = z
  .object({
    password: z
      .string()
      .min(8, { message: "Le mot de passe doit contenir au moins 8 caractères." })
      .regex(/[A-Z]/, { message: "Le mot de passe doit contenir au moins une majuscule." })
      .regex(/[a-z]/, { message: "Le mot de passe doit contenir au moins une minuscule." })
      .regex(/[0-9]/, { message: "Le mot de passe doit contenir au moins un chiffre." }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Les mots de passe ne correspondent pas.",
    path: ["confirmPassword"],
  });

type ResetSchemaType = z.infer<typeof resetSchema>;

export default function UpdatePasswordPage() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [tokenValid, setTokenValid] = useState<boolean | null>(null);
  const supabase = createClient();

  useEffect(() => {
    const hash = window.location.hash;
    const hasRecoveryToken = hash.includes("type=recovery") && hash.includes("access_token");
    setTokenValid(hasRecoveryToken);
    if (hasRecoveryToken) {
      supabase.auth.setSession({
        access_token: new URLSearchParams(hash.substring(1)).get("access_token") || "",
        refresh_token: new URLSearchParams(hash.substring(1)).get("refresh_token") || "",
      });
    }
  }, [supabase.auth]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<ResetSchemaType>({
    resolver: zodResolver(resetSchema),
  });

  const password = watch("password", "");
  const strengthChecks = [
    { label: "8 caractères", met: password.length >= 8 },
    { label: "Majuscule", met: /[A-Z]/.test(password) },
    { label: "Minuscule", met: /[a-z]/.test(password) },
    { label: "Chiffre", met: /[0-9]/.test(password) },
  ];

  const onSubmit = async (data: ResetSchemaType) => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: data.password });
      if (error) {
        toast.error("Erreur lors de la réinitialisation. Le lien a peut-être expiré.");
      } else {
        setSuccess(true);
        toast.success("Mot de passe mis à jour avec succès !");
      }
    } catch {
      toast.error("Une erreur inattendue est survenue.");
    } finally {
      setLoading(false);
    }
  };

  if (tokenValid === null) {
    return (
      <div className="flex min-h-screen w-screen bg-background items-center justify-center p-6">
        <Card className="w-full max-w-md border-border bg-surface/60 backdrop-blur-xl shadow-2xl p-3 rounded-[32px]">
          <CardHeader className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-r from-sky-400 to-indigo-500 shadow-lg border border-white/20">
              <Loader2 className="h-6 w-6 text-white animate-spin" />
            </div>
            <CardTitle className="text-2xl font-bold text-foreground">Vérification...</CardTitle>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (!tokenValid) {
    return (
      <div className="flex min-h-screen w-screen bg-background items-center justify-center p-6 relative overflow-hidden select-none">
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-rose-500/10 rounded-full glow-blur-circle pointer-events-none" />
        <Card className="w-full max-w-md border-border bg-surface/60 backdrop-blur-xl shadow-2xl relative z-10 p-3 rounded-[32px]">
          <CardHeader className="space-y-3 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-r from-rose-400 to-pink-500 shadow-lg border border-white/20">
              <AlertCircle className="h-6 w-6 text-white" />
            </div>
            <CardTitle className="text-2xl font-bold text-foreground">Lien invalide</CardTitle>
            <CardDescription className="text-text-secondary text-sm">
              Ce lien de réinitialisation est invalide ou a expiré. Veuillez refaire une demande.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Link href="/forgot-password">
              <Button className="w-full mt-2 bg-primary hover:bg-primary-hover text-white cursor-pointer">
                Nouvelle demande
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (success) {
    return (
      <div className="flex min-h-screen w-screen bg-background items-center justify-center p-6 relative overflow-hidden select-none">
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-emerald-500/10 rounded-full glow-blur-circle pointer-events-none" />
        <Card className="w-full max-w-md border-border bg-surface/60 backdrop-blur-xl shadow-2xl relative z-10 p-3 rounded-[32px]">
          <CardHeader className="space-y-3 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-500 shadow-lg border border-white/20">
              <CheckCircle2 className="h-6 w-6 text-white" />
            </div>
            <CardTitle className="text-2xl font-bold text-foreground">Mot de passe mis à jour</CardTitle>
            <CardDescription className="text-text-secondary text-sm">
              Votre mot de passe a été réinitialisé avec succès.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Link href="/login">
              <Button className="w-full mt-2 bg-primary hover:bg-primary-hover text-white cursor-pointer">
                Se connecter
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-screen bg-background items-center justify-center p-6 relative overflow-hidden select-none">
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-sky-500/10 rounded-full glow-blur-circle pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-indigo-500/10 rounded-full glow-blur-circle pointer-events-none" />

      <Card className="w-full max-w-md border-border bg-surface/60 backdrop-blur-xl shadow-2xl relative z-10 p-3 rounded-[32px]">
        <CardHeader className="space-y-3 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-r from-sky-400 to-indigo-500 shadow-lg border border-white/20">
            <KeyRound className="h-6 w-6 text-white" />
          </div>
          <CardTitle className="text-3xl font-extrabold tracking-tight text-foreground">
            Nouveau mot de passe
          </CardTitle>
          <CardDescription className="text-text-secondary text-sm font-medium">
            Choisissez un mot de passe sécurisé.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="password" className="text-foreground text-xs font-bold uppercase tracking-wider">
                Nouveau mot de passe
              </Label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-text-muted" />
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  className="pl-11 border-border bg-background/50 text-foreground focus:ring-primary"
                  disabled={loading}
                  {...register("password")}
                />
              </div>
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {strengthChecks.map((check) => (
                  <span
                    key={check.label}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold transition-colors ${
                      check.met
                        ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                        : "bg-surface-elevated text-text-muted"
                    }`}
                  >
                    {check.met ? "✓" : "○"} {check.label}
                  </span>
                ))}
              </div>
              {errors.password && (
                <p className="text-xs text-danger font-medium pl-1">{errors.password.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="text-foreground text-xs font-bold uppercase tracking-wider">
                Confirmer le mot de passe
              </Label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-text-muted" />
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="••••••••"
                  className="pl-11 border-border bg-background/50 text-foreground focus:ring-primary"
                  disabled={loading}
                  {...register("confirmPassword")}
                />
              </div>
              {errors.confirmPassword && (
                <p className="text-xs text-danger font-medium pl-1">{errors.confirmPassword.message}</p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full text-white mt-4 font-bold select-none cursor-pointer bg-primary hover:bg-primary-hover"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Mise à jour...
                </>
              ) : (
                "Réinitialiser le mot de passe"
              )}
            </Button>
          </form>

          <div className="mt-6 text-center border-t border-border pt-4 text-xs font-semibold text-text-secondary">
            Retour à la{" "}
            <Link href="/login" className="text-primary hover:underline">
              Connexion
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
