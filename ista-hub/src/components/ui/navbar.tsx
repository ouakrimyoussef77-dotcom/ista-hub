"use client";

import { useEffect, useState, useCallback } from "react";
import { Menu, X, ChevronUp } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { ThemeSwitcher } from "@/components/ui/theme-switcher";
import { Button } from "@/components/ui/button";

const SECTION_IDS = ["features", "chiffres", "actualites", "filieres", "campus", "faq", "contact"];
const NAV_LABELS = ["Fonctionnalités", "Chiffres", "Actualités", "Filières", "Campus", "FAQ", "Contact"];
const HREF_MAP: Record<string, string> = {
  Fonctionnalités: "features",
  Chiffres: "chiffres",
  Actualités: "actualites",
  Filières: "filieres",
  Campus: "campus",
  FAQ: "faq",
  Contact: "contact",
};

interface NavbarProps {
  isAuthenticated: boolean;
}

export function Navbar({ isAuthenticated }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? Math.min((scrollTop / docHeight) * 100, 100) : 0);
      setScrolled(scrollTop > 50);
      setShowBackToTop(scrollTop > 300);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const observers: IntersectionObserver[] = [];

    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActiveSection(id);
        },
        { rootMargin: "-40% 0px -55% 0px", threshold: 0 }
      );
      observer.observe(el);
      observers.push(observer);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  const handleNavClick = useCallback((e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    const el = document.getElementById(href);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <>
      {/* Scroll progress bar */}
      <div
        className="fixed top-0 left-0 h-[3px] z-[10000] pointer-events-none"
        style={{
          width: `${scrollProgress}%`,
          background: "linear-gradient(90deg, #3B82F6, #06B6D4, #6366F1, #3B82F6)",
          backgroundSize: "300% 100%",
          animation: "progressGradient 4s ease infinite",
          transition: "width 50ms linear",
        }}
      />

      {/* Navbar */}
      <header
        className={`fixed top-0 left-0 w-full z-[9999] transition-all duration-300 ease-out ${
          scrolled
            ? "bg-[rgba(5,15,35,0.75)] backdrop-blur-[20px] border-b border-white/10 shadow-xl shadow-black/10"
            : "bg-[rgba(5,15,35,0.3)] backdrop-blur-[12px] border-b border-transparent"
        }`}
      >
        <div
          className={`max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between transition-all duration-300 ease-out ${
            scrolled ? "h-[72px]" : "h-[90px]"
          }`}
        >
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2.5 font-bold text-xl tracking-tight text-white focus-visible:ring-2 focus-visible:ring-primary rounded-lg outline-none group"
            aria-label="ISTA Hub Accueil"
          >
            <div className="relative w-9 h-9 sm:w-10 sm:h-10 lg:w-12 lg:h-12 shrink-0 rounded-xl overflow-hidden shadow-md shadow-primary/20 transition-transform duration-300 group-hover:scale-105">
              <Image
                src="/images/ofppt-logo.jpg"
                alt="OFPPT"
                fill
                sizes="(max-width:640px) 36px, (max-width:1024px) 40px, 48px"
                className="object-cover"
                priority
              />
            </div>
            <div className="flex flex-col">
              <span className="bg-gradient-to-r from-white to-white/80 bg-clip-text text-transparent font-black tracking-wide leading-tight text-sm sm:text-base">
                ISTA Hub
              </span>
              <span className="text-[9px] sm:text-[10px] font-bold text-white/50 tracking-wider uppercase leading-tight hidden sm:block">
                Plateforme Académique
              </span>
            </div>
          </Link>

          {/* Desktop navigation pills */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Navigation principale">
            {NAV_LABELS.map((label) => {
              const sectionId = HREF_MAP[label];
              return (
                <a
                  key={label}
                  href={`#${sectionId}`}
                  onClick={(e) => handleNavClick(e, sectionId)}
                  className={`relative px-3 py-2 rounded-full text-sm font-semibold tracking-wide transition-all duration-300 cursor-pointer ${
                    activeSection === sectionId
                      ? "bg-primary/20 text-primary border border-primary/30 shadow-[0_0_20px_rgba(59,130,246,0.2)]"
                      : "text-white/60 hover:text-white hover:bg-white/10 border border-white/10 hover:border-primary/40 hover:scale-[1.04] hover:shadow-[0_0_16px_rgba(59,130,246,0.12)]"
                  }`}
                >
                  {label}
                  {activeSection === sectionId && (
                    <span className="absolute -bottom-[3px] left-1/2 -translate-x-1/2 w-[18px] h-[2.5px] bg-primary rounded-full" />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeSwitcher />
            <Link href={isAuthenticated ? "/dashboard" : "/login"}>
              <Button
                size="sm"
                className="font-bold shadow-lg shadow-primary/30 hover:shadow-[0_0_30px_rgba(37,99,235,0.4)] hover:scale-105 active:scale-95 transition-all duration-300"
              >
                {isAuthenticated ? "Accéder au Tableau" : "Se Connecter"}
              </Button>
            </Link>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden flex items-center justify-center w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white hover:bg-white/20 transition-all duration-300"
              aria-label={mobileMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/10 bg-[rgba(5,15,35,0.95)] backdrop-blur-[20px]">
            <nav className="px-4 py-4 flex flex-col gap-1.5">
              {NAV_LABELS.map((label) => {
                const sectionId = HREF_MAP[label];
                return (
                  <a
                    key={label}
                    href={`#${sectionId}`}
                    onClick={(e) => handleNavClick(e, sectionId)}
                    className={`px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-300 ${
                      activeSection === sectionId
                        ? "bg-primary/20 text-primary border border-primary/30"
                        : "text-white/70 hover:text-white hover:bg-white/10 border border-transparent"
                    }`}
                  >
                    {label}
                  </a>
                );
              })}
            </nav>
          </div>
        )}
      </header>

      {/* Back to top button */}
      <button
        onClick={scrollToTop}
        aria-label="Retour en haut"
        className={`fixed bottom-6 left-6 z-[9999] w-12 h-12 rounded-full flex items-center justify-center bg-white/80 dark:bg-white/10 backdrop-blur-lg border border-primary/20 dark:border-white/20 shadow-lg shadow-primary/10 dark:shadow-black/20 text-primary dark:text-white transition-all duration-300 ease-out hover:bg-primary/15 dark:hover:bg-primary/20 hover:border-primary/40 dark:hover:border-primary/30 hover:shadow-[0_0_30px_rgba(37,99,235,0.25)] hover:scale-110 active:scale-90 ${
          showBackToTop
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 translate-y-4 pointer-events-none"
        }`}
      >
        <ChevronUp size={24} />
      </button>
    </>
  );
}
