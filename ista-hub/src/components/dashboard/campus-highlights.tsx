"use client";

import Image from "next/image";
import { CAMPUS_IMAGES } from "@/lib/campus-images";

const HIGHLIGHTS = [
  {
    label: "Campus",
    title: "Entrée Principale ISTA Kasba Tadla",
    image: CAMPUS_IMAGES.campus,
  },
  {
    label: "Student Life",
    title: "Espace Vert du Campus",
    image: CAMPUS_IMAGES.campusLife,
  },
  {
    label: "Workshops",
    title: "Atelier Pratique des Stagiaires",
    image: CAMPUS_IMAGES.workshops,
  },
  {
    label: "Resources",
    title: "Médiathèque & Ressources Pédagogiques",
    image: CAMPUS_IMAGES.resources,
  },
] as const;

export function CampusHighlights() {
  return (
    <section aria-label="Campus highlights" className="space-y-4">
      <div>
        <span className="text-[10px] font-bold uppercase tracking-widest text-[#64748B]">
          Campus Highlights
        </span>
        <h2 className="mt-1 text-xl font-extrabold text-[#0F172A]">
          Vie du Campus ISTA
        </h2>
        <p className="mt-1 text-sm text-[#64748B]">
          Découvrez les espaces et activités de l&apos;établissement.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {HIGHLIGHTS.map((item) => (
          <article
            key={item.label}
            className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_4px_24px_rgba(15,23,42,0.06)] transition-all duration-300 hover:shadow-lg"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden">
              <Image
                src={item.image}
                alt={item.title}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent transition-opacity duration-300 group-hover:from-black/75" />
              <span className="absolute left-4 top-4 rounded-full border border-white/25 bg-black/30 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
                {item.label}
              </span>
            </div>
            <div className="p-4 sm:p-5">
              <h3 className="text-sm font-bold leading-snug text-[#0F172A] sm:text-base">
                {item.title}
              </h3>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
