"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface ImageFadeCarouselProps {
  images: string[];
  intervalMs?: number;
  className?: string;
  imageClassName?: string;
  overlayClassName?: string;
  priority?: boolean;
  showIndicators?: boolean;
  children?: React.ReactNode;
}

export function ImageFadeCarousel({
  images,
  intervalMs = 5000,
  className,
  imageClassName,
  overlayClassName,
  priority = false,
  showIndicators = true,
  children,
}: ImageFadeCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (images.length <= 1) return;

    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % images.length);
    }, intervalMs);

    return () => clearInterval(timer);
  }, [images.length, intervalMs]);

  return (
    <div className={cn("relative overflow-hidden", className)}>
      {images.map((src, index) => (
        <Image
          key={src}
          src={src}
          alt=""
          fill
          priority={priority && index === 0}
          sizes="100vw"
          className={cn(
            "object-cover transition-opacity duration-1000 ease-in-out",
            index === activeIndex ? "opacity-100" : "opacity-0",
            imageClassName
          )}
        />
      ))}

      <div
        className={cn(
          "absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-black/60",
          overlayClassName
        )}
        aria-hidden
      />

      {children}

      {showIndicators && images.length > 1 && (
        <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 gap-2">
          {images.map((src, index) => (
            <button
              key={src}
              type="button"
              aria-label={`Slide ${index + 1}`}
              onClick={() => setActiveIndex(index)}
              className={cn(
                "h-1.5 rounded-full transition-all duration-300",
                index === activeIndex
                  ? "w-6 bg-white"
                  : "w-1.5 bg-white/40 hover:bg-white/60"
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}
