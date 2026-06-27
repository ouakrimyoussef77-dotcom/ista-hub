export function OFPPTWatermark() {
  return (
    <div
      className="absolute inset-0 pointer-events-none select-none overflow-hidden z-[1]"
      aria-hidden="true"
    >
      <style>{`
        @keyframes watermarkFadeIn {
          0% {
            opacity: 0;
          }
          100% {
            opacity: 1;
          }
        }
      `}</style>

      {/* Subtle blue/cyan radial glow behind the watermark */}
      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none z-0"
        style={{
          width: "min(120vw, 900px)",
          height: "min(120vw, 900px)",
          background: "var(--watermark-glow)",
          filter: "blur(100px)",
          animation: "watermarkFadeIn 4s ease-out forwards",
        }}
      />

      {/* Centered Watermark Logo */}
      <div
        className="absolute left-1/2 top-1/2 pointer-events-none select-none z-10"
        style={{
          width: "min(100vw, 700px)",
          aspectRatio: "2/1",
          transform: "translate(-50%, -50%) scale(2.2)", // Scale: 220%
          filter: "blur(14px)", // Blur: 14px
          opacity: "var(--watermark-opacity)",
          mixBlendMode: "var(--watermark-blend)" as any, // Blend modes
          animation: "watermarkFadeIn 5s ease-out forwards",
        }}
      >
        <OFPPTSymbol />
      </div>

      {/* Soft vignette overlay to blend edges seamlessly */}
      <div
        className="absolute inset-0 pointer-events-none z-25"
        style={{
          background: "var(--watermark-vignette)",
        }}
      />
    </div>
  );
}

export function OFPPTSymbol() {
  return (
    <svg
      viewBox="0 0 400 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full"
    >
      <defs>
        <linearGradient id="diamondGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="50%" stopColor="#06B6D4" />
          <stop offset="100%" stopColor="#6366F1" />
        </linearGradient>
      </defs>
      {/* Left Diamond */}
      <rect
        x="80"
        y="60"
        width="80"
        height="80"
        rx="1"
        transform="rotate(45 120 100)"
        stroke="url(#diamondGrad)"
        strokeWidth="15"
        strokeLinejoin="miter"
      />
      {/* Middle Diamond */}
      <rect
        x="160"
        y="60"
        width="80"
        height="80"
        rx="1"
        transform="rotate(45 200 100)"
        stroke="url(#diamondGrad)"
        strokeWidth="15"
        strokeLinejoin="miter"
      />
      {/* Right Diamond */}
      <rect
        x="240"
        y="60"
        width="80"
        height="80"
        rx="1"
        transform="rotate(45 280 100)"
        stroke="url(#diamondGrad)"
        strokeWidth="15"
        strokeLinejoin="miter"
      />
    </svg>
  );
}
