"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { KeyRound, Mail, Loader2, Compass, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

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
    <div className="flex min-h-screen w-screen bg-slate-950 overflow-hidden select-none">
      
      {/* Left side: Premium Campus / Technology Graphic Illustration */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 p-12 flex-col justify-between relative overflow-hidden border-r border-slate-900">
        {/* Glow Ambient nodes */}
        <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-sky-500/10 rounded-full glow-blur-circle pointer-events-none" />
        <div className="absolute bottom-[-150px] right-[-100px] w-[600px] h-[600px] bg-indigo-500/10 rounded-full glow-blur-circle pointer-events-none" />

        {/* Brand/Header Logo */}
        <Link href="/" className="flex items-center gap-3 z-10">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-400 to-indigo-500 text-white font-extrabold shadow-lg shadow-sky-500/20 border border-white/20">
            IH
          </div>
          <span className="text-white font-black text-xl tracking-wide">ISTA Hub</span>
        </Link>

        {/* Dynamic Vector Illustration & Floating Cards */}
        <div className="flex-1 flex flex-col justify-center items-center relative py-12 z-10">
          {/* Floating Card 1: Inscriptions */}
          <div className="absolute top-1/4 left-8 bg-white/5 border border-white/10 backdrop-blur-md p-3.5 rounded-2xl shadow-xl flex items-center gap-3 animate-pulse">
            <div className="p-2 rounded-xl bg-sky-500/20 text-sky-400">
              <Compass size={16} />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Inscriptions</span>
              <p className="text-xs font-bold text-white mt-0.5">+12% cette semaine</p>
            </div>
          </div>

          {/* Floating Card 2: Exams */}
          <div className="absolute bottom-1/4 right-8 bg-white/5 border border-white/10 backdrop-blur-md p-3.5 rounded-2xl shadow-xl flex items-center gap-3 animate-pulse" style={{ animationDelay: '1.5s' }}>
            <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400">
              <ShieldCheck size={16} />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Sécurité</span>
              <p className="text-xs font-bold text-white mt-0.5">Accès Crypté SSL</p>
            </div>
          </div>

          <svg viewBox="0 0 200 200" className="w-64 h-64 drop-shadow-2xl opacity-85">
            <defs>
              <linearGradient id="illustrationGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#38BDF8" />
                <stop offset="50%" stopColor="#0EA5E9" />
                <stop offset="100%" stopColor="#6366F1" />
              </linearGradient>
            </defs>
            <circle cx="100" cy="100" r="80" fill="none" stroke="url(#illustrationGrad)" strokeWidth="1.5" strokeDasharray="3,8" className="animate-spin-slow" />
            <circle cx="100" cy="100" r="60" fill="none" stroke="url(#illustrationGrad)" strokeWidth="2.5" opacity="0.4" />
            <polygon points="100,50 143,75 143,125 100,150 57,125 57,75" fill="none" stroke="url(#illustrationGrad)" strokeWidth="2" />
            <path d="M100 65 L130 82 L100 99 L70 82 Z" fill="url(#illustrationGrad)" opacity="0.6" />
            <path d="M80 90 L80 115 L100 125 L120 115 L120 90" fill="none" stroke="url(#illustrationGrad)" strokeWidth="1.5" />
          </svg>
        </div>

        {/* Text bottom */}
        <div className="z-10 space-y-2">
          <h2 className="text-2xl font-extrabold text-white">L&apos;excellence de la formation OFPPT</h2>
          <p className="text-sm text-slate-400 leading-relaxed font-medium">
            Simplifiez vos démarches académiques et restez informés à chaque étape de votre cursus professionnel.
          </p>
        </div>
      </div>

      {/* Right side: Glassmorphic Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 relative overflow-hidden bg-slate-950">
        {/* Glow ambient background nodes */}
        <div className="absolute top-1/3 right-1/4 w-[350px] h-[350px] bg-sky-500/10 rounded-full glow-blur-circle pointer-events-none" />
        
        <Card className="w-full max-w-md border-white/10 bg-slate-900/60 backdrop-blur-xl shadow-2xl relative z-10 p-3 rounded-[32px]">
          <CardHeader className="space-y-3 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-r from-sky-400 to-indigo-500 shadow-lg shadow-sky-500/25 border border-white/20 hover:scale-110 transition-transform duration-300">
              <KeyRound className="h-6 w-6 text-white" />
            </div>
            <CardTitle className="text-3xl font-extrabold tracking-tight text-white">
              Connexion
            </CardTitle>
            <CardDescription className="text-slate-400 text-sm font-medium">
              Saisissez vos identifiants pour ouvrir votre session de gestion.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Email Input */}
              <div className="space-y-2">
                <Label htmlFor="email" className="text-slate-350 text-xs font-bold uppercase tracking-wider">Adresse Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-500" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="admin@istahub.ma"
                    className="pl-11 border-white/10 bg-slate-950/50 text-white placeholder:text-slate-600 focus:ring-sky-400 focus:border-sky-400 focus:bg-slate-950"
                    disabled={loading}
                    {...register("email")}
                  />
                </div>
                {errors.email && (
                  <p className="text-xs text-red-400 font-medium pl-1">{errors.email.message}</p>
                )}
              </div>

              {/* Password Input */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-slate-350 text-xs font-bold uppercase tracking-wider">Mot de Passe</Label>
                  <Link href="/forgot-password" className="text-xs text-sky-400 hover:underline">Mot de passe oublié ?</Link>
                </div>
                <div className="relative">
                  <KeyRound className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-500" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    className="pl-11 border-white/10 bg-slate-950/50 text-white placeholder:text-slate-600 focus:ring-sky-400 focus:border-sky-400 focus:bg-slate-950"
                    disabled={loading}
                    {...register("password")}
                  />
                </div>
                {errors.password && (
                  <p className="text-xs text-red-400 font-medium pl-1">{errors.password.message}</p>
                )}
              </div>

              {/* Remember Me */}
              <div className="flex items-center gap-2.5 pt-1">
                <input
                  type="checkbox"
                  id="remember-me"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-white/15 bg-slate-950 text-sky-400 focus:ring-sky-400 cursor-pointer"
                />
                <Label htmlFor="remember-me" className="text-slate-350 text-xs font-medium cursor-pointer">Se souvenir de moi</Label>
              </div>

              {/* Action Submit */}
              <Button
                type="submit"
                className="w-full text-white mt-4 cursor-pointer font-bold tracking-wide"
                disabled={loading}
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

            <div className="mt-6 text-center border-t border-white/5 pt-4 text-xs font-semibold text-slate-400">
              Vous n&apos;avez pas de compte ?{" "}
              <Link href="/register" className="text-sky-400 hover:underline">
                Créer un compte
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
