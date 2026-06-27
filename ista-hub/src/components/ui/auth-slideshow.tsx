"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { GraduationCap, Users, Calendar, Trophy, BookOpen } from "lucide-react";
import { OFPPTSymbol } from "@/components/ui/ofppt-watermark";

const IMAGES = [
  "/Campus.jpeg",
  "/Campus Life.jpeg",
  "/Workshops.jpeg",
  "/Resources.jpeg",
];

export function AuthSlideshow() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const imgContainerRef = useRef<HTMLDivElement>(null);
  
  // Parallax animation variables
  const currentPosRef = useRef({ x: 0, y: 0 });
  const targetPosRef = useRef({ x: 0, y: 0 });
  const requestRef = useRef<number | null>(null);

  // Auto rotate images every 6 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % IMAGES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  // Mouse parallax effect
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const { clientWidth, clientHeight } = document.documentElement;
      // Calculate relative position of mouse (-0.5 to 0.5)
      const relX = (e.clientX / clientWidth) - 0.5;
      const relY = (e.clientY / clientHeight) - 0.5;
      
      // Maximum movement of 20px in any direction (total 40px range)
      // Smooth interpolation limits speed and creates weight
      targetPosRef.current = {
        x: relX * 40,
        y: relY * 40,
      };
    };

    const updatePosition = () => {
      const lerpFactor = 0.08;
      const dx = targetPosRef.current.x - currentPosRef.current.x;
      const dy = targetPosRef.current.y - currentPosRef.current.y;

      currentPosRef.current.x += dx * lerpFactor;
      currentPosRef.current.y += dy * lerpFactor;

      if (imgContainerRef.current) {
        // Translate + scale up to prevent showing blank borders when moving
        imgContainerRef.current.style.transform = `translate(${currentPosRef.current.x}px, ${currentPosRef.current.y}px) scale(1.08)`;
      }

      requestRef.current = requestAnimationFrame(updatePosition);
    };

    window.addEventListener("mousemove", handleMouseMove);
    requestRef.current = requestAnimationFrame(updatePosition);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, []);

  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden bg-[#020817]">
      {/* Dynamic Slideshow Layer */}
      <div 
        ref={imgContainerRef} 
        className="absolute inset-0 w-full h-full transition-transform duration-300 ease-out will-change-transform"
      >
        {IMAGES.map((img, index) => (
          <motion.div
            key={img}
            className="absolute inset-0 w-full h-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: index === currentIndex ? 1 : 0 }}
            transition={{ duration: 1.2, ease: "easeInOut" }}
          >
            <Image
              src={img}
              alt={`ISTA Campus Image ${index + 1}`}
              fill
              priority={index === 0}
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 40vw, 50vw"
              style={{
                filter: "brightness(0.75) contrast(1.05) saturate(1.1)",
              }}
            />
          </motion.div>
        ))}
      </div>

      {/* Cinematic Linear Gradient Overlay */}
      <div 
        className="absolute inset-0 z-[2] pointer-events-none"
        style={{
          backgroundImage: "linear-gradient(90deg, rgba(2,8,23,.82), rgba(2,8,23,.55), rgba(2,8,23,.25))"
        }}
      />

      {/* OFPPT Watermark */}
      <div 
        className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden z-[3] mix-blend-soft-light"
        aria-hidden="true"
      >
        <div className="w-[100vw] max-w-[800px] aspect-[2/1] opacity-[0.03] blur-[10px] scale-[2.2] pointer-events-none select-none">
          <OFPPTSymbol />
        </div>
      </div>

      {/* FLOATING GLASS STATISTICS CARDS */}
      {/* 1. Stagiaires Card */}
      <motion.div
        className="absolute top-[18%] right-[10%] xl:right-[15%] bg-white/10 backdrop-blur-xl border border-white/10 rounded-2xl p-3 sm:p-4 shadow-lg shadow-black/25 flex items-center gap-3 text-white pointer-events-none select-none z-[4]"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{
          opacity: 1,
          scale: 1,
          y: [0, -10, 0],
          x: [0, 4, 0],
        }}
        transition={{
          opacity: { duration: 0.6, delay: 0.2 },
          scale: { duration: 0.6, delay: 0.2 },
          y: { duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0.1 },
          x: { duration: 8, repeat: Infinity, ease: "easeInOut", delay: 0.1 },
        }}
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/25 border border-blue-400/25 text-blue-300">
          <Users className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-bold text-white leading-none">1200+</p>
          <p className="text-[10px] font-semibold text-slate-300 mt-1 uppercase tracking-wider">Stagiaires</p>
        </div>
      </motion.div>

      {/* 2. Événements Card */}
      <motion.div
        className="absolute top-[38%] right-[5%] xl:right-[8%] bg-white/10 backdrop-blur-xl border border-white/10 rounded-2xl p-3 sm:p-4 shadow-lg shadow-black/25 flex items-center gap-3 text-white pointer-events-none select-none z-[4]"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{
          opacity: 1,
          scale: 1,
          y: [0, 12, 0],
          x: [0, -4, 0],
        }}
        transition={{
          opacity: { duration: 0.6, delay: 0.4 },
          scale: { duration: 0.6, delay: 0.4 },
          y: { duration: 8, repeat: Infinity, ease: "easeInOut", delay: 0.3 },
          x: { duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0.3 },
        }}
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/25 border border-emerald-400/25 text-emerald-300">
          <Calendar className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-bold text-white leading-none">24+</p>
          <p className="text-[10px] font-semibold text-slate-300 mt-1 uppercase tracking-wider">Événements</p>
        </div>
      </motion.div>

      {/* 3. Clubs Card */}
      <motion.div
        className="absolute bottom-[30%] right-[12%] xl:right-[18%] bg-white/10 backdrop-blur-xl border border-white/10 rounded-2xl p-3 sm:p-4 shadow-lg shadow-black/25 flex items-center gap-3 text-white pointer-events-none select-none z-[4]"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{
          opacity: 1,
          scale: 1,
          y: [0, -14, 0],
          x: [0, 5, 0],
        }}
        transition={{
          opacity: { duration: 0.6, delay: 0.6 },
          scale: { duration: 0.6, delay: 0.6 },
          y: { duration: 7, repeat: Infinity, ease: "easeInOut", delay: 0.5 },
          x: { duration: 9, repeat: Infinity, ease: "easeInOut", delay: 0.5 },
        }}
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-500/25 border border-purple-400/25 text-purple-300">
          <Trophy className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-bold text-white leading-none">15+</p>
          <p className="text-[10px] font-semibold text-slate-300 mt-1 uppercase tracking-wider">Clubs Actifs</p>
        </div>
      </motion.div>

      {/* 4. Ressources Card */}
      <motion.div
        className="absolute bottom-[14%] right-[6%] xl:right-[10%] bg-white/10 backdrop-blur-xl border border-white/10 rounded-2xl p-3 sm:p-4 shadow-lg shadow-black/25 flex items-center gap-3 text-white pointer-events-none select-none z-[4]"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{
          opacity: 1,
          scale: 1,
          y: [0, 10, 0],
          x: [0, -5, 0],
        }}
        transition={{
          opacity: { duration: 0.6, delay: 0.8 },
          scale: { duration: 0.6, delay: 0.8 },
          y: { duration: 9, repeat: Infinity, ease: "easeInOut", delay: 0.7 },
          x: { duration: 7, repeat: Infinity, ease: "easeInOut", delay: 0.7 },
        }}
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/25 border border-amber-400/25 text-amber-300">
          <BookOpen className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-bold text-white leading-none">100+</p>
          <p className="text-[10px] font-semibold text-slate-300 mt-1 uppercase tracking-wider">Ressources</p>
        </div>
      </motion.div>
    </div>
  );
}
