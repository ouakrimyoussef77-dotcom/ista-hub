import Link from "next/link";
import Image from "next/image";
import { MapPin, Mail, Phone, ArrowUpRight } from "lucide-react";

const footerLinks = [
  {
    title: "Navigation",
    links: [
      { label: "Accueil", href: "/" },
      { label: "Fonctionnalités", href: "#features" },
      { label: "Filières", href: "#filieres" },
      { label: "Actualités", href: "#actualites" },
      { label: "Campus", href: "#campus" },
      { label: "FAQ", href: "#faq" },
      { label: "Contact", href: "#contact" },
    ],
  },
  {
    title: "Filières",
    links: [
      { label: "Développement Digital", href: "#filieres" },
      { label: "Infrastructure Digitale", href: "#filieres" },
      { label: "Administration Réseaux", href: "#filieres" },
      { label: "Gestion des Entreprises", href: "#filieres" },
    ],
  },
  {
    title: "Légale",
    links: [
      { label: "Politique de Confidentialité", href: "#" },
      { label: "Conditions d'Utilisation", href: "#" },
      { label: "Mentions Légales", href: "#" },
      { label: "Support Académique", href: "#contact" },
    ],
  },
];

const socials = [
  { label: "LinkedIn", href: "#" },
  { label: "YouTube", href: "#" },
  { label: "Facebook", href: "#" },
  { label: "Instagram", href: "#" },
];

export function FooterSection() {
  return (
    <footer className="relative mt-24" aria-label="Pied de page">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/[0.02] to-primary/[0.04] pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
        <div className="py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8">
          <div className="lg:col-span-2 space-y-5">
            <Link href="/" className="flex items-center gap-3 group" aria-label="ISTA Hub Accueil">
              <div className="relative w-10 h-10 sm:w-12 sm:h-12 shrink-0 rounded-xl overflow-hidden shadow-lg shadow-primary/20 group-hover:shadow-primary/30 transition-shadow">
                <Image
                  src="/images/ofppt-logo.jpg"
                  alt="OFPPT"
                  fill
                  sizes="48px"
                  className="object-cover"
                />
              </div>
              <div>
                <span className="text-lg sm:text-xl font-black text-foreground tracking-tight">
                  ISTA Hub
                </span>
                <span className="block text-[10px] font-bold text-text-muted tracking-widest uppercase">
                  Plateforme Académique
                </span>
              </div>
            </Link>

            <p className="text-sm text-text-secondary leading-relaxed max-w-sm">
              La plateforme académique de l&apos;ISTA Kasba Tadla. Digitalisons ensemble l&apos;avenir de la formation professionnelle au Maroc.
            </p>

            <div className="flex gap-3">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-text-muted hover:text-primary hover:border-primary/30 hover:bg-primary/5 transition-all duration-300"
                  aria-label={s.label}
                >
                  <span className="text-[10px] font-extrabold">{s.label[0]}</span>
                </a>
              ))}
            </div>

            <div className="space-y-2.5 text-sm text-text-secondary">
              <div className="flex items-center gap-2.5">
                <MapPin size={14} className="text-text-muted shrink-0" />
                <span>Avenue Mohammed V, Kasba Tadla</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail size={14} className="text-text-muted shrink-0" />
                <a href="mailto:contact.kasbatadla@ofppt.ma" className="hover:text-primary transition-colors">contact.kasbatadla@ofppt.ma</a>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone size={14} className="text-text-muted shrink-0" />
                <span>+212 5 23 48 20 20</span>
              </div>
            </div>
          </div>

          {footerLinks.map((col) => (
            <div key={col.title}>
              <h4 className="text-sm font-bold text-foreground mb-5">{col.title}</h4>
              <ul className="space-y-3">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-text-secondary hover:text-primary transition-colors duration-200 flex items-center gap-1 group/link"
                    >
                      {link.label}
                      <ArrowUpRight className="w-3 h-3 opacity-0 -translate-y-1 group-hover/link:opacity-100 group-hover/link:translate-y-0 transition-all duration-200" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-white/5 py-6 sm:py-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-medium text-text-secondary">
            <div className="flex items-center gap-2">
              <span className="text-foreground font-bold tracking-wide">ISTA Hub</span>
              <span className="text-text-muted">|</span>
              <span>© {new Date().getFullYear()} OFPPT Kasba Tadla. Tous droits réservés.</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="hidden sm:inline text-text-muted">Conçu avec ❤️ pour la formation professionnelle</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
