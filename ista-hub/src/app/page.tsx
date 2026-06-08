import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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
} from "lucide-react";

export default async function RootPage() {
  const supabase = await createClient();
  const { data: { session } } = await supabase.auth.getSession();
  const isAuthenticated = !!session;

  const stats = [
    { label: "Stagiaires Actifs", value: "1,250+", icon: GraduationCap, color: "text-sky-500 bg-sky-500/10 border-sky-400/20" },
    { label: "Formateurs Experts", value: "85+", icon: Users, color: "text-indigo-500 bg-indigo-500/10 border-indigo-400/20" },
    { label: "Programmes Agréés", value: "14", icon: BookOpen, color: "text-emerald-500 bg-emerald-500/10 border-emerald-400/20" },
    { label: "Groupes de Cours", value: "48", icon: Layers, color: "text-amber-500 bg-amber-500/10 border-amber-400/20" },
    { label: "Événements Annuels", value: "24", icon: Calendar, color: "text-rose-500 bg-rose-500/10 border-rose-400/20" },
    { label: "Annonces Publiques", value: "120+", icon: Megaphone, color: "text-violet-500 bg-violet-500/10 border-violet-400/20" },
  ];

  const news = [
    {
      title: "Hackathon National OFPPT 2026",
      date: "04 Juin 2026",
      category: "Innovation",
      desc: "Nos stagiaires en Développement Digital remportent le premier prix pour leur projet d'IA solidaire.",
      badgeColor: "bg-sky-500/10 text-sky-500 border-sky-400/20",
    },
    {
      title: "Innovation Challenge: ISTA Hub",
      date: "28 Mai 2026",
      category: "Technologie",
      desc: "Lancement officiel du nouveau portail académique pour simplifier les échanges étudiants-administration.",
      badgeColor: "bg-indigo-500/10 text-indigo-500 border-indigo-400/20",
    },
    {
      title: "Prix d'Excellence Académique",
      date: "15 Mai 2026",
      category: "Excellence",
      desc: "Cérémonie annuelle de remise des diplômes et médailles d'honneur aux majors de promotion.",
      badgeColor: "bg-emerald-500/10 text-emerald-500 border-emerald-400/20",
    },
  ];

  const events = [
    {
      title: "Conférence Cloud & DevOps Maroc",
      date: "12 Juin 2026",
      location: "Grand Amphithéâtre",
      participants: "250+ Participants",
      time: "09:00 - 16:30",
    },
    {
      title: "Journée de l'Entrepreneuriat Digital",
      date: "18 Juin 2026",
      location: "Laboratoire d'Innovation",
      participants: "120+ Stagiaires",
      time: "10:00 - 15:00",
    },
    {
      title: "Workshop IA Générative",
      date: "25 Juin 2026",
      location: "Salle Informatique B3",
      participants: "80+ Stagiaires",
      time: "14:00 - 18:00",
    },
  ];

  const programs = [
    {
      name: "Développement Digital",
      code: "DEV",
      duration: "2 Ans",
      students: "340 Stagiaires",
      desc: "Maîtrisez le développement full-stack, le cloud computing, et l'ingénierie logicielle moderne.",
      coordinator: "M. Ahmed Alami",
    },
    {
      name: "Infrastructure Digitale",
      code: "ID",
      duration: "2 Ans",
      students: "220 Stagiaires",
      desc: "Spécialisez-vous en administration système, sécurité des réseaux, cloud hybride, et cybersécurité.",
      coordinator: "Mme. Fatim-Zahra",
    },
    {
      name: "Administration Réseaux",
      code: "ASR",
      duration: "2 Ans",
      students: "180 Stagiaires",
      desc: "Concevez, déployez et administrez les architectures réseaux d'entreprises physiques et virtuelles.",
      coordinator: "M. Khalid Bennani",
    },
    {
      name: "Gestion des Entreprises",
      code: "GE",
      duration: "2 Ans",
      students: "260 Stagiaires",
      desc: "Formez-vous au management moderne, à la comptabilité d'entreprise, et aux outils de gestion digitale.",
      coordinator: "Mme. Salma Raji",
    },
  ];

  return (
    <div className="min-h-screen premium-bg text-slate-900 font-sans flex flex-col relative overflow-hidden">
      {/* Glow Blur circles behind landing page */}
      <div className="absolute top-0 left-[-200px] w-[600px] h-[600px] bg-sky-300/20 dark:bg-sky-500/10 rounded-full glow-blur-circle pointer-events-none" />
      <div className="absolute top-[25%] right-[-300px] w-[700px] h-[700px] bg-indigo-300/10 dark:bg-indigo-500/5 rounded-full glow-blur-circle pointer-events-none" />
      <div className="absolute bottom-[20%] left-[-200px] w-[600px] h-[600px] bg-emerald-300/10 dark:bg-emerald-500/5 rounded-full glow-blur-circle pointer-events-none" />

      {/* Sticky frosted glass header navbar */}
      <header className="sticky top-0 z-50 bg-white/70 dark:bg-slate-950/75 backdrop-blur-md border-b border-slate-200/50 dark:border-slate-900/60 shadow-[0_4px_30px_rgba(0,0,0,0.01)] transition-all duration-300">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 font-bold text-xl tracking-tight text-slate-900 dark:text-white">
            <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-400 to-indigo-500 text-white font-extrabold shadow-md shadow-sky-500/20 border border-white/20">
              IH
            </div>
            <span className="bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-350 bg-clip-text text-transparent font-black tracking-wide">
              ISTA Hub
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600 dark:text-slate-300">
            <a href="#stats" className="hover:text-sky-500 transition-colors">Statistiques</a>
            <a href="#news" className="hover:text-sky-500 transition-colors">Actualités</a>
            <a href="#events" className="hover:text-sky-500 transition-colors">Agenda</a>
            <a href="#programs" className="hover:text-sky-500 transition-colors">Programmes</a>
            <a href="#campus" className="hover:text-sky-500 transition-colors">Campus</a>
            <a href="#contact" className="hover:text-sky-500 transition-colors">Contact</a>
          </nav>

          <div className="flex items-center gap-4">
            <Link href={isAuthenticated ? "/dashboard" : "/login"}>
              <Button size="sm" className="font-bold cursor-pointer">
                {isAuthenticated ? "Accéder au Tableau" : "Se Connecter"}
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main content viewports */}
      <main className="flex-1 max-w-7xl mx-auto px-6 w-full space-y-24 py-12 relative z-10">
        
        {/* SECTION 1 - HERO */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center min-h-[calc(100vh-10rem)] pt-6">
          <div className="lg:col-span-7 space-y-6 animate-fade-in-up">
            <Badge className="bg-sky-400/10 text-sky-650 dark:text-sky-400 border-sky-400/25 px-3 py-1 font-bold uppercase tracking-wider text-xs">
              Plateforme Académique Officielle
            </Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-950 dark:text-white leading-[1.1] tracking-tight">
              ISTA HUB <br />
              <span className="bg-gradient-to-r from-sky-400 via-light-blue to-indigo-500 bg-clip-text text-transparent">
                Ecosystème Digital Innovant
              </span>
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-lg sm:text-xl font-medium leading-relaxed max-w-2xl">
              Un portail moderne et sécurisé conçu pour les établissements de l&apos;OFPPT. Gérez vos stagiaires, planifiez vos programmes académiques, publiez vos actualités et pilotez votre campus en temps réel.
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-4 pt-2">
              <Link href={isAuthenticated ? "/dashboard" : "/login"} className="w-full sm:w-auto">
                <Button size="lg" className="w-full font-bold shadow-lg shadow-sky-400/20 active:scale-95 transition-transform">
                  Démarrer la Session <ArrowRight className="ml-2 w-4.5 h-4.5" />
                </Button>
              </Link>
              <a href="#programs" className="w-full sm:w-auto">
                <Button size="lg" variant="outline" className="w-full font-semibold border-slate-200 hover:border-slate-350 dark:border-slate-800 active:scale-95 transition-transform">
                  Découvrir les Filières
                </Button>
              </a>
            </div>

            {/* Glassmorphism floating metrics summary */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-8 border-t border-slate-200/50 dark:border-slate-850">
              <div className="space-y-1">
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Taux de Réussite</span>
                <p className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-1">
                  94.2% <TrendingUp size={16} className="text-emerald-500" />
                </p>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Filières Actives</span>
                <p className="text-2xl font-black text-slate-900 dark:text-white">14 Spécialités</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Formateurs</span>
                <p className="text-2xl font-black text-slate-900 dark:text-white">85 Experts</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Campus Connecté</span>
                <p className="text-2xl font-black text-slate-900 dark:text-white">100% Cloud</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 relative flex justify-center items-center">
            {/* Custom Modern Visual SVG Graphic (Premium tech campus illustration) */}
            <div className="w-full max-w-[450px] aspect-square rounded-[36px] bg-gradient-to-tr from-sky-400/20 to-indigo-500/20 border border-white/30 dark:border-slate-800 shadow-2xl relative overflow-hidden p-6 flex flex-col justify-between backdrop-blur-md group hover:scale-[1.01] transition-transform duration-500">
              <div className="absolute inset-0 bg-gradient-to-br from-sky-400/10 via-transparent to-indigo-500/10" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-sky-400/20 rounded-full blur-3xl group-hover:scale-125 transition-transform duration-700" />
              
              <div className="flex justify-between items-start z-10">
                <Badge className="bg-white/90 text-[#0369A1] font-extrabold shadow-sm border border-white/50 select-none">
                  Nouveau Portail 2026
                </Badge>
                <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white">
                  <Compass size={16} className="animate-spin-slow" />
                </div>
              </div>

              {/* Central Premium SVG vector illustration */}
              <div className="flex-1 flex justify-center items-center py-6 z-10">
                <svg viewBox="0 0 200 200" className="w-48 h-48 drop-shadow-xl">
                  <defs>
                    <linearGradient id="svgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#38BDF8" />
                      <stop offset="100%" stopColor="#6366F1" />
                    </linearGradient>
                  </defs>
                  {/* Outer glowing orbital ring */}
                  <circle cx="100" cy="100" r="80" fill="none" stroke="url(#svgGrad)" strokeWidth="1.5" strokeDasharray="5,10" className="animate-spin-slow" />
                  <circle cx="100" cy="100" r="65" fill="none" stroke="url(#svgGrad)" strokeWidth="3" opacity="0.3" />
                  {/* Central structural graphics */}
                  <polygon points="100,45 150,75 150,135 100,165 50,135 50,75" fill="url(#svgGrad)" opacity="0.1" />
                  <path d="M100 45 L150 75 L150 135 L100 165 L50 135 L50 75 Z" fill="none" stroke="url(#svgGrad)" strokeWidth="2.5" />
                  {/* Core nodes */}
                  <circle cx="100" cy="45" r="5" fill="#38BDF8" />
                  <circle cx="150" cy="75" r="5" fill="#6366F1" />
                  <circle cx="150" cy="135" r="5" fill="#38BDF8" />
                  <circle cx="100" cy="165" r="5" fill="#6366F1" />
                  <circle cx="50" cy="135" r="5" fill="#38BDF8" />
                  <circle cx="50" cy="75" r="5" fill="#6366F1" />
                  {/* Central icon glyph representing academy */}
                  <path d="M100 70 L135 90 L100 110 L65 90 Z" fill="url(#svgGrad)" opacity="0.8" />
                  <path d="M75 100 L75 125 L100 135 L125 125 L125 100" fill="none" stroke="url(#svgGrad)" strokeWidth="2" />
                  <line x1="100" y1="110" x2="100" y2="135" stroke="url(#svgGrad)" strokeWidth="1.5" />
                </svg>
              </div>

              {/* Visual Stats widgets layered on bottom */}
              <div className="z-10 bg-white/70 dark:bg-slate-900/60 backdrop-blur-sm p-4 rounded-2xl border border-white/40 dark:border-slate-800/80 shadow-md">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-400">Activités du Réseau</span>
                  <span className="text-emerald-500 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                    En Ligne
                  </span>
                </div>
                <div className="w-full bg-slate-200/50 dark:bg-slate-800/80 h-1.5 rounded-full overflow-hidden mt-2">
                  <div className="bg-gradient-to-r from-sky-400 to-indigo-500 h-full rounded-full w-[78%] animate-pulse" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2 - PLATFORM STATISTICS */}
        <section id="stats" className="space-y-8 pt-12 select-none">
          <div className="text-center space-y-2">
            <Badge className="bg-indigo-400/10 text-indigo-650 dark:text-indigo-400 border-indigo-400/25 px-3 py-1 font-bold uppercase tracking-wider text-xs">
              Métrique Institutionnelles
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              L&apos;Établissement en Chiffres
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm max-w-xl mx-auto font-medium">
              Aperçu en temps réel des statistiques clés de l&apos;institut de formation professionnelle.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div
                  key={index}
                  className="bg-white/80 dark:bg-slate-900/80 border border-slate-200/55 dark:border-slate-850 rounded-[22px] p-5 flex flex-col items-center justify-center text-center shadow-[0_4px_20px_rgba(0,0,0,0.01)] hover:shadow-lg transition-all duration-300 hover:-translate-y-1 hover:border-slate-350 dark:hover:border-slate-750 group"
                >
                  <div className={cn("p-3 rounded-2xl border transition-all duration-300 group-hover:scale-110", stat.color)}>
                    <Icon size={20} />
                  </div>
                  <h4 className="text-2xl font-black text-slate-900 dark:text-white mt-4 tracking-tight">
                    {stat.value}
                  </h4>
                  <p className="text-[10px] font-bold text-slate-450 uppercase tracking-widest mt-1">
                    {stat.label}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* SECTION 3 - CAMPUS NEWS */}
        <section id="news" className="space-y-8 pt-12">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div className="space-y-2">
              <Badge className="bg-emerald-400/10 text-emerald-650 dark:text-emerald-400 border-emerald-400/25 px-3 py-1 font-bold uppercase tracking-wider text-xs">
                Actualités
              </Badge>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Vie de Campus & Annonces
              </h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">
                Suivez les derniers événements et communiqués officiels de l&apos;établissement.
              </p>
            </div>
            <a href="#contact">
              <Button variant="outline" className="font-semibold border-slate-200 dark:border-slate-850 select-none">
                S&apos;abonner aux alertes
              </Button>
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {news.map((item, index) => (
              <div
                key={index}
                className="bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-850 rounded-[24px] p-6 shadow-[0_10px_30px_rgba(0,0,0,0.01)] hover:shadow-lg transition-all duration-300 hover:-translate-y-1.5 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex justify-between items-center gap-2 mb-4">
                    <Badge className={cn("px-2.5 py-0.5 text-[10px] font-extrabold uppercase rounded-lg border", item.badgeColor)}>
                      {item.category}
                    </Badge>
                    <span className="text-[10px] font-semibold text-slate-400">{item.date}</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-950 dark:text-white line-clamp-1 group-hover:text-sky-500 transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed line-clamp-4 font-medium">
                    {item.desc}
                  </p>
                </div>
                <div className="pt-4 border-t border-slate-100 dark:border-slate-850 mt-4 flex items-center text-xs font-bold text-sky-500 hover:text-sky-600 cursor-pointer select-none">
                  Lire la suite <ChevronRight size={14} className="ml-1 transition-transform group-hover:translate-x-0.5" />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 4 - UPCOMING EVENTS */}
        <section id="events" className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-12 items-start">
          <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-24">
            <Badge className="bg-amber-400/10 text-amber-650 dark:text-amber-400 border-amber-400/25 px-3 py-1 font-bold uppercase tracking-wider text-xs">
              Agenda Académique
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Événements à Venir
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm font-medium leading-relaxed">
              Consultez le calendrier des séminaires, tournois et ateliers à ne pas manquer sur le campus de l&apos;ISTA.
            </p>
            <div className="pt-4 select-none">
              <Link href={isAuthenticated ? "/dashboard" : "/login"}>
                <Button className="font-bold">
                  Accéder au calendrier complet
                </Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-8 space-y-6 relative before:absolute before:inset-y-0 before:left-[19px] before:w-[2px] before:bg-slate-200 dark:before:bg-slate-800">
            {events.map((event, index) => (
              <div key={index} className="flex gap-6 relative group select-none">
                {/* Timeline dot */}
                <div className="w-10 h-10 rounded-full border-4 border-slate-50 dark:border-slate-950 bg-sky-500/15 text-sky-500 flex items-center justify-center font-bold z-10 shadow-sm shrink-0 transition-transform group-hover:scale-110">
                  {index + 1}
                </div>

                <div className="flex-1 bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-850 rounded-[24px] p-6 shadow-[0_10px_30px_rgba(0,0,0,0.01)] hover:shadow-lg hover:border-slate-300 dark:hover:border-slate-750 transition-all duration-300">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <span className="text-xs font-bold text-sky-500">{event.date}</span>
                    <Badge variant="secondary" className="text-[10px] font-bold w-fit rounded-lg">
                      {event.time}
                    </Badge>
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white mt-2">
                    {event.title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-4 mt-4 text-xs font-medium text-slate-400 pt-3 border-t border-slate-100 dark:border-slate-850/60">
                    <span className="flex items-center gap-1">
                      <MapPin size={13} className="text-slate-500" />
                      {event.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users size={13} className="text-slate-500" />
                      {event.participants}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 5 - CAMPUS LIFE */}
        <section className="space-y-8 pt-12">
          <div className="text-center space-y-2 select-none">
            <Badge className="bg-sky-400/10 text-sky-650 dark:text-sky-400 border-sky-400/25 px-3 py-1 font-bold uppercase tracking-wider text-xs">
              Galerie Photos
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Immersion dans la Vie de Campus
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm max-w-xl mx-auto font-medium">
              Découvrez nos infrastructures modernes de formation professionnelle, laboratoires et activités étudiantes.
            </p>
          </div>

          {/* Premium masonry layout gallery using CSS grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 h-[480px] sm:h-[600px] lg:h-[400px]">
            {/* Gallery Item 1 */}
            <div className="bg-gradient-to-br from-sky-400 to-indigo-500 rounded-[24px] overflow-hidden relative shadow-md group hover:scale-[1.01] transition-transform duration-300 lg:col-span-2 select-none">
              <div className="absolute inset-0 bg-slate-950/40 z-10 flex flex-col justify-end p-6 text-white">
                <span className="text-[10px] font-bold uppercase tracking-widest text-sky-350">Laboratoires</span>
                <h4 className="text-lg font-bold mt-1">Salles de Travaux Pratiques Digitaux</h4>
                <p className="text-xs text-slate-200 mt-1 line-clamp-2">Equipées des technologies cloud de pointe et de matériels Cisco de dernière génération.</p>
              </div>
              <div className="absolute inset-0 bg-gradient-to-tr from-sky-500/20 via-indigo-650/10 to-transparent scale-110 group-hover:scale-100 transition-all duration-700" />
            </div>

            {/* Gallery Item 2 */}
            <div className="bg-gradient-to-br from-indigo-500 to-emerald-500 rounded-[24px] overflow-hidden relative shadow-md group hover:scale-[1.01] transition-transform duration-300 select-none">
              <div className="absolute inset-0 bg-slate-950/40 z-10 flex flex-col justify-end p-6 text-white">
                <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-300">Sports & Clubs</span>
                <h4 className="text-base font-bold mt-1">Tournois Sportifs</h4>
                <p className="text-[10px] text-slate-200 mt-1 line-clamp-2">Matches et activités de cohésion régulières.</p>
              </div>
              <div className="absolute inset-0 bg-gradient-to-tr from-[#6366F1]/10 to-transparent scale-110 group-hover:scale-100 transition-all duration-700" />
            </div>

            {/* Gallery Item 3 */}
            <div className="bg-gradient-to-br from-amber-500 to-rose-500 rounded-[24px] overflow-hidden relative shadow-md group hover:scale-[1.01] transition-transform duration-300 select-none">
              <div className="absolute inset-0 bg-slate-950/40 z-10 flex flex-col justify-end p-6 text-white">
                <span className="text-[10px] font-bold uppercase tracking-widest text-amber-350">Conférences</span>
                <h4 className="text-base font-bold mt-1">Hackathons & Séminaires</h4>
                <p className="text-[10px] text-slate-200 mt-1 line-clamp-2">Challenge innovation inter-centres régionaux.</p>
              </div>
              <div className="absolute inset-0 bg-gradient-to-tr from-amber-400/20 to-transparent scale-110 group-hover:scale-100 transition-all duration-700" />
            </div>
          </div>
        </section>

        {/* SECTION 6 - ACADEMIC PROGRAMS */}
        <section id="programs" className="space-y-8 pt-12">
          <div className="text-center space-y-2 select-none">
            <Badge className="bg-indigo-400/10 text-indigo-650 dark:text-indigo-400 border-indigo-400/25 px-3 py-1 font-bold uppercase tracking-wider text-xs">
              Offre de Formation
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Nos Filières Principales
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm max-w-xl mx-auto font-medium">
              Programmes de formation conçus avec des experts métiers pour maximiser l&apos;employabilité des stagiaires.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {programs.map((prog, index) => (
              <div
                key={index}
                className="bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-850 rounded-[24px] p-6 shadow-[0_10px_30px_rgba(0,0,0,0.01)] hover:shadow-lg transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between gap-4 mb-3">
                    <span className="text-xs font-bold text-sky-500 uppercase select-none">[{prog.code}]</span>
                    <Badge variant="secondary" className="font-bold text-[10px] py-0 px-2 rounded-lg select-none">
                      Durée: {prog.duration}
                    </Badge>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {prog.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 font-medium leading-relaxed">
                    {prog.desc}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 pt-4 mt-6 border-t border-slate-100 dark:border-slate-850/60 text-xs font-semibold text-slate-400 select-none">
                  <span>Coord: {prog.coordinator}</span>
                  <span className="text-sky-500 flex items-center font-bold">
                    {prog.students}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 7 - CAMPUS MAP */}
        <section id="campus" className="space-y-8 pt-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <Badge className="bg-emerald-400/10 text-emerald-650 dark:text-emerald-400 border-emerald-400/25 px-3 py-1 font-bold uppercase tracking-wider text-xs">
                Infrastructures
              </Badge>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Plan Interactif & Accès
              </h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">
                Découvrez la structure spatiale du campus ISTA pour vous orienter facilement.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch select-none">
            {/* Custom Interactive Building Map rendered in SVG */}
            <div className="lg:col-span-8 bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-850 rounded-[24px] p-6 shadow-sm flex flex-col justify-center items-center backdrop-blur-sm min-h-[320px]">
              <span className="text-xs text-slate-400 uppercase tracking-widest font-bold mb-4">Plan structurel du campus</span>
              <svg viewBox="0 0 400 200" className="w-full max-w-[500px]">
                <rect x="10" y="10" width="380" height="180" rx="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4,4" className="text-slate-350" />
                {/* Administration */}
                <rect x="30" y="30" width="100" height="50" rx="8" fill="#38BDF8" opacity="0.1" stroke="#38BDF8" strokeWidth="1.5" />
                <text x="80" y="60" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#0369A1">Administration</text>
                {/* Lab Info info block */}
                <rect x="150" y="30" width="220" height="50" rx="8" fill="#6366F1" opacity="0.1" stroke="#6366F1" strokeWidth="1.5" />
                <text x="260" y="60" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#4338CA">Laboratoires Informatiques</text>
                {/* Classrooms */}
                <rect x="30" y="100" width="220" height="70" rx="8" fill="#10B981" opacity="0.1" stroke="#10B981" strokeWidth="1.5" />
                <text x="140" y="140" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#065F46">Bâtiment de Cours & Salles d&apos;études</text>
                {/* Cafeteria */}
                <rect x="270" y="100" width="100" height="70" rx="8" fill="#F59E0B" opacity="0.1" stroke="#F59E0B" strokeWidth="1.5" />
                <text x="320" y="140" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#92400E">Cafétéria & CDI</text>
              </svg>
            </div>

            {/* Google Maps Mock Address Widget */}
            <div className="lg:col-span-4 bg-white/85 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-850 rounded-[24px] p-6 shadow-sm flex flex-col justify-between backdrop-blur-sm">
              <div className="space-y-4">
                <div className="p-3 rounded-xl bg-sky-500/10 text-sky-500 border border-sky-400/20 w-fit">
                  <MapPin size={18} />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 dark:text-white">ISTA Route de l&apos;Aéroport</h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed font-medium">
                    Route de l&apos;Aéroport, Quartier Industriel <br />
                    Tanger, Maroc.
                  </p>
                </div>
                <div className="border-t border-slate-100 dark:border-slate-850 pt-3 text-xs space-y-2 font-medium text-slate-500">
                  <p className="flex items-center gap-2">
                    <Clock size={13} className="text-slate-400" />
                    Lun - Ven : 08:30 - 18:30
                  </p>
                  <p className="flex items-center gap-2">
                    <HelpCircle size={13} className="text-slate-400" />
                    Transport en commun: Ligne 14 & 18
                  </p>
                </div>
              </div>
              <a href="https://maps.google.com" target="_blank" rel="noopener noreferrer">
                <Button variant="outline" className="w-full text-xs font-bold border-slate-200 hover:border-slate-350 dark:border-slate-800">
                  Ouvrir dans Google Maps
                </Button>
              </a>
            </div>
          </div>
        </section>

        {/* SECTION 8 - SOCIAL MEDIA */}
        <section className="space-y-8 pt-12 select-none">
          <div className="text-center space-y-2">
            <Badge className="bg-sky-400/10 text-sky-650 dark:text-sky-400 border-sky-400/25 px-3 py-1 font-bold uppercase tracking-wider text-xs">
              Réseaux Sociaux
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Restez Connectés
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm max-w-xl mx-auto font-medium">
              Abonnez-vous à nos canaux officiels pour suivre nos innovations pédagogiques en direct.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {/* LinkedIn */}
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-850 rounded-[22px] p-6 flex flex-col items-center justify-center text-center shadow-[0_4px_20px_rgba(0,0,0,0.01)] hover:shadow-lg transition-all hover:-translate-y-1 hover:border-sky-350 dark:hover:border-sky-800 group">
              <svg className="text-[#0A66C2] transition-transform group-hover:scale-110" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>
              <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200 mt-3.5">LinkedIn</span>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1">@ofppt_officiel</span>
            </a>

            {/* YouTube */}
            <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" className="bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-850 rounded-[22px] p-6 flex flex-col items-center justify-center text-center shadow-[0_4px_20px_rgba(0,0,0,0.01)] hover:shadow-lg transition-all hover:-translate-y-1 hover:border-red-400 dark:hover:border-red-900 group">
              <svg className="text-[#FF0000] transition-transform group-hover:scale-110" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0 1.94-2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"></path><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"></polygon></svg>
              <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200 mt-3.5">YouTube</span>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1">OFPPT TV</span>
            </a>

            {/* Facebook */}
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-850 rounded-[22px] p-6 flex flex-col items-center justify-center text-center shadow-[0_4px_20px_rgba(0,0,0,0.01)] hover:shadow-lg transition-all hover:-translate-y-1 hover:border-blue-400 dark:hover:border-blue-900 group">
              <svg className="text-[#1877F2] transition-transform group-hover:scale-110" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
              <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200 mt-3.5">Facebook</span>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1">@OFPPT.PageOfficielle</span>
            </a>

            {/* Instagram */}
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-850 rounded-[22px] p-6 flex flex-col items-center justify-center text-center shadow-[0_4px_20px_rgba(0,0,0,0.01)] hover:shadow-lg transition-all hover:-translate-y-1 hover:border-pink-400 dark:hover:border-pink-900 group">
              <svg className="text-[#E1306C] transition-transform group-hover:scale-110" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
              <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200 mt-3.5">Instagram</span>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1">@ofppt.maroc</span>
            </a>
          </div>
        </section>

        {/* SECTION 9 - CONTACT */}
        <section id="contact" className="bg-white/70 dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-850 rounded-[28px] p-8 shadow-sm backdrop-blur-md">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <Badge className="bg-sky-400/10 text-sky-650 dark:text-sky-400 border-sky-400/25 px-3 py-1 font-bold uppercase tracking-wider text-xs w-fit">
                Support & Contact
              </Badge>
              <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Besoin de Renseignements ?
              </h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed font-medium">
                Notre secrétariat et nos équipes d&apos;assistance sont disponibles pour répondre à toutes vos questions d&apos;inscription, d&apos;orientation, ou de support technique.
              </p>

              <div className="space-y-4 pt-2 font-medium text-slate-650 dark:text-slate-350">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-sky-500/10 text-sky-500 border border-sky-400/20">
                    <Phone size={15} />
                  </div>
                  <span className="text-xs">+212 5 39 39 40 40</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-500 border border-indigo-400/20">
                    <Mail size={15} />
                  </div>
                  <span className="text-xs">contact@istahub.ma</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-500 border border-emerald-400/20">
                    <Clock size={15} />
                  </div>
                  <span className="text-xs">Lun - Ven : 08:30 - 16:30</span>
                </div>
              </div>
            </div>

            {/* Quick Inquiry Form Form */}
            <div className="bg-white/80 dark:bg-slate-950/80 border border-slate-200/50 dark:border-slate-850 p-6 rounded-2xl shadow-sm">
              <h4 className="font-bold text-slate-900 dark:text-white mb-4 select-none">Envoyer un message rapide</h4>
              <div className="space-y-3">
                <div className="space-y-1">
                  <Input placeholder="Votre nom complet..." className="text-xs h-9 rounded-lg" />
                </div>
                <div className="space-y-1">
                  <Input placeholder="Votre adresse email..." type="email" className="text-xs h-9 rounded-lg" />
                </div>
                <div className="space-y-1">
                  <textarea placeholder="Votre message..." className="w-full border border-slate-250 bg-white/80 px-3.5 py-2.5 text-xs transition-all placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-800 dark:bg-slate-950/60 dark:placeholder:text-slate-500 dark:text-slate-50 shadow-sm rounded-lg min-h-[90px]" />
                </div>
                <Button className="w-full text-xs font-bold h-9 rounded-lg mt-2 cursor-pointer select-none">
                  Envoyer
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Modern minimal footer */}
      <footer className="border-t border-slate-200/60 dark:border-slate-900/60 py-8 mt-24 bg-white/40 dark:bg-slate-950/40 select-none">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold text-slate-450">
          <div className="flex items-center gap-2">
            <span className="text-slate-900 dark:text-white font-extrabold tracking-wide">ISTA Hub</span>
            <span className="text-slate-300">|</span>
            <span>OFPPT Institutions 2026</span>
          </div>
          <div className="flex gap-6">
            <a href="#stats" className="hover:text-sky-500 transition-colors">Politique de Confidentialité</a>
            <a href="#contact" className="hover:text-sky-500 transition-colors">Support Académique</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

const cn = (...classes: (string | boolean | undefined | null)[]) => classes.filter(Boolean).join(" ");
