"use client";

import { useState, useMemo } from "react";
import { ChevronDown, Search, HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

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
  {
    question: "Puis-je imprimer mon relevé de notes ?",
    answer: "Oui, depuis la section 'Notes', vous trouverez un bouton d'exportation qui vous permet de générer un document PDF de votre relevé de notes officiel.",
  },
  {
    question: "Comment sont gérées mes données personnelles ?",
    answer: "Vos données sont traitées conformément à la loi 09-08 relative à la protection des données personnelles. L'OFPPT s'engage à ne pas partager vos informations avec des tiers sans votre consentement explicite.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredItems = useMemo(
    () =>
      faqItems.filter(
        (item) =>
          item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.answer.toLowerCase().includes(searchQuery.toLowerCase())
      ),
    [searchQuery]
  );

  return (
    <section id="faq" className="space-y-12 pt-12" aria-label="FAQ">
      <div className="text-center space-y-4 reveal">
        <Badge className="bg-primary/10 text-primary border-primary/25 px-4 py-1.5 font-bold uppercase tracking-wider text-xs rounded-full">
          FAQ
        </Badge>
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-foreground tracking-tight">
          Questions Fréquentes
        </h2>
        <p className="text-text-secondary text-sm sm:text-base max-w-2xl mx-auto font-medium">
          Tout ce que vous devez savoir sur la plateforme ISTA Hub. Trouvez rapidement des réponses à vos questions.
        </p>
      </div>

      <div className="max-w-2xl mx-auto space-y-6">
        <div className="relative reveal">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher dans la FAQ..."
            className="pl-11 h-12 text-sm bg-white/5 border-white/10 rounded-2xl focus-visible:ring-primary focus-visible:border-primary"
            aria-label="Rechercher dans la FAQ"
          />
        </div>

        <div className="space-y-3 reveal">
          {filteredItems.length === 0 ? (
            <div className="text-center py-12">
              <HelpCircle className="w-12 h-12 text-text-muted mx-auto mb-4 opacity-50" />
              <p className="text-text-muted font-medium">Aucun résultat trouvé pour &ldquo;{searchQuery}&rdquo;</p>
              <button
                onClick={() => setSearchQuery("")}
                className="text-primary text-sm font-bold mt-2 hover:underline cursor-pointer"
              >
                Effacer la recherche
              </button>
            </div>
          ) : (
            filteredItems.map((item, i) => (
              <div
                key={i}
                className={`group rounded-2xl overflow-hidden transition-all duration-300 ${
                  openIndex === i ? "shadow-lg shadow-primary/5" : ""
                }`}
                style={{
                  background: "linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)",
                  backdropFilter: "blur(12px)",
                  WebkitBackdropFilter: "blur(12px)",
                  border: `1px solid ${openIndex === i ? "rgba(59,130,246,0.2)" : "rgba(255,255,255,0.06)"}`,
                }}
              >
                <button
                  onClick={() => setOpenIndex(openIndex === i ? null : i)}
                  className="flex items-center justify-between w-full p-5 sm:p-6 text-left cursor-pointer"
                  aria-expanded={openIndex === i}
                >
                  <span className="text-sm sm:text-base font-semibold text-foreground pr-4 leading-relaxed">
                    {item.question}
                  </span>
                  <ChevronDown
                    size={18}
                    className={cn(
                      "text-text-muted shrink-0 transition-transform duration-300",
                      openIndex === i && "rotate-180 text-primary"
                    )}
                  />
                </button>
                <div
                  className={`overflow-hidden transition-all duration-300 ${
                    openIndex === i ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
                  }`}
                >
                  <div className="px-5 sm:px-6 pb-5 sm:pb-6">
                    <div className="w-8 h-0.5 bg-primary/30 rounded-full mb-3" />
                    <p className="text-sm text-text-secondary leading-relaxed font-medium">
                      {item.answer}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="text-center pt-4 reveal">
          <p className="text-sm text-text-muted font-medium">
            Vous ne trouvez pas votre réponse ?{" "}
            <a href="#contact" className="text-primary font-bold hover:underline">
              Contactez-nous
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
