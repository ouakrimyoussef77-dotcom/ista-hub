"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { Loader2, ArrowLeft, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";

const AuthSlideshow = dynamic(() => import("@/components/ui/auth-slideshow").then((m) => ({ default: m.AuthSlideshow })), { ssr: false });
import SearchableDropdown from "@/components/ui/searchable-dropdown";

const registerSchema = z.object({
  fullName: z.string().min(3, { message: "Le nom complet doit contenir au moins 3 caractères." }),
  email: z.string().email({ message: "Veuillez saisir une adresse email valide." }),
  password: z.string().min(6, { message: "Le mot de passe doit contenir au moins 6 caractères." }),
  center: z.string().min(2, { message: "Veuillez spécifier votre centre." }),
  specialization: z.string().min(2, { message: "Veuillez spécifier votre filière." }),
});

type RegisterSchemaType = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [currentYear, setCurrentYear] = useState(2026);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<RegisterSchemaType>({
    resolver: zodResolver(registerSchema),
  });

  const centerValue = watch("center");
  const specializationValue = watch("specialization");

  useEffect(() => {
    register("center");
    register("specialization");
  }, [register]);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  const onSubmit = async (data: RegisterSchemaType) => {
    setLoading(true);
    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const resData = await response.json();
      if (!response.ok) {
        toast.error(resData.error || "Une erreur est survenue lors de l'inscription.");
        return;
      }

      toast.success("Compte créé avec succès ! Un e-mail de confirmation vous a été envoyé.");
      router.push("/login");
    } catch {
      toast.error("Une erreur inattendue est survenue.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col md:flex-row bg-[#020817] text-foreground overflow-x-hidden overflow-y-auto transition-colors duration-500">
      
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
                  Rejoignez <br />
                  <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-500 bg-clip-text text-transparent">
                    ISTA Hub
                  </span>
                </h1>
                
                <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-md drop-shadow-sm">
                  Créez votre compte académique pour accéder aux services numériques de votre établissement.
                </p>
              </div>
            </div>

            {/* Footer Copyright */}
            <div className="text-xs text-slate-400 mt-8 md:mt-0 animate-fade-in-up" style={{animationDelay:'0.34s'}}>
              © {currentYear} ISTA Kasba Tadla. Tous droits réservés.
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: REGISTER FORM CARD */}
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

          <div className="w-full max-w-lg bg-[#0b1329]/75 backdrop-blur-[24px] border border-white/10 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.6)] rounded-[24px] p-6 sm:p-10 relative flex flex-col justify-center text-white animate-fade-in-up" style={{animationDelay:'0.1s'}}>
            {/* Back Button */}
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
                Créer un compte
              </h2>
              <p className="text-sm font-medium text-slate-300 mt-2">
                Rejoignez la communauté ISTA Hub
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName" className="text-xs font-bold uppercase tracking-wider text-slate-200">
                    Nom Complet
                  </Label>
                  <Input
                    id="fullName"
                    placeholder="Jean Dupont"
                    className="h-11 border-white/10 rounded-xl bg-white/[0.03] text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:ring-blue-500/20 focus-visible:ring-2 focus-visible:ring-blue-500/20"
                    disabled={loading}
                    aria-label="Nom Complet"
                    aria-required="true"
                    {...register("fullName")}
                  />
                  {errors.fullName && (
                    <p className="text-xs font-medium text-red-400">{errors.fullName.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-slate-200">
                    Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="student@istahub.ma"
                    className="h-11 border-white/10 rounded-xl bg-white/[0.03] text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:ring-blue-500/20 focus-visible:ring-2 focus-visible:ring-blue-500/20"
                    disabled={loading}
                    aria-label="Adresse Email"
                    aria-required="true"
                    {...register("email")}
                  />
                  {errors.email && (
                    <p className="text-xs font-medium text-red-400">{errors.email.message}</p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-xs font-bold uppercase tracking-wider text-slate-200">
                  Mot de Passe
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  className="h-11 border-white/10 rounded-xl bg-white/[0.03] text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:ring-blue-500/20 focus-visible:ring-2 focus-visible:ring-blue-500/20"
                  disabled={loading}
                  aria-label="Mot de passe"
                  aria-required="true"
                  {...register("password")}
                />
                {errors.password && (
                  <p className="text-xs font-medium text-red-400">{errors.password.message}</p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <SearchableDropdown
                  label="Centre OFPPT"
                  placeholder="ISTA Kasba Tadla"
                  options={[
                    "ISTA Kasba Tadla",
                    "ISTA Beni Mellal",
                    "ISTA Khouribga",
                    "ISTA Fquih Ben Salah",
                    "ISTA Azilal",
                    "ISTA Khenifra"
                  ]}
                  value={centerValue || ""}
                  onChange={(val) => setValue("center", val, { shouldValidate: true })}
                  error={errors.center?.message}
                  disabled={loading}
                  theme="dark"
                />

                <SearchableDropdown
                  label="Filière / Spécialité"
                  placeholder="Développement Digital"
                  options={[
                    "Développement Digital",
                    "Infrastructure Digitale",
                    "Gestion des Entreprises",
                    "Administration Réseaux",
                    "Électromécanique",
                    "Électricité de Maintenance Industrielle",
                    "Génie Civil"
                  ]}
                  value={specializationValue || ""}
                  onChange={(val) => setValue("specialization", val, { shouldValidate: true })}
                  error={errors.specialization?.message}
                  disabled={loading}
                  theme="dark"
                />
              </div>

              <Button
                type="submit"
                className="mt-4 h-12 w-full cursor-pointer font-bold text-white bg-gradient-to-r from-blue-600 via-cyan-500 to-blue-600 hover:-translate-y-0.5 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 shadow-[0_0_30px_rgba(37,99,235,0.3)] hover:shadow-[0_0_40px_rgba(37,99,235,0.4)] rounded-xl border-none"
                disabled={loading}
                aria-label="S'inscrire"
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

            <div className="mt-8 border-t border-white/5 pt-5 text-center text-sm font-medium text-slate-300">
              Déjà un compte ?{" "}
              <Link href="/login" className="font-semibold text-blue-400 hover:text-blue-300 hover:underline">
                Se connecter
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

