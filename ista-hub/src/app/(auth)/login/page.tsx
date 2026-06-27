"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { KeyRound, Mail, Loader2, GraduationCap, ArrowLeft, Calendar, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useTheme } from "@/components/providers/ThemeProvider";
import { OFPPTSymbol } from "@/components/ui/ofppt-watermark";
import { FloatingParticles } from "@/components/ui/floating-particles";
import dynamic from "next/dynamic";
import Image from "next/image";

const AuthSlideshow = dynamic(() => import("@/components/ui/auth-slideshow").then((m) => ({ default: m.AuthSlideshow })), { ssr: false });

const loginSchema = z.object({
  email: z.string().email({ message: "Veuillez saisir une adresse email valide." }),
  password: z.string().min(6, { message: "Le mot de passe doit contenir au moins 6 caractères." }),
});

type LoginSchemaType = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [currentYear, setCurrentYear] = useState(2026);
  const { resolvedTheme } = useTheme();
  const supabase = createClient();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  const isDark = mounted ? resolvedTheme === "dark" : false;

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
    <div 
      className="relative min-h-screen w-full flex flex-col md:flex-row bg-[#020817] text-foreground overflow-x-hidden overflow-y-auto transition-colors duration-500"
    >
      {/* BACKGROUND DECORATIONS */}
      {/* Glow 1: Top Left */}
      <div 
        className="absolute top-0 left-0 w-[50%] h-[50%] pointer-events-none z-0" 
        style={{
          background: "radial-gradient(circle at top left, rgba(37,99,235,0.15), transparent 50%)",
        }}
      />
      {/* Glow 2: Bottom Right */}
      <div 
        className="absolute bottom-0 right-0 w-[50%] h-[50%] pointer-events-none z-0" 
        style={{
          background: "radial-gradient(circle at bottom right, rgba(6,182,212,0.1), transparent 50%)",
        }}
      />
      
      {/* Noise Texture */}
      <div 
        className="absolute inset-0 pointer-events-none z-0 opacity-[0.015] mix-blend-overlay"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Floating Particles */}
      <FloatingParticles />

      {/* Main Grid Wrapper */}
      <div className="w-full flex flex-col md:flex-row relative z-10">
        {/* LEFT COLUMN: SLIDESHOW & BRANDING */}
        <div className="hidden md:flex md:w-[40%] lg:w-[50%] h-screen sticky top-0 overflow-hidden flex-col justify-between p-6 sm:p-12 md:p-16 text-white">
          <AuthSlideshow />
          
          <div className="relative z-10 flex flex-col justify-between h-full">
            {/* Top Branding Logo */}
            <div className="flex items-center gap-2 animate-fade-in-up" style={{animationDelay:'0.1s'}}>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 backdrop-blur-xl border border-white/20 shadow-sm">
                <GraduationCap className="h-5 w-5 text-blue-400" />
              </div>
              <span className="text-xl font-bold tracking-wider text-white">ISTA Hub</span>
            </div>

            {/* Core Content */}
            <div className="my-auto py-6 md:py-12 space-y-6 max-w-xl">
              <div className="space-y-4 animate-fade-in-up" style={{animationDelay:'0.22s'}}>
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-white/10 bg-white/[0.04] backdrop-blur-xl text-xs font-semibold text-blue-400 w-fit">
                  <span>ISTA KASBA TADLA</span>
                </div>
                
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight text-white drop-shadow-md">
                  Bienvenue sur <br />
                  <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-500 bg-clip-text text-transparent">
                    ISTA Hub
                  </span>
                </h1>
                
                <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-md drop-shadow-sm">
                  Accédez à votre espace académique, gérez vos cours et restez connecté à votre campus depuis une plateforme moderne et sécurisée.
                </p>
              </div>

              {/* Feature Capsules */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 pt-4 animate-fade-in-up" style={{animationDelay:'0.34s'}}>
                {[
                  "Gestion des absences",
                  "Emploi du temps intelligent",
                  "Clubs & événements",
                  "Communication instantanée",
                ].map((text, idx) => (
                  <div 
                    key={idx}
                    className="flex items-center gap-3 px-4 py-3.5 bg-white/[0.03] backdrop-blur-xl border border-white/10 rounded-2xl shadow-sm hover:shadow-md hover:bg-white/[0.06] hover:scale-[1.02] transition-all duration-300 cursor-default"
                  >
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/25">
                      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <span className="text-sm font-semibold text-slate-200">{text}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer Copyright */}
            <div className="text-xs text-slate-400 mt-8 md:mt-0 animate-fade-in-up" style={{animationDelay:'0.46s'}}>
              © {currentYear} ISTA Kasba Tadla. Tous droits réservés.
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: LOGIN FORM CARD */}
        <div className="w-full md:w-[60%] lg:w-[50%] min-h-screen flex items-center justify-center p-6 sm:p-12 relative z-10">
          {/* Mobile background blurred image */}
          <div className="absolute inset-0 md:hidden pointer-events-none overflow-hidden z-0">
            <Image
              src="/Campus.jpeg"
              alt="Campus background"
              fill
              sizes="100vw"
              className="object-cover blur-[10px] opacity-[0.18] scale-105"
            />
            <div className="absolute inset-0 bg-[#020817]/75" />
          </div>

          <div className="w-full max-w-md bg-[#0b1329]/75 backdrop-blur-[24px] border border-white/10 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.6)] rounded-[24px] p-6 sm:p-10 relative flex flex-col justify-center text-white animate-fade-in-up" style={{animationDelay:'0.1s'}}>
            {/* FLOATING UI WIDGETS */}
            {/* Schedule Widget - Top Left */}
            <div
              className="absolute -top-12 -left-16 hidden lg:flex items-center gap-3 bg-[#0b1329]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-3 shadow-lg pointer-events-none z-[5] max-w-[200px] animate-float-1"
              style={{ opacity: 0.7 }}
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
                <Calendar className="h-4.5 w-4.5" />
              </div>
              <div className="text-left">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Planning</p>
                <p className="text-xs font-semibold text-slate-200 truncate">09:00 - Web Dev (Salle 4)</p>
              </div>
            </div>

            {/* Notification Widget - Middle Right */}
            <div
              className="absolute top-1/3 -right-20 hidden xl:flex items-center gap-3 bg-[#0b1329]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-3 shadow-lg pointer-events-none z-[5] max-w-[180px] animate-float-reverse"
              style={{ opacity: 0.7 }}
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400">
                <Bell className="h-4.5 w-4.5" />
              </div>
              <div className="text-left">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Alerte</p>
                <p className="text-xs font-semibold text-slate-200 truncate">Note de module publiée</p>
              </div>
            </div>

            {/* Student Stats Widget - Bottom Left */}
            <div
              className="absolute -bottom-8 -left-12 hidden lg:flex items-center gap-3 bg-[#0b1329]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-3 shadow-lg pointer-events-none z-[5] max-w-[190px] animate-float-3"
              style={{ opacity: 0.7 }}
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-500/10 text-blue-400 font-bold text-xs">
                17.5
              </div>
              <div className="text-left">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Moyenne</p>
                <p className="text-xs font-semibold text-slate-200">Excellent parcours</p>
              </div>
            </div>

            {/* Form Content */}
            <div className="flex justify-start">
              <Link
                href="/"
                className="inline-flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20 rounded-md p-1 -ml-1 mb-6"
                aria-label="Retour à l'accueil"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Retour à l'accueil</span>
              </Link>
            </div>

            <div className="mb-8 text-center md:text-left">
              <h2 className="text-3xl font-extrabold tracking-tight text-white">
                Connexion
              </h2>
              <p className="text-sm font-medium text-slate-300 mt-2">
                Accédez à votre espace académique
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-slate-200">
                  Adresse Email
                </Label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-blue-400 transition-colors duration-300 pointer-events-none" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="admin@istahub.ma"
                    className="h-14 border-white/10 rounded-2xl bg-white/[0.03] pl-12 text-white placeholder:text-slate-500 focus:border-blue-500 focus:ring-blue-500/20 focus-visible:ring-2 focus-visible:ring-blue-500/20 focus-visible:border-blue-500 transition-all duration-300"
                    disabled={loading}
                    aria-label="Adresse Email"
                    aria-required="true"
                    {...register("email")}
                  />
                </div>
                {errors.email && (
                  <p className="pl-1 text-xs font-medium text-red-400">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-xs font-bold uppercase tracking-wider text-slate-200">
                    Mot de Passe
                  </Label>
                  <Link href="/forgot-password" className="text-xs text-blue-400 hover:text-blue-300 hover:underline font-medium">
                    Mot de passe oublié ?
                  </Link>
                </div>
                <div className="relative group">
                  <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-blue-400 transition-colors duration-300 pointer-events-none" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    className="h-14 border-white/10 rounded-2xl bg-white/[0.03] pl-12 text-white placeholder:text-slate-500 focus:border-blue-500 focus:ring-blue-500/20 focus-visible:ring-2 focus-visible:ring-blue-500/20 focus-visible:border-blue-500 transition-all duration-300"
                    disabled={loading}
                    aria-label="Mot de passe"
                    aria-required="true"
                    {...register("password")}
                  />
                </div>
                {errors.password && (
                  <p className="pl-1 text-xs font-medium text-red-400">{errors.password.message}</p>
                )}
              </div>

              <div className="flex items-center gap-2.5 pt-1">
                <input
                  type="checkbox"
                  id="remember-me"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 cursor-pointer rounded border-white/10 bg-white/[0.03] text-blue-500 focus:ring-blue-500/20"
                />
                <Label htmlFor="remember-me" className="cursor-pointer text-xs font-medium text-slate-300">
                  Se souvenir de moi
                </Label>
              </div>

              <Button
                type="submit"
                className="mt-2 h-14 w-full cursor-pointer font-bold tracking-wide text-white bg-gradient-to-r from-blue-600 via-cyan-500 to-blue-600 hover:-translate-y-0.5 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 shadow-[0_0_30px_rgba(37,99,235,0.3)] hover:shadow-[0_0_40px_rgba(37,99,235,0.4)] rounded-2xl border-none"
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

            <div className="mt-8 border-t border-white/5 pt-5 text-center text-sm font-medium text-slate-300">
              Vous n&apos;avez pas de compte ?{" "}
              <Link href="/register" className="font-semibold text-blue-400 hover:text-blue-300 hover:underline">
                Créer un compte
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

}

