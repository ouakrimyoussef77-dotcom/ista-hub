"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

export default function ScrollReveal() {
  const pathname = usePathname();
  const mutationRef = useRef<MutationObserver | null>(null);

  useEffect(() => {
    const revealElements = document.querySelectorAll(".reveal");
    if (revealElements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("reveal-active");
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -50px 0px" }
    );

    const observeElements = () => {
      document.querySelectorAll(".reveal").forEach((el) => {
        observer.observe(el);
      });
    };

    observeElements();

    mutationRef.current = new MutationObserver(() => {
      observeElements();
    });

    mutationRef.current.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      if (mutationRef.current) {
        mutationRef.current.disconnect();
      }
    };
  }, [pathname]);

  return null;
}
