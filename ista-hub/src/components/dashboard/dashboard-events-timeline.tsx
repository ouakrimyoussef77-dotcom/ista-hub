"use client";

import Link from "next/link";
import { MapPin, Users, Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const EVENTS = [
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
] as const;

export function DashboardEventsTimeline() {
  return (
    <section aria-label="Events timeline" className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#64748B]">
            Agenda Académique
          </span>
          <h2 className="mt-1 text-xl font-extrabold text-[#0F172A]">
            Événements à Venir
          </h2>
          <p className="mt-1 text-sm text-[#64748B]">
            Séminaires, tournois et ateliers à ne pas manquer sur le campus.
          </p>
        </div>
        <Link href="/events">
          <Button size="sm" className="font-bold">
            Voir tout l&apos;agenda
          </Button>
        </Link>
      </div>

      <div className="relative space-y-5 pl-1 before:absolute before:inset-y-2 before:left-[19px] before:w-0.5 before:bg-slate-200">
        {EVENTS.map((event, index) => (
          <div key={event.title} className="relative flex gap-5 group">
            <div className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-4 border-[#F8FAFC] bg-[#2563EB]/10 text-sm font-bold text-[#2563EB] shadow-sm transition-transform duration-300 group-hover:scale-110">
              {index + 1}
            </div>

            <article className="flex-1 rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_24px_rgba(15,23,42,0.06)] transition-all duration-300 hover:border-slate-300 hover:shadow-lg">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-[#2563EB]">
                  <Calendar size={13} />
                  {event.date}
                </div>
                <Badge variant="secondary" className="w-fit rounded-lg text-[10px] font-bold">
                  {event.time}
                </Badge>
              </div>
              <h3 className="mt-2 text-base font-extrabold text-[#0F172A]">
                {event.title}
              </h3>
              <div className="mt-3 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-3 text-xs font-medium text-[#64748B]">
                <span className="flex items-center gap-1.5">
                  <MapPin size={13} className="text-slate-500" />
                  {event.location}
                </span>
                <span className="flex items-center gap-1.5">
                  <Users size={13} className="text-slate-500" />
                  {event.participants}
                </span>
              </div>
            </article>
          </div>
        ))}
      </div>
    </section>
  );
}
