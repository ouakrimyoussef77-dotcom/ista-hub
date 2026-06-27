import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CalendarDays, ChevronRight, ArrowRight } from "lucide-react";

const articles = [
  {
    title: "Hackathon National OFPPT 2026",
    date: "04 Juin 2026",
    category: "Innovation",
    featured: true,
    desc: "Les stagiaires de l'ISTA Kasba Tadla remportent le premier prix régional du Hackathon National pour leur projet d'intelligence artificielle appliqué à l'éducation. Une victoire qui témoigne de l'excellence de notre programme Développement Digital.",
    badgeColor: "bg-primary/10 text-primary border-primary/20",
    image: "/Workshops.jpeg",
  },
  {
    title: "Lancement du Nouveau Portail ISTA Hub",
    date: "28 Mai 2026",
    category: "Digitalisation",
    featured: false,
    desc: "Lancement officiel de notre plateforme académique unifiée pour simplifier les échanges entre stagiaires, formateurs et administration.",
    badgeColor: "bg-info/10 text-info border-info/20",
    image: "/Campus Life.jpeg",
  },
  {
    title: "Prix d'Excellence Académique 2026",
    date: "15 Mai 2026",
    category: "Excellence",
    featured: false,
    desc: "Cérémonie annuelle de remise des attestations d'excellence et prix d'honneur aux majors de nos promotions régionales.",
    badgeColor: "bg-success/10 text-success border-success/20",
    image: "/Resources.jpeg",
  },
];

export function ActualitesSection() {
  const featuredArticle = articles[0];
  const gridArticles = articles.slice(1);

  return (
    <section id="actualites" className="space-y-12 pt-12" aria-label="Actualités">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 reveal">
        <div className="space-y-4">
          <Badge className="bg-success/10 text-success border-success/25 px-4 py-1.5 font-bold uppercase tracking-wider text-xs rounded-full w-fit">
            Actualités
          </Badge>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-foreground tracking-tight">
            Vie du Campus & Annonces
          </h2>
          <p className="text-text-secondary text-sm sm:text-base max-w-xl font-medium">
            Suivez les dernières actualités, événements et communiqués officiels de l&apos;établissement.
          </p>
        </div>
        <Link href="#contact">
          <Button variant="outline" className="font-semibold border-border rounded-xl">
            S&apos;abonner aux alertes
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        {featuredArticle && (
          <div className="lg:col-span-2 group relative rounded-2xl overflow-hidden min-h-[380px] sm:min-h-[420px] reveal">
            <div className="absolute inset-0">
              <Image
                src={featuredArticle.image}
                alt={featuredArticle.title}
                fill
                priority
                sizes="(max-width:1024px) 100vw, 66vw"
                className="object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/50 to-slate-950/20" />
            </div>

            <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8 lg:p-10 z-10">
              <div className="flex items-center gap-3 mb-4">
                <Badge className={cn("px-3 py-1 text-[10px] font-bold uppercase rounded-full border", featuredArticle.badgeColor)}>
                  {featuredArticle.category}
                </Badge>
                <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <CalendarDays size={12} />
                  {featuredArticle.date}
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl lg:text-3xl font-black text-white leading-tight">
                {featuredArticle.title}
              </h3>
              <p className="text-sm text-slate-300 mt-3 max-w-xl leading-relaxed line-clamp-3 font-medium">
                {featuredArticle.desc}
              </p>
              <div className="mt-5 flex items-center gap-1 text-sm font-bold text-primary group/link">
                Lire l&apos;article complet
                <ChevronRight className="w-4 h-4 transition-transform group-hover/link:translate-x-0.5" />
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-6 reveal">
          {gridArticles.map((item, i) => (
            <div key={i} className="group relative rounded-2xl overflow-hidden flex-1 min-h-[180px] sm:min-h-[200px]">
              <div className="absolute inset-0">
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  loading="lazy"
                  sizes="(max-width:1024px) 100vw, 33vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/50 to-slate-950/20" />
              </div>

              <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6 z-10">
                <div className="flex items-center gap-2 mb-2">
                  <Badge className={cn("px-2 py-0.5 text-[9px] font-bold uppercase rounded-full border", item.badgeColor)}>
                    {item.category}
                  </Badge>
                  <span className="text-[10px] font-semibold text-slate-400">{item.date}</span>
                </div>
                <h4 className="text-base sm:text-lg font-bold text-white line-clamp-1 group-hover:text-primary transition-colors">
                  {item.title}
                </h4>
                <p className="text-xs text-slate-300 mt-1 line-clamp-2 font-medium">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}

          <Link href="/events" className="block">
            <Button variant="outline" className="w-full font-semibold border-border rounded-xl py-5">
              Voir Toutes les Actualités
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
