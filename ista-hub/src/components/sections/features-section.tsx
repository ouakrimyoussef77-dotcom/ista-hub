import { Sparkles, Calendar, Compass, BookOpen, Briefcase, Megaphone, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: Sparkles,
    title: "Gestion des Absences",
    desc: "Suivez votre assiduité en temps réel. Les formateurs enregistrent les présences directement depuis la plateforme.",
    gradient: "from-blue-500 to-cyan-500",
  },
  {
    icon: BookOpen,
    title: "Notes & Résultats",
    desc: "Consultez vos notes par module, suivez votre moyenne générale et imprimez vos relevés de notes officiels.",
    gradient: "from-emerald-500 to-teal-500",
  },
  {
    icon: Calendar,
    title: "Emploi du Temps",
    desc: "Visualisez votre calendrier de cours, évitez les conflits et recevez des rappels automatiques pour chaque séance.",
    gradient: "from-violet-500 to-purple-500",
  },
  {
    icon: Compass,
    title: "Clubs & Activités",
    desc: "Rejoignez des clubs académiques et sportifs, participez aux hackathons et collaborez avec d'autres stagiaires.",
    gradient: "from-amber-500 to-orange-500",
  },
  {
    icon: Briefcase,
    title: "Ressources Pédagogiques",
    desc: "Bibliothèque enrichie de supports de cours, sujets d'examens et tutoriels vidéo accessibles 24h/24 et 7j/7.",
    gradient: "from-rose-500 to-pink-500",
  },
  {
    icon: Megaphone,
    title: "Communication Centralisée",
    desc: "Notifications en temps réel, messagerie intégrée et actualités du campus pour rester connecté avec la communauté.",
    gradient: "from-indigo-500 to-blue-500",
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="space-y-12 pt-12" aria-label="Fonctionnalités">
      <div className="text-center space-y-4 reveal">
        <Badge className="bg-primary/10 text-primary border-primary/25 px-4 py-1.5 font-bold uppercase tracking-wider text-xs rounded-full">
          Fonctionnalités
        </Badge>
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-foreground tracking-tight">
          Plateforme Tout-En-Un
        </h2>
        <p className="text-text-secondary text-sm sm:text-base max-w-2xl mx-auto font-medium">
          Découvrez l&apos;ensemble des outils digitaux conçus pour simplifier votre parcours de formation professionnelle.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-8">
        {features.map((item, i) => {
          const Icon = item.icon;
          return (
            <div
              key={i}
              className="group relative rounded-2xl p-6 sm:p-7 overflow-hidden transition-all duration-500 hover:-translate-y-1.5"
              style={{
                background: "linear-gradient(135deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0.02) 100%)",
                backdropFilter: "blur(16px)",
                WebkitBackdropFilter: "blur(16px)",
                border: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-2xl" style={{
                background: "radial-gradient(600px circle at 50% 0%, rgba(37,99,235,0.08) 0%, transparent 70%)",
              }} />

              <div className="absolute -top-24 -right-24 w-48 h-48 opacity-0 group-hover:opacity-100 transition-all duration-700 pointer-events-none" style={{
                background: `radial-gradient(circle, ${item.gradient.includes("blue") ? "rgba(59,130,246,0.08)" : item.gradient.includes("emerald") ? "rgba(16,185,129,0.08)" : item.gradient.includes("violet") ? "rgba(139,92,246,0.08)" : item.gradient.includes("amber") ? "rgba(245,158,11,0.08)" : item.gradient.includes("rose") ? "rgba(244,63,94,0.08)" : "rgba(99,102,241,0.08)"} 0%, transparent 70%)`,
                filter: "blur(40px)",
              }} />

              <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br ${item.gradient} flex items-center justify-center text-white shadow-lg shadow-${item.gradient.split(" ")[0].replace("from-", "")}/20 group-hover:scale-110 group-hover:shadow-xl transition-all duration-500 relative z-10`}>
                <Icon className="w-6 h-6 sm:w-7 sm:h-7" />
              </div>

              <h3 className="text-lg sm:text-xl font-bold text-foreground mt-5 relative z-10 group-hover:text-primary transition-colors duration-300">
                {item.title}
              </h3>
              <p className="text-sm text-text-secondary mt-3 leading-relaxed relative z-10">
                {item.desc}
              </p>

              <div className="mt-5 pt-4 border-t border-white/5 relative z-10 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-1 group-hover:translate-y-0">
                <Link href="/login" className="inline-flex items-center gap-1.5 text-xs font-bold text-primary group/link">
                  Accéder
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/link:translate-x-0.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      <div className="text-center reveal">
        <Link href="/login">
          <Button size="lg" className="cta-shine font-bold text-base px-10 py-6 rounded-2xl bg-gradient-to-r from-primary to-accent hover:from-primary-hover hover:to-primary text-white shadow-2xl shadow-primary/30 hover:shadow-primary/50 transition-all duration-300 hover:scale-[1.03] active:scale-[0.97]">
            Explorer Toutes les Fonctionnalités
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </Link>
      </div>
    </section>
  );
}
