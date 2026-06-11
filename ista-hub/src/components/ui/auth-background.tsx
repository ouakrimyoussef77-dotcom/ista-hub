"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";

interface AuthBackgroundProps {
  src: string;
  overlayClassName?: string;
  blur?: boolean;
}

export function AuthBackground({
  src,
  overlayClassName = "bg-black/70",
  blur = true,
}: AuthBackgroundProps) {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden" aria-hidden>
      <Image
        src={src}
        alt=""
        fill
        priority
        sizes="100vw"
        className={cn("object-cover scale-[1.02]", blur && "blur-[3px]")}
      />
      <div className={cn("absolute inset-0", overlayClassName)} />
    </div>
  );
}

export const authCardClassName =
  "w-full rounded-3xl border border-white/10 bg-slate-900/55 p-6 shadow-[0_24px_80px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:p-8";
