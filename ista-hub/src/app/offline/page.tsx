"use client";

import Link from "next/link";

export default function OfflinePage() {
  return (
    <div className="min-h-screen bg-[#090E1A] flex items-center justify-center p-6">
      <div className="max-w-md w-full text-center space-y-8">
        <div className="w-24 h-24 mx-auto rounded-full bg-sky-500/10 border border-sky-400/20 flex items-center justify-center">
          <svg className="w-12 h-12 text-sky-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 5.636a9 9 0 010 12.728m-2.829-2.829a5 5 0 000-7.07m-4.243 4.243a1 1 0 010-1.414" />
          </svg>
        </div>

        <div className="space-y-3">
          <h1 className="text-2xl font-extrabold text-white">
            Vous êtes hors ligne
          </h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            Vérifiez votre connexion Internet et réessayez. Certaines fonctionnalités peuvent être limitées hors ligne.
          </p>
        </div>

        <div className="bg-surface/50 border border-border rounded-2xl p-5 text-left space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Fonctionnalités disponibles hors ligne
          </h2>
          <ul className="space-y-2">
            {[
              "Consultation des notes mises en cache",
              "Emploi du temps sauvegardé",
              "Navigation dans l'interface",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5 text-sm text-slate-300">
                <svg className="w-4 h-4 text-emerald-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-3">
          <button
            onClick={() => window.location.reload()}
            className="w-full h-11 rounded-xl bg-sky-500 hover:bg-sky-400 text-white font-bold text-sm transition-colors cursor-pointer"
          >
            Réessayer
          </button>
          <Link
            href="/"
            className="w-full h-11 rounded-xl border border-border text-slate-300 hover:text-white hover:border-slate-600 font-semibold text-sm transition-colors inline-flex items-center justify-center"
          >
            Retour à l&apos;accueil
          </Link>
        </div>
      </div>
    </div>
  );
}
