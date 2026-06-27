"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";

interface HeroParallaxProps {
  src: string;
  alt: string;
  badgeText?: string;
  subTitle?: string;
  title?: string;
  description?: string;
}

export default function HeroParallax({
  src,
  alt,
  badgeText,
  subTitle,
  title,
  description,
}: HeroParallaxProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    
    // Calculate relative cursor position from the center (-0.5 to 0.5)
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    
    setCoords({ x, y });
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setCoords({ x: 0, y: 0 });
  };

  // Desktop interactive angles; otherwise static -8deg rotateY
  const rotateY = isHovered ? coords.x * 20 : -8;
  const rotateX = isHovered ? coords.y * -20 : 0;
  
  // Parallax translation for the image (opposite to mouse)
  const translateImageX = isHovered ? coords.x * -10 : 0;
  const translateImageY = isHovered ? coords.y * -10 : 0;

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="relative w-full max-w-[420px] aspect-square rounded-[24px] shadow-2xl overflow-hidden group cursor-pointer transform-gpu"
      style={{
        perspective: "1200px",
        transform: `rotateY(${rotateY}deg) rotateX(${rotateX}deg)`,
        transition: isHovered 
          ? "transform 0.1s cubic-bezier(0.25, 1, 0.5, 1)" 
          : "transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)",
      }}
    >
      {/* Background Image Container with opposite movement */}
      <div 
        className="absolute inset-0 w-[110%] h-[110%] -left-[5%] -top-[5%] transition-transform duration-700 ease-out transform-gpu"
        style={{
          transform: `translate3d(${translateImageX}px, ${translateImageY}px, 0) scale(${isHovered ? 1.08 : 1.02})`,
        }}
      >
        <Image
          src={src}
          alt={alt}
          fill
          priority
          sizes="(max-width:768px) 100vw, (max-width:1200px) 50vw, 33vw"
          quality={75}
          className="object-cover"
        />
      </div>
      
      {/* Smooth Dark Gradient Overlays for Readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/30 to-transparent z-10 pointer-events-none" />
      
      {/* Interactive Micro-Glass Overlay */}
      <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-15 pointer-events-none backdrop-blur-[1px] border border-white/10 rounded-[24px]" />

      {badgeText && (
        <div className="absolute top-4 left-4 z-20 pointer-events-none">
          <span className="bg-white/95 text-sky-700 font-extrabold shadow-md border border-white/50 select-none px-3 py-1 rounded-xl text-xs">
            {badgeText}
          </span>
        </div>
      )}

      <div className="absolute bottom-6 left-6 right-6 z-20 text-white space-y-1 pointer-events-none">
        {subTitle && (
          <span className="text-[10px] font-bold uppercase tracking-widest text-sky-400">
            {subTitle}
          </span>
        )}
        {title && <h3 className="text-lg font-bold">{title}</h3>}
        {description && (
          <p className="text-xs text-slate-300 leading-relaxed font-medium">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}
