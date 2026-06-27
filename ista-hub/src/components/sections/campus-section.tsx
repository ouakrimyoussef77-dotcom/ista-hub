"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Users, Building2, GraduationCap, BookOpen, ExternalLink } from "lucide-react";

const campusStats = [
  { label: "M² d'Espaces", value: 5200, suffix: " m²", icon: Building2 },
  { label: "Salles de Cours", value: 24, suffix: "", icon: BookOpen },
  { label: "Formateurs", value: 85, suffix: "+", icon: GraduationCap },
  { label: "Stagiaires", value: 1250, suffix: "+", icon: Users },
];

function CountUp({ end, suffix = "", duration = 2 }: { end: number; suffix?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStarted(true);
          observer.unobserve(el);
        }
      },
      { rootMargin: "-50px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return;
    let startTime: number | null = null;
    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / (duration * 1000), 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(eased * end);
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [started, end, duration]);

  return <span ref={ref}>{count.toFixed(0)}{suffix}</span>;
}

export function CampusSection() {
  const [scrollY, setScrollY] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const speed = 0.15;
  const yOffset = scrollY * speed;

  return (
    <section id="campus" ref={sectionRef} className="relative pt-12" aria-label="Campus">
      <div className="text-center space-y-4 mb-12 reveal">
        <Badge className="bg-success/10 text-success border-success/25 px-4 py-1.5 font-bold uppercase tracking-wider text-xs rounded-full">
          Notre Campus
        </Badge>
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-foreground tracking-tight">
          Un Environnement d&apos;Exception
        </h2>
        <p className="text-text-secondary text-sm sm:text-base max-w-2xl mx-auto font-medium">
          Plongez au cœur de l&apos;ISTA Kasba Tadla, un campus moderne dédié à l&apos;excellence de la formation professionnelle.
        </p>
      </div>

      <div className="relative rounded-3xl overflow-hidden min-h-[70vh] sm:min-h-[80vh] group">
        <div
          className="absolute inset-0 transition-transform duration-75 ease-out"
          style={{ transform: `translateY(${yOffset}px)` }}
        >
          <Image
            src="/Campus.jpeg"
            alt="ISTA Kasba Tadla Campus"
            fill
            quality={75}
            loading="lazy"
            sizes="(max-width:768px) 100vw, 70vw"
            className="object-cover group-hover:scale-105 transition-transform duration-700"
          />
        </div>

        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/50 to-slate-950/20 z-10" />
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-transparent to-accent/5 z-10" />

        <div className="absolute inset-0 z-20 flex flex-col justify-end p-6 sm:p-10 lg:p-16">
          <div className="max-w-3xl">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary/80">
              Établissement Partenaire OFPPT
            </span>
            <h3 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white mt-3 leading-tight">
              ISTA Kasba Tadla
            </h3>
            <p className="text-sm sm:text-base text-slate-300 mt-3 max-w-xl leading-relaxed font-medium">
              Un établissement de formation professionnelle de référence dans la région Tadla-Azilal, équipé d&apos;infrastructures modernes pour préparer les talents de demain.
            </p>
            <div className="flex items-center gap-2 text-xs text-slate-400 mt-4">
              <MapPin size={14} />
              Avenue Mohammed V, Kasba Tadla, Maroc
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-10 pt-8 border-t border-white/10">
            {campusStats.map((stat, i) => {
              const Icon = stat.icon;
              return (
                <div key={i} className="text-center">
                  <div className="w-10 h-10 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10 flex items-center justify-center text-primary mx-auto">
                    <Icon className="w-5 h-5" />
                  </div>
                  <p className="text-xl sm:text-2xl font-black text-white mt-2">
                    <CountUp end={stat.value} suffix={stat.suffix} />
                  </p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                    {stat.label}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-3 mt-8">
            <Link href="https://maps.google.com" target="_blank" rel="noopener noreferrer">
              <Button className="font-bold text-xs sm:text-sm bg-primary hover:bg-primary-hover text-white shadow-lg shadow-primary/20 rounded-xl">
                <MapPin className="w-4 h-4 mr-1.5" />
                Visiter le Campus
                <ExternalLink className="w-3.5 h-3.5 ml-1.5" />
              </Button>
            </Link>
            <Link href="/register">
              <Button variant="outline" className="font-bold text-xs sm:text-sm border-white/20 text-white hover:bg-white/10 rounded-xl">
                S&apos;inscrire
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-8 reveal">
        {[
          { src: "/Campus%20Life.jpeg", label: "Vie Étudiante", sub: "Activités & Événements", color: "text-accent" },
          { src: "/Workshops.jpeg", label: "Laboratoires", sub: "Ateliers Pratiques", color: "text-warning" },
          { src: "/Resources.jpeg", label: "Médiathèque", sub: "Ressources Numériques", color: "text-success" },
        ].map((item, i) => (
          <div key={i} className="relative h-44 sm:h-52 rounded-2xl overflow-hidden group cursor-pointer">
            <Image
              src={item.src}
              alt={item.label}
              fill
              loading="lazy"
              sizes="(max-width:768px) 100vw, 33vw"
              className="object-cover group-hover:scale-110 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-5">
              <span className={`text-[10px] font-bold uppercase tracking-[0.15em] ${item.color}`}>{item.sub}</span>
              <h4 className="text-lg font-bold text-white mt-0.5">{item.label}</h4>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
