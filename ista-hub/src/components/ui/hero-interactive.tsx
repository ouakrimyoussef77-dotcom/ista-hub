"use client";

import { useEffect, useState, useCallback } from "react";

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

export function HeroInteractive() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState("");

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      setScrollProgress(Math.min(progress, 100));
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
    const el = document.getElementById(href);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  return (
    <>
      {/* Scroll progress bar */}
      <div className="scroll-progress" style={{ width: `${scrollProgress}%` }} />

      {/* Navigation pills (for mobile/desktop) */}
      <nav className="hidden md:flex items-center gap-1.5" aria-label="Navigation principale">
        {NAV_LABELS.map((label) => {
          const sectionId = HREF_MAP[label];
          return (
            <a
              key={label}
              href={`#${sectionId}`}
              onClick={(e) => handleNavClick(e, sectionId)}
              className={`nav-pill ${activeSection === sectionId ? "active" : ""}`}
            >
              {label}
            </a>
          );
        })}
      </nav>
    </>
  );
}
