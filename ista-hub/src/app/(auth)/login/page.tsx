"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { KeyRound, Mail, Loader2, GraduationCap, Users, Calendar, FolderOpen, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { CAMPUS_IMAGES } from "@/lib/campus-images";

const loginSchema = z.object({
  email: z.string().email({ message: "Veuillez saisir une adresse email valide." }),
  password: z.string().min(6, { message: "Le mot de passe doit contenir au moins 6 caractères." }),
});

type LoginSchemaType = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const supabase = createClient();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginSchemaType>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginSchemaType) => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      });

      if (error) {
        toast.error(error.message || "Email ou mot de passe incorrect.");
      } else {
        toast.success("Connexion réussie !");
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      toast.error("Une erreur inattendue est survenue.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full bg-background animate-fade-in-up">
      {/* LEFT SIDE (60% Desktop, 50% Tablet, Hidden on Mobile) */}
      <div className="relative hidden md:flex md:w-1/2 lg:w-[60%] h-screen sticky top-0 overflow-hidden flex-col justify-between p-12 text-white">
        <Image
          src={CAMPUS_IMAGES.campus}
          alt="Campus"
          fill
          priority
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 60vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/50" />

        {/* Content Centered Vertically */}
        <div className="relative z-10 flex flex-col justify-between h-full max-w-xl">
          {/* Top Logo */}
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 backdrop-blur-md border border-white/20">
              <GraduationCap className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-wider text-white drop-shadow-sm">ISTA Hub</span>
          </div>

          <div className="my-auto py-12">
            <div className="space-y-3">
              <span className="text-xs font-bold uppercase tracking-[0.3em] text-blue-400 drop-shadow-sm">
                ISTA Hub
              </span>
              <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl text-white drop-shadow-md leading-tight">
                Digital Academic Platform
              </h1>
              <p className="text-xl font-semibold text-slate-200 drop-shadow-sm">
                ISTA Kasba Tadla
              </p>
            </div>

            <p className="mt-6 text-base text-slate-300 leading-relaxed drop-shadow-sm max-w-md">
              "Connect, learn, collaborate and manage your academic journey through a modern academic platform."
            </p>

            {/* 4 small glass cards */}
            <div className="grid grid-cols-2 gap-4 mt-10">
              <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-4 flex items-center gap-3 shadow-lg hover:bg-white/15 hover:scale-[1.03] hover:shadow-xl transition-all duration-200 cursor-pointer">
                <div className="p-2 bg-white/10 rounded-xl">
                  <GraduationCap className="h-5 w-5 text-blue-400" />
                </div>
                <div>
                  <p className="text-xs text-slate-300">Students</p>
                  <p className="font-bold text-base text-white">1250+</p>
                </div>
              </div>

              <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-4 flex items-center gap-3 shadow-lg hover:bg-white/15 hover:scale-[1.03] hover:shadow-xl transition-all duration-200 cursor-pointer">
                <div className="p-2 bg-white/10 rounded-xl">
                  <Users className="h-5 w-5 text-indigo-400" />
                </div>
                <div>
                  <p className="text-xs text-slate-300">Clubs</p>
                  <p className="font-bold text-base text-white">15+</p>
                </div>
              </div>

              <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-4 flex items-center gap-3 shadow-lg hover:bg-white/15 hover:scale-[1.03] hover:shadow-xl transition-all duration-200 cursor-pointer">
                <div className="p-2 bg-white/10 rounded-xl">
                  <Calendar className="h-5 w-5 text-purple-400" />
                </div>
                <div>
                  <p className="text-xs text-slate-300">Events</p>
                  <p className="font-bold text-base text-white">24+</p>
                </div>
              </div>

              <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-4 flex items-center gap-3 shadow-lg hover:bg-white/15 hover:scale-[1.03] hover:shadow-xl transition-all duration-200 cursor-pointer">
                <div className="p-2 bg-white/10 rounded-xl">
                  <FolderOpen className="h-5 w-5 text-sky-400" />
                </div>
                <div>
                  <p className="text-xs text-slate-300">Resources</p>
                  <p className="font-bold text-base text-white">120+</p>
                </div>
              </div>
            </div>
          </div>

          <div className="text-xs text-slate-400">
            © {new Date().getFullYear()} ISTA Kasba Tadla. Tous droits réservés.
          </div>
        </div>
      </div>

      {/* RIGHT SIDE (40% Desktop, 50% Tablet, 100% Mobile) */}
      <div className="w-full md:w-1/2 lg:w-[40%] min-h-screen flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md bg-surface rounded-[24px] shadow-2xl border border-border p-10 flex flex-col justify-center">
          
          {/* Back Button */}
          <div className="flex justify-start">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs font-semibold text-text-secondary hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 rounded-md p-1 -ml-1 mb-6"
              aria-label="Retour à l'accueil"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Retour à l'accueil</span>
            </Link>
          </div>

          {/* Mobile Logo */}
          <div className="flex items-center gap-2 mb-6 md:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
              <GraduationCap className="h-5 w-5 text-primary" />
            </div>
            <span className="text-lg font-bold tracking-wider text-foreground">ISTA Hub</span>
          </div>

          <div className="mb-8 text-center md:text-left">
            <h2 className="text-3xl font-extrabold tracking-tight text-foreground">
              Connexion
            </h2>
            <p className="text-sm font-medium text-text-secondary mt-2">
              Accédez à votre espace académique
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-foreground">
                Adresse Email
              </Label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-text-secondary" />
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@istahub.ma"
                  className="h-11 border-border rounded-xl bg-surface pl-11 text-foreground placeholder:text-text-muted focus:border-primary focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary/20"
                  disabled={loading}
                  aria-label="Adresse Email"
                  aria-required="true"
                  {...register("email")}
                />
              </div>
              {errors.email && (
                <p className="pl-1 text-xs font-medium text-danger">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-xs font-bold uppercase tracking-wider text-foreground">
                  Mot de Passe
                </Label>
                <Link href="/forgot-password" className="text-xs text-primary hover:text-primary-hover hover:underline font-medium">
                  Mot de passe oublié ?
                </Link>
              </div>
              <div className="relative">
                <KeyRound className="absolute left-3.5 top-3.5 h-4 w-4 text-text-secondary" />
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  className="h-11 border-border rounded-xl bg-surface pl-11 text-foreground placeholder:text-text-muted focus:border-primary focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary/20"
                  disabled={loading}
                  aria-label="Mot de passe"
                  aria-required="true"
                  {...register("password")}
                />
              </div>
              {errors.password && (
                <p className="pl-1 text-xs font-medium text-danger">{errors.password.message}</p>
              )}
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <input
                type="checkbox"
                id="remember-me"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 cursor-pointer rounded border-border bg-surface text-primary focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary/20"
              />
              <Label htmlFor="remember-me" className="cursor-pointer text-xs font-medium text-text-secondary">
                Se souvenir de moi
              </Label>
            </div>

            <Button
              type="submit"
              className="mt-2 h-12 w-full cursor-pointer font-bold tracking-wide text-white bg-primary hover:bg-primary-hover rounded-xl transition-all shadow-lg shadow-primary/20"
              disabled={loading}
              aria-label="Se connecter"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Connexion en cours...
                </>
              ) : (
                "Se Connecter"
              )}
            </Button>
          </form>

          <div className="mt-8 border-t border-border pt-5 text-center text-sm font-medium text-text-secondary">
            Vous n&apos;avez pas de compte ?{" "}
            <Link href="/register" className="font-semibold text-primary hover:text-primary-hover hover:underline">
              Créer un compte
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
