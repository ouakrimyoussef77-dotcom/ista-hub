"use client";

import { useMemo } from "react";

const COLORS = ["#3B82F6", "#60A5FA", "#93C5FD"];
const PARTICLE_COUNT = 40;

interface Particle {
  id: number;
  left: string;
  top: string;
  size: number;
  color: string;
  duration: number;
  delay: number;
  driftX: number;
  driftY: number;
}

export function FloatingParticles() {
  const particles = useMemo<Particle[]>(() => {
    const result: Particle[] = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const hash = (i * 7919 + 104729) % 100000;
      result.push({
        id: i,
        left: `${(hash * 7.3) % 100}%`,
        top: `${(hash * 13.7) % 100}%`,
        size: 1 + (hash % 4) * 0.4,
        color: COLORS[i % COLORS.length],
        duration: 18 + (hash % 20) * 2,
        delay: (hash % 12) * -1.5,
        driftX: -30 + (hash % 60),
        driftY: -25 + (hash % 50),
      });
    }
    return result;
  }, []);

  const stars = useMemo<Particle[]>(() => {
    const result: Particle[] = [];
    for (let i = 0; i < 25; i++) {
      const hash = (i * 1337 + 42) % 100000;
      result.push({
        id: i + 200,
        left: `${(hash * 11.3) % 100}%`,
        top: `${(hash * 17.7) % 100}%`,
        size: 1.5 + (hash % 2) * 0.5,
        color: "#ffffff",
        duration: 4 + (hash % 4),
        delay: (hash % 10) * -0.6,
        driftX: 0,
        driftY: 0,
      });
    }
    return result;
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-[5]" aria-hidden="true">
      <style>{`
        @keyframes floatDrift {
          0% { transform: translate(0, 0) scale(0.4); opacity: 0; }
          20% { opacity: var(--p-opacity); transform: translate(0, 0) scale(1); }
          50% { transform: translate(calc(var(--drift-x) * 0.4), calc(var(--drift-y) * 0.4)) scale(0.9); }
          80% { opacity: var(--p-opacity); }
          100% { transform: translate(var(--drift-x), var(--drift-y)) scale(0.3); opacity: 0; }
        }
        @keyframes starTwinkle {
          0%, 100% { opacity: 0.1; transform: scale(0.6); }
          25% { opacity: 0.6; transform: scale(1.15); }
          50% { opacity: 0.2; transform: scale(0.8); }
          75% { opacity: 0.5; transform: scale(1.05); }
        }
      `}</style>

      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute rounded-full"
          style={{
            left: p.left,
            top: p.top,
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            opacity: 0,
            animation: `floatDrift ${p.duration}s cubic-bezier(0.25, 1, 0.5, 1) infinite`,
            animationDelay: `${p.delay}s`,
            "--p-opacity": (0.08 + (p.id % 5) * 0.04).toString(),
            "--drift-x": `${p.driftX}px`,
            "--drift-y": `${p.driftY}px`,
          } as React.CSSProperties}
        />
      ))}

      {stars.map((s) => (
        <div
          key={s.id}
          className="absolute rounded-full"
          style={{
            left: s.left,
            top: s.top,
            width: s.size,
            height: s.size,
            backgroundColor: "#ffffff",
            boxShadow: "0 0 3px rgba(255,255,255,0.3), 0 0 6px rgba(59,130,246,0.1)",
            animation: `starTwinkle ${s.duration}s ease-in-out infinite`,
            animationDelay: `${s.delay}s`,
          }}
        />
      ))}
    </div>
  );
}
