import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CountUp } from "@/components/ui/count-up";
import { Accordion } from "@/components/ui/accordion";
import HeroParallax from "@/components/ui/hero-parallax";
import ContactForm from "@/components/ui/contact-form";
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
  ClipboardList,
  Check,
  FileText,
  Briefcase,
  Award,
  Star,
  ExternalLink,
  Search,
  ChevronDown,
} from "lucide-react";

const stats = [
  { label: "Taux d'Assiduité", value: 95.8, suffix: "%", icon: TrendingUp, color: "bg-success/10 text-success border-success/20" },
  { label: "Stagiaires Formés", value: 1250, suffix: "+", icon: Users, color: "bg-primary/10 text-primary border-primary/20" },
  { label: "Formateurs Experts", value: 85, suffix: "+", icon: GraduationCap, color: "bg-info/10 text-info border-info/20" },
  { label: "Filières Proposées", value: 4, suffix: "", icon: BookOpen, color: "bg-warning/10 text-warning border-warning/20" },
  { label: "Événements Annuels", value: 24, suffix: "+", icon: Calendar, color: "bg-danger/10 text-danger border-danger/20" },
  { label: "Groupes de Cours", value: 48, suffix: "", icon: Layers, color: "bg-accent/10 text-accent border-accent/20" },
];

const news = [
  {
    title: "Hackathon National OFPPT 2026",
    date: "04 Juin 2026",
    category: "Innovation",
    desc: "Les stagiaires de l'ISTA Kasba Tadla remportent le premier prix régional pour leur projet d'IA appliqué à l'éducation.",
    badgeColor: "bg-primary/10 text-primary border-primary/20",
  },
  {
    title: "Lancement du Nouveau Portail ISTA Hub",
    date: "28 Mai 2026",
    category: "Digitalisation",
    desc: "Lancement officiel de notre plateforme académique unifiée pour simplifier les échanges entre stagiaires, formateurs et administration.",
    badgeColor: "bg-info/10 text-info border-info/20",
  },
  {
    title: "Prix d'Excellence Académique 2026",
    date: "15 Mai 2026",
    category: "Excellence",
    desc: "Cérémonie annuelle de remise des attestations d'excellence et prix d'honneur aux majors de nos promotions régionales.",
    badgeColor: "bg-success/10 text-success border-success/20",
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

const programs = [
  {
    name: "Développement Digital",
    code: "DEV",
    duration: "2 Ans",
    students: "340 Stagiaires",
    desc: "Maîtrisez le développement full-stack, les bases de données, le cloud computing, et l'ingénierie logicielle moderne.",
    coordinator: "M. Ahmed Alami",
  },
  {
    name: "Infrastructure Digitale",
    code: "ID",
    duration: "2 Ans",
    students: "220 Stagiaires",
    desc: "Spécialisez-vous en administration système, sécurité réseau, déploiement cloud hybride, et cybersécurité avancée.",
    coordinator: "Mme. Fatim-Zahra",
  },
  {
    name: "Administration Réseaux",
    code: "ASR",
    duration: "2 Ans",
    students: "180 Stagiaires",
    desc: "Apprenez à concevoir, déployer, superviser et sécuriser les infrastructures réseaux de nos partenaires locaux.",
    coordinator: "M. Khalid Bennani",
  },
  {
    name: "Gestion des Entreprises",
    code: "GE",
    duration: "2 Ans",
    students: "260 Stagiaires",
    desc: "Formez-vous au management d'entreprise, à la gestion comptable, financière, et aux outils bureautiques digitaux.",
    coordinator: "Mme. Salma Raji",
  },
];

const trainers = [
  {
    name: "M. Ahmed Alami",
    expertise: "Développement Full-Stack & Cloud",
    module: "Développement Digital",
    initials: "AA",
    color: "bg-primary/10 text-primary border-primary/20",
  },
  {
    name: "Mme. Fatim-Zahra",
    expertise: "Administration Système & Réseaux",
    module: "Infrastructure Digitale",
    initials: "FZ",
    color: "bg-info/10 text-info border-info/20",
  },
  {
    name: "M. Khalid Bennani",
    expertise: "Cybersécurité & Cloud Computing",
    module: "Administration Réseaux",
    initials: "KB",
    color: "bg-success/10 text-success border-success/20",
  },
  {
    name: "Mme. Salma Raji",
    expertise: "Management & Comptabilité Digitale",
    module: "Gestion des Entreprises",
    initials: "SR",
    color: "bg-warning/10 text-warning border-warning/20",
  },
];

const opportunities: Array<{ type: string; title: string; company: string; location: string; color: "primary" | "info" | "success" | "warning" }> = [
  { type: "Stage", title: "Développeur Full-Stack", company: "Microsoft Maroc", location: "Casablanca", color: "primary" },
  { type: "Emploi", title: "Ingénieur Cloud", company: "OCP Group", location: "Jorf Lasfar", color: "info" },
  { type: "Bourse", title: "Master en IA", company: "Université Mohamed VI", location: "Rabat", color: "success" },
  { type: "Certification", title: "AWS Solutions Architect", company: "AWS Academy", location: "En Ligne", color: "warning" },
];

const whyChooseUs = [
  {
    icon: Sparkles,
    title: "Gestion Académique Moderne",
    desc: "Accédez instantanément à vos ressources, livres numériques de la médiathèque et planifications d'examens en temps réel.",
  },
  {
    icon: Calendar,
    title: "Emploi du Temps Intelligent",
    desc: "Visualisez votre calendrier de cours, évitez les conflits et recevez des rappels automatiques pour chaque séance.",
  },
  {
    icon: Compass,
    title: "Clubs Étudiants Dynamiques",
    desc: "Rejoignez les clubs académiques et sportifs, participez aux hackathons et collaborez avec d'autres stagiaires.",
  },
  {
    icon: BookOpen,
    title: "Ressources Numériques",
    desc: "Bibliothèque enrichie de supports de cours, sujets d'examens et tutoriels accessibles 24h/24 et 7j/7.",
  },
  {
    icon: Briefcase,
    title: "Opportunités Professionnelles",
    desc: "Découvrez des stages, emplois et bourses adaptés à votre profil et postulez directement depuis la plateforme.",
  },
  {
    icon: Megaphone,
    title: "Communication Centralisée",
    desc: "Notifications en temps réel, messagerie intégrée et actualités du campus pour rester connecté.",
  },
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
      {/* Glow orbs */}
      <div className="fixed top-[-10%] left-[-10%] w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed top-[30%] right-[-20%] w-[600px] h-[600px] bg-accent/5 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed bottom-[-10%] left-[20%] w-[500px] h-[500px] bg-success/5 rounded-full blur-3xl pointer-events-none" />

      {/* Glassmorphism navbar */}
      <header className="sticky top-0 z-50 bg-surface/70 backdrop-blur-xl border-b border-border/30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 font-bold text-xl tracking-tight text-foreground focus-visible:ring-2 focus-visible:ring-primary rounded-lg outline-none" aria-label="ISTA Hub Accueil">
            <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-accent text-white font-extrabold shadow-lg shadow-primary/20">
              IH
            </div>
            <span className="bg-gradient-to-r from-foreground to-text-secondary bg-clip-text text-transparent font-black tracking-wide">
              ISTA Hub
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-text-secondary">
            <a href="#why-us" className="hover:text-primary transition-colors relative after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-[2px] after:bg-primary after:transition-all hover:after:w-full">Avantages</a>
            <a href="#stats" className="hover:text-primary transition-colors relative after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-[2px] after:bg-primary after:transition-all hover:after:w-full">Chiffres</a>
            <a href="#news" className="hover:text-primary transition-colors relative after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-[2px] after:bg-primary after:transition-all hover:after:w-full">Actualités</a>
            <a href="#programs" className="hover:text-primary transition-colors relative after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-[2px] after:bg-primary after:transition-all hover:after:w-full">Filières</a>
            <a href="#campus" className="hover:text-primary transition-colors relative after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-[2px] after:bg-primary after:transition-all hover:after:w-full">Campus</a>
            <a href="#faq" className="hover:text-primary transition-colors relative after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-[2px] after:bg-primary after:transition-all hover:after:w-full">FAQ</a>
            <a href="#contact" className="hover:text-primary transition-colors relative after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-[2px] after:bg-primary after:transition-all hover:after:w-full">Contact</a>
          </nav>

          <div className="flex items-center gap-4">
            <Link href={isAuthenticated ? "/dashboard" : "/login"}>
              <Button size="sm" className="font-bold shadow-md shadow-primary/20">
                {isAuthenticated ? "Accéder au Tableau" : "Se Connecter"}
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 w-full space-y-24 py-12 relative z-10">

        {/* HERO */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center min-h-[calc(100vh-8rem)] pt-6">
          <div className="lg:col-span-7 space-y-6">
            <Badge className="bg-primary/10 text-primary border-primary/25 px-3 py-1 font-bold uppercase tracking-wider text-xs">
              Plateforme Académique de l'ISTA Kasba Tadla
            </Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-black text-foreground leading-[1.05] tracking-tight">
              ISTA HUB <br />
              <span className="bg-gradient-to-r from-cyan-400 via-primary to-indigo-600 bg-clip-text text-transparent bg-[length:200%_auto] animate-[gradientShift_4s_ease_infinite]">
                Écosystème Académique Digital
              </span>
            </h1>
            <p className="text-text-secondary text-base sm:text-lg lg:text-xl font-medium leading-relaxed max-w-2xl">
              Le portail de référence pour les stagiaires de l'ISTA Kasba Tadla. Consultez vos absences, vos notes, votre emploi du temps, participez aux activités de clubs et restez connecté avec vos formateurs en toute simplicité.
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-4 pt-2">
              <Link href={isAuthenticated ? "/dashboard" : "/login"} className="w-full sm:w-auto">
                <Button size="lg" className="w-full font-bold shadow-lg shadow-primary/30 active:scale-[0.98] transition-transform text-base px-8">
                  Démarrer la Session <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <a href="#programs" className="w-full sm:w-auto">
                <Button size="lg" variant="outline" className="w-full font-semibold border-border text-base px-8 active:scale-[0.98] transition-transform">
                  Découvrir les Filières
                </Button>
              </a>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-8 border-t border-border/50">
              <div className="space-y-1">
                <span className="text-xs text-text-muted font-bold uppercase tracking-wider">Assiduité</span>
                <p className="text-2xl font-black text-foreground flex items-center gap-1">
                  <CountUp end={95.8} suffix="%" decimals={1} /> <TrendingUp size={16} className="text-success" />
                </p>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-text-muted font-bold uppercase tracking-wider">Filières</span>
                <p className="text-2xl font-black text-foreground"><CountUp end={4} /> Spécialités</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-text-muted font-bold uppercase tracking-wider">Formateurs</span>
                <p className="text-2xl font-black text-foreground"><CountUp end={85} /> Experts</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-text-muted font-bold uppercase tracking-wider">Cloud</span>
                <p className="text-2xl font-black text-foreground"><CountUp end={100} suffix="%" /> Connecté</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 relative flex justify-center items-center">
            <div className="relative group">
              <div className="absolute -inset-4 bg-gradient-to-r from-primary/20 via-accent/20 to-primary/20 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <HeroParallax
                src="/Campus.jpeg"
                alt="ISTA Kasba Tadla Campus Hero"
                badgeText="Portail Académique"
                subTitle="Établissement"
                title="ISTA Kasba Tadla"
                description="Un environnement moderne propice à l'apprentissage et au développement des compétences."
              />
            </div>
          </div>
        </section>

        {/* WHY CHOOSE US */}
        <section id="why-us" className="space-y-8 pt-12">
          <div className="text-center space-y-2">
            <Badge className="bg-primary/10 text-primary border-primary/25 px-3 py-1 font-bold uppercase tracking-wider text-xs">
              Avantages
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
              Pourquoi Choisir ISTA Hub ?
            </h2>
            <p className="text-text-secondary text-sm max-w-xl mx-auto font-medium">
              Une plateforme académique intégrée conçue pour moderniser le suivi pédagogique des stagiaires.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {whyChooseUs.map((item, i) => {
              const Icon = item.icon;
              return (
                <div
                  key={i}
                  className="group surface-card p-6 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 cursor-default"
                >
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 group-hover:bg-primary group-hover:text-white transition-all duration-300">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-foreground mt-4">{item.title}</h3>
                  <p className="text-sm text-text-secondary mt-2 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* ANIMATED STATISTICS */}
        <section id="stats" className="space-y-8 pt-12 select-none">
          <div className="text-center space-y-2">
            <Badge className="bg-info/10 text-info border-info/25 px-3 py-1 font-bold uppercase tracking-wider text-xs">
              Métriques Institutionnelles
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
              L'Établissement en Chiffres
            </h2>
            <p className="text-text-secondary text-sm max-w-xl mx-auto font-medium">
              Aperçu en temps réel des statistiques clés de l'institut de formation professionnelle.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div
                  key={index}
                  className="bg-surface/80 border border-border/55 rounded-[22px] p-5 flex flex-col items-center justify-center text-center shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 hover:border-border group"
                >
                  <div className={cn("p-3 rounded-2xl border transition-all duration-300 group-hover:scale-110", stat.color)}>
                    <Icon size={20} />
                  </div>
                  <h4 className="text-2xl font-black text-foreground mt-4 tracking-tight">
                    <CountUp end={stat.value} suffix={stat.suffix} decimals={stat.suffix === "%" ? 1 : 0} />
                  </h4>
                  <p className="text-[10px] font-bold text-text-secondary uppercase tracking-widest mt-1 text-center">
                    {stat.label}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* SERVICES SECTION */}
        <section className="space-y-8 pt-12">
          <div className="text-center space-y-2">
            <Badge className="bg-accent/10 text-accent border-accent/25 px-3 py-1 font-bold uppercase tracking-wider text-xs">
              Services en Ligne
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
              Nos Services Académiques Digitaux
            </h2>
            <p className="text-text-secondary text-sm max-w-xl mx-auto font-medium">
              Un ensemble complet d'outils digitaux pour faciliter la gestion administrative et le parcours scolaire.
            </p>
          </div>

          <div className="surface-card p-8 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div className="space-y-6">
              <div className="space-y-2">
                <h3 className="text-2xl font-black text-foreground">Une administration simplifiée, 100% connectée</h3>
                <p className="text-sm text-text-secondary leading-relaxed font-medium">
                  Grâce à ISTA Hub, facilitez l'accès à vos informations sans documents papier ni déplacements.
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
                  <span>Notes d'examens et coefficients mis à jour par module.</span>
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
        <section className="space-y-8 pt-12">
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
        <section id="news" className="space-y-8 pt-12">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div className="space-y-2">
              <Badge className="bg-success/10 text-success border-success/25 px-3 py-1 font-bold uppercase tracking-wider text-xs">
                Actualités
              </Badge>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
                Vie de Campus & Annonces
              </h2>
              <p className="text-text-secondary text-sm font-medium">
                Suivez les derniers événements et communiqués officiels de l'établissement.
              </p>
            </div>
            <a href="#contact">
              <Button variant="outline" className="font-semibold border-border">
                S'abonner aux alertes
              </Button>
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {news.map((item, index) => {
              const newsImages = ["/Workshops.jpeg", "/Campus Life.jpeg", "/Resources.jpeg"];
              return (
                <div
                  key={index}
                  className="surface-card overflow-hidden hover:-translate-y-1 hover:shadow-lg transition-all duration-300 flex flex-col group"
                >
                  <div className="relative h-40 w-full overflow-hidden">
                    <Image
                      src={newsImages[index]}
                      alt={item.title}
                      fill
                      sizes="(max-width:768px) 100vw, (max-width:1200px) 50vw, 33vw"
                      quality={75}
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-center gap-2 mb-4">
                        <Badge className={cn("px-2.5 py-0.5 text-[10px] font-bold uppercase rounded-lg border", item.badgeColor)}>
                          {item.category}
                        </Badge>
                        <span className="text-[10px] font-semibold text-text-muted">{item.date}</span>
                      </div>
                      <h3 className="text-base font-bold text-foreground line-clamp-1 group-hover:text-primary transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-sm text-text-secondary mt-2 leading-relaxed line-clamp-3 font-medium">
                        {item.desc}
                      </p>
                    </div>
                    <div className="pt-4 border-t border-border mt-4 flex items-center text-xs font-bold text-primary cursor-pointer select-none">
                      Lire la suite <ChevronRight size={14} className="ml-1 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ÉVÉNEMENTS */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-12 items-start">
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
              const eventImages = ["/Workshops.jpeg", "/Campus Life.jpeg", "/Resources.jpeg"];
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

        {/* OPPORTUNITÉS */}
        <section className="space-y-8 pt-12">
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

        {/* CAMPUS GALLERY */}
        <section id="campus" className="space-y-8 pt-12">
          <div className="text-center space-y-2">
            <Badge className="bg-success/10 text-success border-success/25 px-3 py-1 font-bold uppercase tracking-wider text-xs">
              Galerie Campus
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
              Immersion dans la Vie de Campus
            </h2>
            <p className="text-text-secondary text-sm max-w-xl mx-auto font-medium">
              Découvrez nos infrastructures de formation professionnelle, laboratoires et activités étudiantes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="relative overflow-hidden rounded-3xl shadow-lg h-72 md:h-96 group">
              <Image
                src="/Campus.jpeg"
                alt="Campus ISTA Kasba Tadla"
                fill
                sizes="(max-width:768px) 100vw, 50vw"
                quality={80}
                className="object-cover group-hover:scale-110 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent z-10" />
              <div className="absolute inset-0 z-20 flex flex-col justify-end p-6 text-white">
                <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-primary">Infrastructures</span>
                <h4 className="text-xl font-bold mt-1">Le Campus</h4>
                <p className="text-sm text-slate-300 mt-1">Des locaux spacieux adaptés pour favoriser l'apprentissage.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6">
              <div className="relative overflow-hidden rounded-3xl shadow-lg h-36 group">
                <Image
                  src="/Campus Life.jpeg"
                  alt="Vie étudiante"
                  fill
                  sizes="(max-width:768px) 100vw, 50vw"
                  quality={75}
                  className="object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent z-10" />
                <div className="absolute inset-0 z-20 flex flex-col justify-end p-5 text-white">
                  <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-accent">Vie Étudiante</span>
                  <h4 className="text-lg font-bold mt-0.5">Student Life</h4>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div className="relative overflow-hidden rounded-3xl shadow-lg h-36 group">
                  <Image
                    src="/Workshops.jpeg"
                    alt="Workshops"
                    fill
                    sizes="(max-width:768px) 50vw, 25vw"
                    quality={75}
                    className="object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent z-10" />
                  <div className="absolute inset-0 z-20 flex flex-col justify-end p-4 text-white">
                    <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-warning">Pratique</span>
                    <h4 className="text-sm font-bold mt-0.5">Workshops</h4>
                  </div>
                </div>
                <div className="relative overflow-hidden rounded-3xl shadow-lg h-36 group">
                  <Image
                    src="/Resources.jpeg"
                    alt="Ressources"
                    fill
                    sizes="(max-width:768px) 50vw, 25vw"
                    quality={75}
                    className="object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent z-10" />
                  <div className="absolute inset-0 z-20 flex flex-col justify-end p-4 text-white">
                    <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-success">Médiathèque</span>
                    <h4 className="text-sm font-bold mt-0.5">Resources</h4>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FILIÈRES */}
        <section id="programs" className="space-y-8 pt-12">
          <div className="text-center space-y-2">
            <Badge className="bg-info/10 text-info border-info/25 px-3 py-1 font-bold uppercase tracking-wider text-xs">
              Offre de Formation
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
              Nos Filières Principales
            </h2>
            <p className="text-text-secondary text-sm max-w-xl mx-auto font-medium">
              Des programmes de formation professionnelle ciblés pour s'insérer dans l'économie digitale.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {programs.map((prog, index) => {
              const progImages: Record<string, string> = {
                DEV: "/Resources.jpeg",
                ID: "/Campus.jpeg",
                ASR: "/Workshops.jpeg",
                GE: "/Campus Life.jpeg",
              };
              const imgUrl = progImages[prog.code] || "/Campus.jpeg";
              return (
                <div
                  key={index}
                  className="surface-card overflow-hidden hover:-translate-y-1 hover:shadow-lg transition-all duration-300 flex flex-col group"
                >
                  <div className="relative h-32 w-full">
                    <Image
                      src={imgUrl}
                      alt={prog.name}
                      fill
                      loading="lazy"
                      sizes="(max-width:768px) 100vw, (max-width:1200px) 50vw, 33vw"
                      quality={75}
                      className="object-cover rounded-t-2xl"
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-4 mb-3">
                        <span className="text-xs font-bold text-primary uppercase">[{prog.code}]</span>
                        <Badge variant="secondary" className="font-bold text-[10px] py-0 px-2 rounded-lg">
                          {prog.duration}
                        </Badge>
                      </div>
                      <h3 className="text-lg font-bold text-foreground">{prog.name}</h3>
                      <p className="text-sm text-text-secondary mt-2 font-medium leading-relaxed">
                        {prog.desc}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-4 pt-4 mt-6 border-t border-border/60 text-xs font-semibold text-text-muted">
                      <span>Coord: {prog.coordinator}</span>
                      <span className="text-primary flex items-center font-bold">{prog.students}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* TESTIMONIALS CAROUSEL */}
        <section className="space-y-8 pt-12 overflow-hidden">
          <div className="text-center space-y-2">
            <Badge className="bg-primary/10 text-primary border-primary/25 px-3 py-1 font-bold uppercase tracking-wider text-xs">
              Témoignages
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
              Ce qu'en Disent nos Stagiaires
            </h2>
            <p className="text-text-secondary text-sm max-w-xl mx-auto font-medium">
              Découvrez les retours d'expérience des stagiaires sur la digitalisation de leur scolarité.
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
        <section className="space-y-8 pt-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <Badge className="bg-success/10 text-success border-success/25 px-3 py-1 font-bold uppercase tracking-wider text-xs">
                Infrastructures
              </Badge>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
                Plan Interactif & Accès
              </h2>
              <p className="text-text-secondary text-sm font-medium">
                Découvrez la structure du campus de l'ISTA Kasba Tadla.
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
                quality={80}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent z-10" />
              <div className="relative z-20 space-y-4 max-w-md">
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Plan du Campus</span>
                <h3 className="text-2xl font-black">Visitez notre infrastructure</h3>
                <p className="text-sm text-slate-200">Explorez nos espaces de cours, salles de TP et blocs administratifs.</p>
                <Button className="font-bold bg-gradient-to-r from-primary to-accent hover:from-primary-hover hover:to-accent shadow-lg shadow-primary/20 text-white border-none">
                  Voir le Campus
                </Button>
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
        <section id="faq" className="space-y-8 pt-12">
          <div className="text-center space-y-2">
            <Badge className="bg-primary/10 text-primary border-primary/25 px-3 py-1 font-bold uppercase tracking-wider text-xs">
              FAQ
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
              Questions Fréquentes
            </h2>
            <p className="text-text-secondary text-sm max-w-xl mx-auto font-medium">
              Tout ce que vous devez savoir sur la plateforme ISTA Hub.
            </p>
          </div>

          <div className="max-w-3xl mx-auto">
            <Accordion items={faqItems} />
          </div>
        </section>

        {/* PARTNERS */}
        <section className="space-y-8 pt-12">
          <div className="text-center space-y-2">
            <Badge className="bg-text-muted/10 text-text-secondary border-text-muted/25 px-3 py-1 font-bold uppercase tracking-wider text-xs">
              Partenaires
            </Badge>
            <h3 className="text-sm font-bold uppercase tracking-widest text-text-secondary">
              Nos Partenaires Technologiques & Académiques
            </h3>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-12 opacity-60 hover:opacity-85 transition-opacity duration-300 py-4">
            <span className="font-black text-lg text-text-muted tracking-wider">OFPPT</span>
            <span className="font-black text-lg text-text-muted tracking-wider">Cisco NetAcad</span>
            <span className="font-black text-lg text-text-muted tracking-wider">Microsoft Education</span>
            <span className="font-black text-lg text-text-muted tracking-wider">AWS Academy</span>
            <span className="font-black text-lg text-text-muted tracking-wider">Tadla Digital</span>
          </div>
        </section>

        {/* SOCIAL MEDIA */}
        <section className="space-y-8 pt-12">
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
              { name: "LinkedIn", handle: "@ofppt_officiel", color: "hover:border-[#0A66C2]", icon: <svg className="text-[#0A66C2] transition-transform group-hover:scale-110" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg> },
              { name: "YouTube", handle: "OFPPT TV", color: "hover:border-[#FF0000]", icon: <svg className="text-[#FF0000] transition-transform group-hover:scale-110" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0 1.94-2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"></path><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"></polygon></svg> },
              { name: "Facebook", handle: "@OFPPT.PageOfficielle", color: "hover:border-[#1877F2]", icon: <svg className="text-[#1877F2] transition-transform group-hover:scale-110" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg> },
              { name: "Instagram", handle: "@ofppt.maroc", color: "hover:border-[#E1306C]", icon: <svg className="text-[#E1306C] transition-transform group-hover:scale-110" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg> },
            ].map((social, i) => (
              <a
                key={i}
                href="#"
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
        <section id="contact" className="surface-card p-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <Badge className="bg-primary/10 text-primary border-primary/25 px-3 py-1 font-bold uppercase tracking-wider text-xs w-fit">
                Support & Contact
              </Badge>
              <h2 className="text-3xl font-bold text-foreground tracking-tight">
                Besoin de Renseignements ?
              </h2>
              <p className="text-text-secondary text-sm leading-relaxed font-medium">
                Notre secrétariat et nos équipes d'assistance sont disponibles pour répondre à toutes vos questions.
              </p>
              <div className="space-y-4 pt-2 font-medium text-text-secondary">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
                    <Phone size={15} />
                  </div>
                  <span className="text-sm">+212 5 23 48 20 20</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
                    <Mail size={15} />
                  </div>
                  <span className="text-sm">contact.kasbatadla@ofppt.ma</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
                    <Clock size={15} />
                  </div>
                  <span className="text-sm">Lun - Ven : 08:30 - 16:30</span>
                </div>
              </div>
            </div>
            <div className="surface-card p-6 border-border border">
              <h4 className="font-bold text-foreground mb-4">Envoyer un message rapide</h4>
              <ContactForm />
            </div>
          </div>
        </section>
      </main>

      {/* PROFESSIONAL FOOTER */}
      <footer className="border-t border-border/60 mt-24 bg-surface/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent text-white flex items-center justify-center font-bold text-sm">IH</div>
              <span className="font-bold text-lg text-foreground">ISTA Hub</span>
            </div>
            <p className="text-sm text-text-secondary leading-relaxed">
              Plateforme académique de l'ISTA Kasba Tadla. Digitalisons ensemble l'avenir de la formation professionnelle au Maroc.
            </p>
            <div className="flex gap-3">
              {["LinkedIn", "YouTube", "Facebook", "Instagram"].map((s) => (
                <a key={s} href="#" className="w-9 h-9 rounded-lg bg-surface-elevated border border-border flex items-center justify-center text-text-muted hover:text-primary hover:border-primary transition-all" aria-label={s}>
                  <span className="text-xs font-bold">{s[0]}</span>
                </a>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="text-sm font-bold text-foreground">Navigation</h4>
            <ul className="space-y-3 text-sm text-text-secondary">
              {["Accueil", "Statistiques", "Actualités", "Filières", "Campus", "FAQ", "Contact"].map((item) => (
                <li key={item}>
                  <a href="#" className="hover:text-primary transition-colors">{item}</a>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className="text-sm font-bold text-foreground">Filières</h4>
            <ul className="space-y-3 text-sm text-text-secondary">
              {programs.map((p) => (
                <li key={p.code}>
                  <a href="#programs" className="hover:text-primary transition-colors">{p.name}</a>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className="text-sm font-bold text-foreground">Contact</h4>
            <ul className="space-y-3 text-sm text-text-secondary">
              <li className="flex items-center gap-2">
                <MapPin size={14} className="shrink-0 text-text-muted" />
                Avenue Mohammed V, Kasba Tadla
              </li>
              <li className="flex items-center gap-2">
                <Mail size={14} className="shrink-0 text-text-muted" />
                contact.kasbatadla@ofppt.ma
              </li>
              <li className="flex items-center gap-2">
                <Phone size={14} className="shrink-0 text-text-muted" />
                +212 5 23 48 20 20
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border/60 py-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-medium text-text-secondary">
            <div className="flex items-center gap-2">
              <span className="text-foreground font-bold tracking-wide">ISTA Hub</span>
              <span className="text-text-muted">|</span>
              <span>OFPPT Kasba Tadla {new Date().getFullYear()}</span>
            </div>
            <div className="flex gap-6">
              <a href="#" className="hover:text-primary transition-colors">Politique de Confidentialité</a>
              <a href="#" className="hover:text-primary transition-colors">Conditions d'Utilisation</a>
              <a href="#contact" className="hover:text-primary transition-colors">Support Académique</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

const cn = (...classes: (string | boolean | undefined | null)[]) => classes.filter(Boolean).join(" ");
