"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { UserPlus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { profilesService } from "@/services/profilesService";

const registerSchema = z.object({
  fullName: z.string().min(3, { message: "Le nom complet doit contenir au moins 3 caractères." }),
  email: z.string().email({ message: "Veuillez saisir une adresse email valide." }),
  password: z.string().min(6, { message: "Le mot de passe doit contenir au moins 6 caractères." }),
  role: z.enum(["student", "trainer", "admin"], { message: "Veuillez sélectionner un rôle." }),
  center: z.string().min(2, { message: "Veuillez spécifier votre centre." }),
  specialization: z.string().min(2, { message: "Veuillez spécifier votre filière." }),
});

type RegisterSchemaType = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const supabase = createClient();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterSchemaType>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: "student",
    }
  });

  const onSubmit = async (data: RegisterSchemaType) => {
    setLoading(true);
    try {
      // 1. Sign up the user in Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
          data: {
            full_name: data.fullName,
            role: data.role,
          }
        }
      });

      if (authError) {
        toast.error(authError.message || "Une erreur est survenue lors de l'inscription.");
        return;
      }

      if (authData.user) {
        // 2. Insert the profile row manually using service helper
        try {
          await profilesService.create(supabase, {
            id: authData.user.id,
            email: data.email,
            full_name: data.fullName,
            role: data.role,
            center: data.center,
            specialization: data.specialization,
            bio: "",
            avatar_url: null,
            department: null
          });
          toast.success("Compte créé avec succès ! Un e-mail de confirmation vous a été envoyé.");
          router.push("/login");
        } catch (profileError: unknown) {
          toast.error("Erreur de création de profil: " + (profileError as Error).message);
        }
      }
    } catch {
      toast.error("Une erreur inattendue est survenue.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-screen bg-slate-950 overflow-hidden select-none">
      
      {/* Left side Illustration */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 p-12 flex-col justify-between relative overflow-hidden border-r border-slate-900">
        <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-sky-500/10 rounded-full glow-blur-circle pointer-events-none" />
        <div className="absolute bottom-[-150px] right-[-100px] w-[600px] h-[600px] bg-indigo-500/10 rounded-full glow-blur-circle pointer-events-none" />

        <Link href="/" className="flex items-center gap-3 z-10">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-400 to-indigo-500 text-white font-extrabold shadow-lg shadow-sky-500/20 border border-white/20">
            IH
          </div>
          <span className="text-white font-black text-xl tracking-wide">ISTA Hub</span>
        </Link>

        <div className="flex-1 flex flex-col justify-center items-center relative py-12 z-10">
          <svg viewBox="0 0 200 200" className="w-64 h-64 drop-shadow-2xl opacity-85">
            <defs>
              <linearGradient id="illustrationGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#38BDF8" />
                <stop offset="100%" stopColor="#6366F1" />
              </linearGradient>
            </defs>
            <circle cx="100" cy="100" r="80" fill="none" stroke="url(#illustrationGrad2)" strokeWidth="1.5" strokeDasharray="3,8" className="animate-spin-slow" />
            <polygon points="100,50 143,75 143,125 100,150 57,125 57,75" fill="none" stroke="url(#illustrationGrad2)" strokeWidth="2" />
            <path d="M100 65 L130 82 L100 99 L70 82 Z" fill="url(#illustrationGrad2)" opacity="0.6" />
          </svg>
        </div>

        <div className="z-10 space-y-2">
          <h2 className="text-2xl font-extrabold text-white">Rejoignez la communauté ISTA</h2>
          <p className="text-sm text-slate-400 leading-relaxed font-medium">
            Accédez à toutes les opportunités de stage, événements de codage, clubs, et documents partagés.
          </p>
        </div>
      </div>

      {/* Right side form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 relative overflow-hidden bg-slate-950">
        <div className="absolute top-1/3 right-1/4 w-[350px] h-[350px] bg-sky-500/10 rounded-full glow-blur-circle pointer-events-none" />
        
        <Card className="w-full max-w-lg border-white/10 bg-slate-900/60 backdrop-blur-xl shadow-2xl relative z-10 p-2 rounded-[32px]">
          <CardHeader className="space-y-2 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-r from-sky-400 to-indigo-500 shadow-lg border border-white/20">
              <UserPlus className="h-5 w-5 text-white" />
            </div>
            <CardTitle className="text-2xl font-extrabold tracking-tight text-white">
              Créer un Compte
            </CardTitle>
            <CardDescription className="text-slate-450 text-xs font-medium">
              Inscrivez-vous pour rejoindre le Hub Extraculturel de l&apos;ISTA.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
              {/* Name & Email in Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="fullName" className="text-slate-350 text-[10px] font-bold uppercase tracking-wider">Nom Complet</Label>
                  <Input
                    id="fullName"
                    placeholder="Jean Dupont"
                    className="border-white/10 bg-slate-950/50 text-white focus:ring-sky-400 text-xs"
                    disabled={loading}
                    {...register("fullName")}
                  />
                  {errors.fullName && (
                    <p className="text-[10px] text-red-400 font-medium">{errors.fullName.message}</p>
                  )}
                </div>
                <div className="space-y-1">
                  <Label htmlFor="email" className="text-slate-350 text-[10px] font-bold uppercase tracking-wider">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="student@istahub.ma"
                    className="border-white/10 bg-slate-950/50 text-white focus:ring-sky-400 text-xs"
                    disabled={loading}
                    {...register("email")}
                  />
                  {errors.email && (
                    <p className="text-[10px] text-red-400 font-medium">{errors.email.message}</p>
                  )}
                </div>
              </div>

              {/* Password & Role */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="password" className="text-slate-350 text-[10px] font-bold uppercase tracking-wider">Mot de Passe</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    className="border-white/10 bg-slate-950/50 text-white focus:ring-sky-400 text-xs"
                    disabled={loading}
                    {...register("password")}
                  />
                  {errors.password && (
                    <p className="text-[10px] text-red-400 font-medium">{errors.password.message}</p>
                  )}
                </div>
                <div className="space-y-1">
                  <Label htmlFor="role" className="text-slate-350 text-[10px] font-bold uppercase tracking-wider">Rôle</Label>
                  <select
                    id="role"
                    className="w-full h-9 rounded-lg border border-white/10 bg-slate-950 text-white text-xs px-3 focus:outline-none focus:ring-2 focus:ring-sky-400 cursor-pointer"
                    disabled={loading}
                    {...register("role")}
                  >
                    <option value="student">Stagiaire</option>
                    <option value="trainer">Formateur</option>
                    <option value="admin">Administrateur</option>
                  </select>
                </div>
              </div>

              {/* Center & Specialization */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="center" className="text-slate-350 text-[10px] font-bold uppercase tracking-wider">Centre OFPPT</Label>
                  <Input
                    id="center"
                    placeholder="ISTA Route de l'Aéroport"
                    className="border-white/10 bg-slate-950/50 text-white focus:ring-sky-400 text-xs"
                    disabled={loading}
                    {...register("center")}
                  />
                  {errors.center && (
                    <p className="text-[10px] text-red-400 font-medium">{errors.center.message}</p>
                  )}
                </div>
                <div className="space-y-1">
                  <Label htmlFor="specialization" className="text-slate-350 text-[10px] font-bold uppercase tracking-wider">Filière / Spécialité</Label>
                  <Input
                    id="specialization"
                    placeholder="Développement Digital"
                    className="border-white/10 bg-slate-950/50 text-white focus:ring-sky-400 text-xs"
                    disabled={loading}
                    {...register("specialization")}
                  />
                  {errors.specialization && (
                    <p className="text-[10px] text-red-400 font-medium">{errors.specialization.message}</p>
                  )}
                </div>
              </div>

              {/* Submit */}
              <Button
                type="submit"
                className="w-full text-white mt-4 font-bold select-none cursor-pointer h-9 text-xs"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Création du compte...
                  </>
                ) : (
                  "S'inscrire"
                )}
              </Button>
            </form>

            <div className="mt-4 text-center border-t border-white/5 pt-3 text-xs font-semibold text-slate-400">
              Déjà un compte ?{" "}
              <Link href="/login" className="text-sky-400 hover:underline">
                Se connecter
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
