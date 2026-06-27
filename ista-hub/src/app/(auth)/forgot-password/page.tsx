"use client";

import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { KeyRound, Mail, Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

const forgotSchema = z.object({
  email: z.string().email({ message: "Veuillez saisir une adresse email valide." }),
});

type ForgotSchemaType = z.infer<typeof forgotSchema>;

const RATE_LIMIT_WINDOW = 60_000;
const MAX_ATTEMPTS = 3;

export default function ForgotPasswordPage() {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const countRef = useRef(0);
  const resetAtRef = useRef(0);
  const supabase = createClient();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotSchemaType>({
    resolver: zodResolver(forgotSchema),
  });

  const onSubmit = async (data: ForgotSchemaType) => {
    if (countRef.current >= MAX_ATTEMPTS && resetAtRef.current > Date.now()) {
      toast.error("Trop de tentatives. Veuillez réessayer dans une minute.");
      return;
    }
    if (resetAtRef.current < Date.now()) {
      countRef.current = 0;
      resetAtRef.current = Date.now() + RATE_LIMIT_WINDOW;
    }
    countRef.current++;

    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(data.email, {
        redirectTo: `${window.location.origin}/auth/update-password`,
      });

      if (error) {
        if (error.message?.includes("rate_limit")) {
          toast.error("Trop de tentatives. Veuillez réessayer plus tard.");
        } else {
          toast.error("Erreur lors de la demande de réinitialisation.");
        }
      } else {
        setSent(true);
        toast.success("E-mail de réinitialisation envoyé avec succès !");
      }
    } catch {
      toast.error("Une erreur inattendue est survenue.");
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="flex min-h-screen w-screen bg-background items-center justify-center p-6 relative overflow-hidden select-none">
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-emerald-500/10 rounded-full glow-blur-circle pointer-events-none" />
        <Card className="w-full max-w-md border-border bg-surface/60 backdrop-blur-xl shadow-2xl relative z-10 p-3 rounded-[32px]">
          <CardHeader className="space-y-3 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-500 shadow-lg border border-white/20">
              <CheckCircle2 className="h-6 w-6 text-white" />
            </div>
            <CardTitle className="text-2xl font-bold text-foreground">E-mail envoyé</CardTitle>
            <CardDescription className="text-text-secondary text-sm">
              Si un compte existe avec cette adresse, vous recevrez un e-mail de réinitialisation sous quelques minutes.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Link href="/login">
              <Button className="w-full mt-2 bg-primary hover:bg-primary-hover text-white cursor-pointer">
                Retour à la connexion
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
            Récupération
          </CardTitle>
          <CardDescription className="text-text-secondary text-sm font-medium">
            Entrez votre e-mail pour recevoir un lien de réinitialisation.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={(e) => handleSubmit(onSubmit)(e)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-foreground text-xs font-bold uppercase tracking-wider">Adresse Email</Label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-text-muted" />
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@istahub.ma"
                  className="pl-11 border-border bg-background/50 text-foreground focus:ring-primary"
                  disabled={loading}
                  {...register("email")}
                />
              </div>
              {errors.email && (
                <p className="text-xs text-danger font-medium pl-1">{errors.email.message}</p>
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
                  Envoi en cours...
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
