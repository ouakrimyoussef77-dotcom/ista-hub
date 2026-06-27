import { Code2, Network, Server, Building2, Clock, Users, ArrowRight, GraduationCap } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const filieres = [
  {
    code: "DEV",
    name: "Développement Digital",
    icon: Code2,
    color: "from-blue-500 to-cyan-500",
    shadow: "shadow-blue-500/10",
    duration: "2 Ans",
    students: "340 Stagiaires",
    desc: "Maîtrisez le développement full-stack, les bases de données, le cloud computing, et l'ingénierie logicielle moderne.",
    coordinator: "M. Ahmed Alami",
    highlights: ["JavaScript/TypeScript", "React & Node.js", "Cloud (AWS/Azure)", "DevOps & CI/CD"],
  },
  {
    code: "ID",
    name: "Infrastructure Digitale",
    icon: Server,
    color: "from-violet-500 to-purple-500",
    shadow: "shadow-violet-500/10",
    duration: "2 Ans",
    students: "220 Stagiaires",
    desc: "Spécialisez-vous en administration système, sécurité réseau, déploiement cloud hybride, et cybersécurité avancée.",
    coordinator: "Mme. Fatim-Zahra",
    highlights: ["Linux/Windows Server", "Cybersécurité", "Cloud Hybride", "Virtualisation"],
  },
  {
    code: "ASR",
    name: "Administration Réseaux",
    icon: Network,
    color: "from-emerald-500 to-teal-500",
    shadow: "shadow-emerald-500/10",
    duration: "2 Ans",
    students: "180 Stagiaires",
    desc: "Apprenez à concevoir, déployer, superviser et sécuriser les infrastructures réseaux de nos partenaires locaux.",
    coordinator: "M. Khalid Bennani",
    highlights: ["Cisco Networking", "Protocoles TCP/IP", "Sécurité Réseau", "Fibre Optique"],
  },
  {
    code: "GE",
    name: "Gestion des Entreprises",
    icon: Building2,
    color: "from-amber-500 to-orange-500",
    shadow: "shadow-amber-500/10",
    duration: "2 Ans",
    students: "260 Stagiaires",
    desc: "Formez-vous au management d'entreprise, à la gestion comptable, financière, et aux outils bureautiques digitaux.",
    coordinator: "Mme. Salma Raji",
    highlights: ["Comptabilité Générale", "Management", "ERP & Sage", "Bureautique Avancée"],
  },
];

export function FilieresSection() {
  return (
    <section id="filieres" className="space-y-12 pt-12" aria-label="Filières">
      <div className="text-center space-y-4 reveal">
        <Badge className="bg-info/10 text-info border-info/25 px-4 py-1.5 font-bold uppercase tracking-wider text-xs rounded-full">
          Offre de Formation
        </Badge>
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-foreground tracking-tight">
          Nos Filières de Excellence
        </h2>
        <p className="text-text-secondary text-sm sm:text-base max-w-2xl mx-auto font-medium">
          Des programmes de formation professionnelle de pointe, conçus avec nos partenaires pour une insertion directe dans le marché du travail.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
        {filieres.map((filiere, i) => {
          const Icon = filiere.icon;
          return (
            <div
              key={i}
              className="group relative rounded-2xl overflow-hidden transition-all duration-500 hover:-translate-y-1.5"
              style={{
                background: "linear-gradient(135deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0.02) 100%)",
                backdropFilter: "blur(16px)",
                WebkitBackdropFilter: "blur(16px)",
                border: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" style={{
                background: `radial-gradient(800px circle at 50% -20%, ${filiere.color.split(" ")[0].replace("from-", "rgba(").replace("-", ",").replace("to-", "")},0.08) 0%, transparent 70%)`,
              }} />

              <div className="p-6 sm:p-8 relative z-10">
                <div className="flex items-start justify-between gap-4 mb-5">
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${filiere.color} flex items-center justify-center text-white shadow-lg ${filiere.shadow} group-hover:scale-110 transition-all duration-500`}>
                    <Icon className="w-7 h-7" />
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge variant="secondary" className="font-bold text-[10px] px-3 py-1 rounded-full bg-white/5 border-white/10">
                      <Clock className="w-3 h-3 mr-1 inline" />
                      {filiere.duration}
                    </Badge>
                    <span className="text-[10px] font-black uppercase tracking-widest text-primary/60">{filiere.code}</span>
                  </div>
                </div>

                <h3 className="text-xl sm:text-2xl font-bold text-foreground group-hover:text-primary transition-colors duration-300">
                  {filiere.name}
                </h3>
                <p className="text-sm text-text-secondary mt-3 leading-relaxed">
                  {filiere.desc}
                </p>

                <div className="mt-5 grid grid-cols-2 gap-2">
                  {filiere.highlights.map((h, j) => (
                    <div key={j} className="flex items-center gap-2 text-xs text-text-secondary font-medium">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary/50" />
                      {h}
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between gap-4 mt-6 pt-5 border-t border-white/5">
                  <span className="text-xs text-text-muted flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    {filiere.students}
                  </span>
                  <span className="text-xs text-text-muted flex items-center gap-1.5">
                    <GraduationCap className="w-3.5 h-3.5" />
                    Coord: {filiere.coordinator}
                  </span>
                </div>

                <div className="mt-5 flex gap-3 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-1 group-hover:translate-y-0">
                  <Link href="/login" className="flex-1">
                    <Button size="sm" className="w-full font-bold text-xs rounded-xl bg-gradient-to-r from-primary to-accent hover:from-primary-hover hover:to-primary text-white shadow-lg shadow-primary/20">
                      S&apos;inscrire <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                    </Button>
                  </Link>
                  <Button size="sm" variant="outline" className="font-bold text-xs rounded-xl border-white/10">
                    Détails
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="text-center reveal">
        <Link href="/register">
          <Button size="lg" className="cta-shine font-bold text-base px-10 py-6 rounded-2xl bg-gradient-to-r from-primary to-accent hover:from-primary-hover hover:to-primary text-white shadow-2xl shadow-primary/30 hover:shadow-primary/50 transition-all duration-300 hover:scale-[1.03] active:scale-[0.97]">
            Rejoindre une Filière
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </Link>
      </div>
    </section>
  );
}
