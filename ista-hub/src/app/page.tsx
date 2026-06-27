import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import Image from "next/image";

export const metadata: Metadata = {
  title: "ISTA Hub - Gestion Académique",
  description: "Plateforme moderne de gestion académique de l'ISTA Kasba Tadla (OFPPT). Suivez vos notes, assiduité, emploi du temps et opportunités.",
  openGraph: {
    title: "ISTA Hub - Gestion Académique",
    description: "Plateforme moderne de gestion académique de l'ISTA Kasba Tadla (OFPPT). Découvrez nos formations, clubs, événements et ressources pédagogiques.",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "ISTA Hub" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "ISTA Hub - Gestion Académique",
    description: "Plateforme de gestion académique de l'ISTA Kasba Tadla (OFPPT).",
    images: ["/opengraph-image"],
  },
};
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Accordion } from "@/components/ui/accordion";
import ContactForm from "@/components/ui/contact-form";
import { cn } from "@/lib/utils";
import { Navbar } from "@/components/ui/navbar";
import { HeroSection } from "@/components/sections/hero-section";
import { FeaturesSection } from "@/components/sections/features-section";
import { FilieresSection } from "@/components/sections/filieres-section";
import { CampusSection } from "@/components/sections/campus-section";
import { ChiffresSection } from "@/components/sections/chiffres-section";
import { ActualitesSection } from "@/components/sections/actualites-section";
import { FaqSection } from "@/components/sections/faq-section";
import { ContactSection } from "@/components/sections/contact-section";
import { FooterSection } from "@/components/sections/footer-section";
import {
  GraduationCap,
  Users,
  Layers,
  Calendar,
  Megaphone,
  BookOpen,
  ArrowRight,
  MapPin,
  Clock,
  Mail,
  Phone,
  HelpCircle,
  ChevronRight,
  TrendingUp,
  Compass,
  Sparkles,
  Check,
  Briefcase,
  Star,
  ExternalLink,
} from "lucide-react";

const trainers = [
  {
    name: "Mohamed Bouhlal",
    expertise: "Communication Professionnelle & Anglais Technique",
    module: "Anglais",
    initials: "MB",
    color: "bg-primary/10 text-primary border-primary/20",
  },
  {
    name: "Mohamed Bahaj",
    expertise: "Java, C#, UML & Conception Logicielle",
    module: "Programmation Orientée Objet (POO)",
    initials: "MB",
    color: "bg-info/10 text-info border-info/20",
  },
  {
    name: "Mohamed Khafouri",
    expertise: "HTML, CSS, SQL & Conception de Bases de Données",
    module: "Sites Web Statiques & Bases de Données",
    initials: "MK",
    color: "bg-success/10 text-success border-success/20",
  },
  {
    name: "Siham Rachid",
    expertise: "Développement Web Moderne & Automatisation",
    module: "Python & JavaScript",
    initials: "SR",
    color: "bg-warning/10 text-warning border-warning/20",
  },
];

const events = [
  {
    title: "Séminaire Cloud & DevOps Maroc",
    date: "12 Juin 2026",
    location: "Salle Polyvalente - ISTA Kasba Tadla",
    participants: "200+ Stagiaires",
    time: "09:00 - 16:30",
  },
  {
    title: "Journée de l'Entrepreneuriat Tadla-Azilal",
    date: "18 Juin 2026",
    location: "Grand Amphi",
    participants: "150+ Stagiaires",
    time: "10:00 - 15:00",
  },
  {
    title: "Workshop Intelligence Artificielle",
    date: "25 Juin 2026",
    location: "Salle Informatique A2",
    participants: "60+ Participants",
    time: "14:00 - 18:00",
  },
];

const opportunities: Array<{ type: string; title: string; company: string; location: string; color: "primary" | "info" | "success" | "warning" }> = [
  { type: "Stage", title: "Développeur Full-Stack", company: "Microsoft Maroc", location: "Casablanca", color: "primary" },
  { type: "Emploi", title: "Ingénieur Cloud", company: "OCP Group", location: "Jorf Lasfar", color: "info" },
  { type: "Bourse", title: "Master en IA", company: "Université Mohamed VI", location: "Rabat", color: "success" },
  { type: "Certification", title: "AWS Solutions Architect", company: "AWS Academy", location: "En Ligne", color: "warning" },
];

const testimonials = [
  {
    text: "ISTA Hub a totalement changé ma façon de suivre mon parcours scolaire. Je consulte mes heures de présence et mes notes de contrôles en un instant.",
    name: "Yassine El Amrani",
    role: "Stagiaire DEV, Promotion 2026",
    initials: "YE",
    rating: 5,
  },
  {
    text: "S'inscrire en ligne aux événements de l'ISTA et gérer mon adhésion au club informatique est devenu extrêmement rapide. C'est très pratique !",
    name: "Aicha El Idrissi",
    role: "Stagiaire GE, Promotion 2026",
    initials: "AE",
    rating: 5,
  },
  {
    text: "La plateforme fluidifie nos relations avec l'administration et nos stagiaires. Le suivi d'absences nous fait gagner un temps précieux.",
    name: "M. Karim Bennani",
    role: "Formateur Admin Réseaux",
    initials: "KB",
    rating: 5,
  },
  {
    text: "Les ressources numériques disponibles sur la plateforme m'ont énormément aidé dans mes révisions. Un outil indispensable !",
    name: "Sara Benali",
    role: "Stagiaire ID, Promotion 2026",
    initials: "SB",
    rating: 4,
  },
];

const faqItems = [
  {
    question: "Comment accéder à mon compte ?",
    answer: "Rendez-vous sur la page de connexion et utilisez votre email institutionnel ainsi que le mot de passe qui vous a été communiqué par l'administration. Si vous avez oublié votre mot de passe, cliquez sur 'Mot de passe oublié' pour le réinitialiser.",
  },
  {
    question: "Comment consulter mes notes ?",
    answer: "Connectez-vous à votre compte, puis naviguez vers la section 'Notes' dans le menu principal. Vous y trouverez l'ensemble de vos notes par module, avec les moyennes et les coefficients correspondants.",
  },
  {
    question: "Comment rejoindre un club ?",
    answer: "Accédez à la section 'Clubs' depuis votre tableau de bord. Parcourez la liste des clubs disponibles et cliquez sur 'Rejoindre' pour le club de votre choix. Votre adhésion sera confirmée immédiatement.",
  },
  {
    question: "Comment télécharger les ressources pédagogiques ?",
    answer: "Dans la section 'Médiathèque', vous pouvez rechercher des ressources par catégorie ou mot-clé. Cliquez sur le bouton de téléchargement à côté de la ressource souhaitée pour l'enregistrer sur votre appareil.",
  },
  {
    question: "Comment contacter mon formateur ?",
    answer: "Utilisez la section 'Notifications' pour envoyer un message direct à votre formateur. Vous pouvez également trouver leurs coordonnées dans la rubrique 'Profils' de la plateforme.",
  },
  {
    question: "Comment signaler une absence ?",
    answer: "Dans la section 'Présences', vous pouvez visualiser votre historique d'assiduité. Pour justifier une absence, contactez votre formateur ou l'administration via la plateforme.",
  },
];

export default async function RootPage() {
  const supabase = await createClient();
  const { data: { session } } = await supabase.auth.getSession();
  const isAuthenticated = !!session;

  return (
    <div className="min-h-screen bg-background text-foreground font-sans flex flex-col relative overflow-x-hidden">

      <Navbar isAuthenticated={isAuthenticated} />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 w-full space-y-24 pt-[106px] pb-12 relative z-10" aria-label="Contenu principal">

        {/* HERO */}
        <HeroSection isAuthenticated={isAuthenticated} />

        {/* FEATURES */}
        <FeaturesSection />

        {/* CHIFFRES */}
        <ChiffresSection />

        {/* SERVICES */}
        <section className="space-y-8 pt-12 reveal" aria-label="Services">
          <div className="text-center space-y-2">
            <Badge className="bg-accent/10 text-accent border-accent/25 px-3 py-1 font-bold uppercase tracking-wider text-xs">
              Services en Ligne
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
              Nos Services Académiques Digitaux
            </h2>
            <p className="text-text-secondary text-sm max-w-xl mx-auto font-medium">
              Un ensemble complet d&apos;outils digitaux pour faciliter la gestion administrative et le parcours scolaire.
            </p>
          </div>

          <div className="surface-card p-8 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div className="space-y-6">
              <div className="space-y-2">
                <h3 className="text-2xl font-black text-foreground">Une administration simplifiée, 100% connectée</h3>
                <p className="text-sm text-text-secondary leading-relaxed font-medium">
                  Grâce à ISTA Hub, facilitez l&apos;accès à vos informations sans documents papier ni déplacements.
                </p>
              </div>

              <div className="space-y-3 text-sm text-text-secondary font-medium">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-success/10 flex items-center justify-center text-success shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span>Absences enregistrées en direct par vos formateurs.</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-success/10 flex items-center justify-center text-success shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span>Notes d&apos;examens et coefficients mis à jour par module.</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-success/10 flex items-center justify-center text-success shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span>Calendrier global des examens, deadlines de projets et réunions de clubs.</span>
                </div>
              </div>

              <div className="pt-2">
                <Link href={isAuthenticated ? "/dashboard" : "/login"}>
                  <Button className="font-bold shadow-md shadow-primary/20">
                    Se Connecter au Portail
                  </Button>
                </Link>
              </div>
            </div>

            <div className="relative aspect-video rounded-2xl overflow-hidden shadow-md border border-border bg-background">
              <Image
                src="/Resources.jpeg"
                alt="Services numériques"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent to-transparent" />
            </div>
          </div>
        </section>

        {/* FORMATEURS */}
        <section className="space-y-8 pt-12 reveal" aria-label="Formateurs">
          <div className="text-center space-y-2">
            <Badge className="bg-info/10 text-info border-info/25 px-3 py-1 font-bold uppercase tracking-wider text-xs">
              Corps Professoral
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
              Nos Formateurs Experts
            </h2>
            <p className="text-text-secondary text-sm max-w-xl mx-auto font-medium">
              Une équipe pédagogique qualifiée dédiée à votre réussite professionnelle.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {trainers.map((t, i) => (
              <div key={i} className="surface-card p-6 text-center hover:-translate-y-1 hover:shadow-lg transition-all duration-300 group">
                <div className={cn("w-16 h-16 mx-auto rounded-2xl flex items-center justify-center text-lg font-bold transition-all duration-300 group-hover:scale-110", t.color)}>
                  {t.initials}
                </div>
                <h3 className="text-base font-bold text-foreground mt-4">{t.name}</h3>
                <p className="text-xs text-primary font-semibold mt-1">{t.module}</p>
                <p className="text-xs text-text-secondary mt-2 leading-relaxed">{t.expertise}</p>
                <div className="mt-4 pt-4 border-t border-border">
                  <Button variant="ghost" size="sm" className="text-xs text-text-muted hover:text-primary">
                    <Mail size={12} className="mr-1.5" /> Contacter
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ACTUALITÉS */}
        <ActualitesSection />

        {/* ÉVÉNEMENTS */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-12 items-start reveal" aria-label="Événements">
          <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-24">
            <Badge className="bg-warning/10 text-warning border-warning/25 px-3 py-1 font-bold uppercase tracking-wider text-xs">
              Agenda Académique
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
              Événements à Venir
            </h2>
            <p className="text-text-secondary text-sm font-medium leading-relaxed">
              Consultez le calendrier des séminaires, tournois et ateliers à ne pas manquer.
            </p>
            <div className="pt-4">
              <Link href={isAuthenticated ? "/dashboard" : "/login"}>
                <Button className="font-bold shadow-md shadow-primary/20">
                  Calendrier complet
                </Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-8 space-y-6 relative before:absolute before:inset-y-0 before:left-[19px] before:w-[2px] before:bg-border">
            {events.map((event, index) => {
              const eventImages = ["/Workshops.jpeg", "/Campus%20Life.jpeg", "/Resources.jpeg"];
              return (
                <div key={index} className="flex gap-6 relative group">
                  <div className="w-10 h-10 rounded-full border-4 border-background bg-primary/15 text-primary flex items-center justify-center font-bold z-10 shadow-sm shrink-0 transition-transform group-hover:scale-110">
                    {index + 1}
                  </div>

                  <div className="flex-1 surface-card p-6 hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300 flex gap-5 items-center">
                  <div className="relative w-20 h-20 rounded-xl overflow-hidden shrink-0 shadow-sm">
                      <Image
                        src={eventImages[index]}
                        alt={event.title}
                        fill
                        sizes="80px"
                        quality={75}
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="flex-1">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                        <span className="text-xs font-bold text-primary">{event.date}</span>
                        <Badge variant="secondary" className="text-[10px] font-bold w-fit rounded-lg">
                          {event.time}
                        </Badge>
                      </div>
                      <h3 className="text-base font-bold text-foreground mt-1">
                        {event.title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-4 mt-3 text-xs font-medium text-text-secondary pt-2 border-t border-border/60">
                        <span className="flex items-center gap-1">
                          <MapPin size={13} className="text-text-muted" />
                          {event.location}
                        </span>
                        <span className="flex items-center gap-1">
                          <Users size={13} className="text-text-muted" />
                          {event.participants}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* FILIÈRES */}
        <FilieresSection />

        {/* OPPORTUNITÉS */}
        <section className="space-y-8 pt-12 reveal" aria-label="Opportunités">
          <div className="text-center space-y-2">
            <Badge className="bg-primary/10 text-primary border-primary/25 px-3 py-1 font-bold uppercase tracking-wider text-xs">
              Opportunités
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
              Stages, Emplois & Bourses
            </h2>
            <p className="text-text-secondary text-sm max-w-xl mx-auto font-medium">
              Des opportunités sélectionnées pour booster votre carrière professionnelle.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {opportunities.map((opp, i) => {
              const colorMap = {
                primary: "bg-primary/10 text-primary border-primary/20",
                info: "bg-info/10 text-info border-info/20",
                success: "bg-success/10 text-success border-success/20",
                warning: "bg-warning/10 text-warning border-warning/20",
              };
              return (
                <div key={i} className="surface-card p-6 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 group cursor-pointer">
                  <Badge className={cn("text-[10px] font-bold px-2 py-0.5 rounded-lg mb-3", colorMap[opp.color])}>
                    {opp.type}
                  </Badge>
                  <h3 className="text-base font-bold text-foreground mt-2">{opp.title}</h3>
                  <p className="text-sm font-semibold text-text-secondary mt-1">{opp.company}</p>
                  <div className="flex items-center gap-1 text-xs text-text-muted mt-2">
                    <MapPin size={12} />
                    {opp.location}
                  </div>
                  <div className="mt-4 pt-4 border-t border-border">
                    <Button size="sm" className="w-full text-xs font-bold">
                      Postuler <ExternalLink size={12} className="ml-1.5" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* CAMPUS */}
        <CampusSection />

        {/* TESTIMONIALS */}
        <section className="space-y-8 pt-12 overflow-hidden reveal" aria-label="Témoignages">
          <div className="text-center space-y-2">
            <Badge className="bg-primary/10 text-primary border-primary/25 px-3 py-1 font-bold uppercase tracking-wider text-xs">
              Témoignages
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
              Ce qu&apos;en Disent nos Stagiaires
            </h2>
            <p className="text-text-secondary text-sm max-w-xl mx-auto font-medium">
              Découvrez les retours d&apos;expérience des stagiaires sur la digitalisation de leur scolarité.
            </p>
          </div>

          <div className="relative">
            <div className="flex gap-6 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-none -mx-4 px-4">
              {testimonials.map((t, i) => (
                <div
                  key={i}
                  className="snap-start shrink-0 w-[350px] md:w-[400px] surface-card p-6 hover:-translate-y-1 hover:shadow-lg transition-all duration-300"
                >
                  <div className="flex gap-0.5 mb-4">
                    {Array.from({ length: t.rating }).map((_, j) => (
                      <Star key={j} size={14} className="fill-warning text-warning" />
                    ))}
                  </div>
                  <p className="text-sm text-text-secondary leading-relaxed italic">
                    &ldquo;{t.text}&rdquo;
                  </p>
                  <div className="flex items-center gap-3 pt-4 border-t border-border mt-4">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
                      {t.initials}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-foreground">{t.name}</h4>
                      <span className="text-xs text-text-muted">{t.role}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CAMPUS MAP */}
        <section className="space-y-8 pt-12 reveal" aria-label="Plan du campus">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <Badge className="bg-success/10 text-success border-success/25 px-3 py-1 font-bold uppercase tracking-wider text-xs">
                Infrastructures
              </Badge>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
                Plan Interactif & Accès
              </h2>
              <p className="text-text-secondary text-sm font-medium">
                Découvrez la structure du campus de l&apos;ISTA Kasba Tadla.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-8 relative rounded-3xl overflow-hidden shadow-lg min-h-[320px] group flex flex-col justify-end p-8 text-white">
              <Image
                src="/Campus.jpeg"
                alt="ISTA Kasba Tadla Campus"
                fill
                loading="lazy"
                sizes="(max-width:768px) 100vw, 70vw"
                className="object-cover group-hover:scale-105 transition-transform duration-700"
                quality={75}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent z-10" />
              <div className="relative z-20 space-y-4 max-w-md">
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Plan du Campus</span>
                <h3 className="text-2xl font-black">Visitez notre infrastructure</h3>
                <p className="text-sm text-slate-200">Explorez nos espaces de cours, salles de TP et blocs administratifs.</p>
                <Link href="https://maps.google.com" target="_blank" rel="noopener noreferrer">
                  <Button className="font-bold bg-gradient-to-r from-primary to-accent hover:from-primary-hover hover:to-accent shadow-lg shadow-primary/20 text-white border-none">
                    Voir le Campus
                  </Button>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-4 surface-card p-6 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="p-3 rounded-xl bg-primary/10 text-primary w-fit">
                  <MapPin size={18} />
                </div>
                <div>
                  <h3 className="font-bold text-foreground">ISTA Kasba Tadla</h3>
                  <p className="text-sm text-text-secondary mt-1 leading-relaxed font-medium">
                    Avenue Mohammed V, <br />Kasba Tadla, Maroc.
                  </p>
                </div>
                <div className="border-t border-border pt-3 text-sm space-y-2 font-medium text-text-secondary">
                  <p className="flex items-center gap-2">
                    <Clock size={13} className="text-text-muted" />
                    Lun - Ven : 08:30 - 18:30
                  </p>
                  <p className="flex items-center gap-2">
                    <HelpCircle size={13} className="text-text-muted" />
                    Transport: Grand Taxi / Bus Ligne 2
                  </p>
                </div>
              </div>
              <a href="https://maps.google.com" target="_blank" rel="noopener noreferrer">
                <Button variant="outline" className="w-full text-xs font-bold border-border mt-4">
                  Ouvrir dans Google Maps
                </Button>
              </a>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <FaqSection />

        {/* PARTENAIRES */}
        <section className="space-y-8 pt-12 reveal" aria-label="Partenaires">
          <div className="text-center space-y-2">
            <Badge className="bg-text-muted/10 text-text-secondary border-text-muted/25 px-3 py-1 font-bold uppercase tracking-wider text-xs">
              Partenaires
            </Badge>
            <h3 className="text-sm font-bold uppercase tracking-widest text-text-secondary">
              Nos Partenaires Technologiques & Académiques
            </h3>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-12 opacity-60 hover:opacity-85 transition-opacity duration-300 py-4">
            <span className="font-black text-base sm:text-lg text-text-muted tracking-wider">OFPPT</span>
            <span className="font-black text-base sm:text-lg text-text-muted tracking-wider">Cisco NetAcad</span>
            <span className="font-black text-base sm:text-lg text-text-muted tracking-wider">Microsoft Education</span>
            <span className="font-black text-base sm:text-lg text-text-muted tracking-wider">AWS Academy</span>
            <span className="font-black text-base sm:text-lg text-text-muted tracking-wider">Tadla Digital</span>
          </div>
        </section>

        {/* SOCIAL MEDIA */}
        <section className="space-y-8 pt-12 reveal" aria-label="Réseaux sociaux">
          <div className="text-center space-y-2">
            <Badge className="bg-primary/10 text-primary border-primary/25 px-3 py-1 font-bold uppercase tracking-wider text-xs">
              Réseaux Sociaux
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
              Restez Connectés
            </h2>
            <p className="text-text-secondary text-sm max-w-xl mx-auto font-medium">
              Abonnez-vous à nos canaux officiels pour suivre nos innovations pédagogiques en direct.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { name: "LinkedIn", handle: "@ofppt_officiel", color: "hover:border-[#0A66C2]", href: "#", icon: <svg className="text-[#0A66C2] transition-transform group-hover:scale-110" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg> },
              { name: "YouTube", handle: "OFPPT TV", color: "hover:border-[#FF0000]", href: "#", icon: <svg className="text-[#FF0000] transition-transform group-hover:scale-110" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0 1.94-2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"></path><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"></polygon></svg> },
              { name: "Facebook", handle: "@OFPPT.PageOfficielle", color: "hover:border-[#1877F2]", href: "#", icon: <svg className="text-[#1877F2] transition-transform group-hover:scale-110" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg> },
              { name: "Instagram", handle: "@ofppt.maroc", color: "hover:border-[#E1306C]", href: "#", icon: <svg className="text-[#E1306C] transition-transform group-hover:scale-110" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg> },
            ].map((social, i) => (
              <a
                key={i}
                href={social.href || "#"}
                target="_blank"
                rel="noopener noreferrer"
                className={`surface-card p-6 flex flex-col items-center justify-center text-center hover:-translate-y-1 hover:shadow-lg transition-all duration-300 group ${social.color}`}
              >
                {social.icon}
                <span className="text-sm font-bold text-foreground mt-3">{social.name}</span>
                <span className="text-xs text-text-muted font-bold uppercase tracking-wider mt-1">{social.handle}</span>
              </a>
            ))}
          </div>
        </section>

        {/* CONTACT */}
        <ContactSection />

      </main>

      {/* FOOTER */}
      <FooterSection />
    </div>
  );
}
