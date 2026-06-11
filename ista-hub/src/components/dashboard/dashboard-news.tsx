"use client";

import Link from "next/link";
import { ChevronRight, Megaphone } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const NEWS_ITEMS = [
  {
    title: "Hackathon National OFPPT 2026",
    date: "04 Juin 2026",
    category: "Innovation",
    desc: "Nos stagiaires en Développement Digital remportent le premier prix pour leur projet d'IA solidaire.",
    badgeColor: "bg-sky-500/10 text-sky-600 border-sky-500/20",
  },
  {
    title: "Innovation Challenge: ISTA Hub",
    date: "28 Mai 2026",
    category: "Technologie",
    desc: "Lancement officiel du nouveau portail académique pour simplifier les échanges étudiants-administration.",
    badgeColor: "bg-indigo-500/10 text-indigo-600 border-indigo-500/20",
  },
  {
    title: "Prix d'Excellence Académique",
    date: "15 Mai 2026",
    category: "Excellence",
    desc: "Cérémonie annuelle de remise des diplômes et médailles d'honneur aux majors de promotion.",
    badgeColor: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
  },
] as const;

export function DashboardNews() {
  return (
    <section aria-label="News and announcements" className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#64748B]">
            Actualités
          </span>
          <h2 className="mt-1 text-xl font-extrabold text-[#0F172A]">
            Vie de Campus &amp; Annonces
          </h2>
          <p className="mt-1 text-sm text-[#64748B]">
            Suivez les derniers communiqués officiels de l&apos;établissement.
          </p>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#2563EB] shadow-sm">
          <Megaphone size={18} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {NEWS_ITEMS.map((item) => (
          <article
            key={item.title}
            className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_24px_rgba(15,23,42,0.06)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg"
          >
            <div>
              <div className="mb-3 flex items-center justify-between gap-2">
                <Badge className={`border px-2.5 py-0.5 text-[10px] font-bold uppercase ${item.badgeColor}`}>
                  {item.category}
                </Badge>
                <span className="text-[10px] font-semibold text-[#64748B]">{item.date}</span>
              </div>
              <h3 className="line-clamp-2 text-base font-bold text-[#0F172A] transition-colors group-hover:text-[#2563EB]">
                {item.title}
              </h3>
              <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#64748B]">
                {item.desc}
              </p>
            </div>
            <Link
              href="/notifications"
              className="mt-4 flex items-center border-t border-slate-100 pt-3 text-xs font-bold text-[#2563EB] hover:text-[#1D4ED8]"
            >
              Lire la suite
              <ChevronRight size={14} className="ml-0.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
