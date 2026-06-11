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
import { CAMPUS_IMAGES } from "@/lib/campus-images";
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
    <div className="flex min-h-screen w-full bg-background animate-fade-in-up">
      {/* LEFT SIDE (60% Desktop, 50% Tablet, Hidden on Mobile) */}
      <div className="relative hidden md:flex md:w-1/2 lg:w-[60%] h-screen sticky top-0 overflow-hidden flex-col justify-between p-12 text-white">
        <Image
          src={CAMPUS_IMAGES.campusLife}
          alt="Campus Life"
          fill
          priority
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 60vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/55" />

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
                Join ISTA Hub
              </h1>
              <p className="text-xl font-semibold text-slate-200 drop-shadow-sm">
                Create your academic account
              </p>
            </div>

            <p className="mt-6 text-base text-slate-300 leading-relaxed drop-shadow-sm max-w-md">
              "Join the digital academic community of ISTA Kasba Tadla."
            </p>
          </div>

          <div className="text-xs text-slate-400">
            © {new Date().getFullYear()} ISTA Kasba Tadla. Tous droits réservés.
          </div>
        </div>
      </div>

      {/* RIGHT SIDE (40% Desktop, 50% Tablet, 100% Mobile) */}
      <div className="w-full md:w-1/2 lg:w-[40%] min-h-screen flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-lg bg-surface rounded-[24px] shadow-2xl border border-border p-10 flex flex-col justify-center animate-fade-in">
          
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
              Créer un compte
            </h2>
            <p className="text-sm font-medium text-text-secondary mt-2">
              Rejoignez la communauté ISTA Hub
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="fullName" className="text-xs font-bold uppercase tracking-wider text-foreground">
                  Nom Complet
                </Label>
                <Input
                  id="fullName"
                  placeholder="Jean Dupont"
                  className="h-10 border-border rounded-xl bg-surface text-sm text-foreground placeholder:text-text-muted focus:border-primary focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary/20"
                  disabled={loading}
                  aria-label="Nom Complet"
                  aria-required="true"
                  {...register("fullName")}
                />
                {errors.fullName && (
                  <p className="text-xs font-medium text-danger">{errors.fullName.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-foreground">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="student@istahub.ma"
                  className="h-10 border-border rounded-xl bg-surface text-sm text-foreground placeholder:text-text-muted focus:border-primary focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary/20"
                  disabled={loading}
                  aria-label="Adresse Email"
                  aria-required="true"
                  {...register("email")}
                />
                {errors.email && (
                  <p className="text-xs font-medium text-danger">{errors.email.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-xs font-bold uppercase tracking-wider text-foreground">
                Mot de Passe
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                className="h-10 border-border rounded-xl bg-surface text-sm text-foreground placeholder:text-text-muted focus:border-primary focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary/20"
                disabled={loading}
                aria-label="Mot de passe"
                aria-required="true"
                {...register("password")}
              />
              {errors.password && (
                <p className="text-xs font-medium text-danger">{errors.password.message}</p>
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
              />
            </div>

            <Button
              type="submit"
              className="mt-4 h-12 w-full cursor-pointer font-bold text-white bg-primary hover:bg-primary-hover rounded-xl transition-all shadow-lg shadow-primary/20"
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

          <div className="mt-8 border-t border-border pt-5 text-center text-sm font-medium text-text-secondary">
            Déjà un compte ?{" "}
            <Link href="/login" className="font-semibold text-primary hover:text-primary-hover hover:underline">
              Se connecter
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
