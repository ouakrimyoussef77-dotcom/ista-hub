export function HeroBackground() {
  return (
    <div 
      className="absolute inset-0 overflow-hidden pointer-events-none z-0" 
      aria-hidden="true"
    >
      <style>{`
        @keyframes ambientPulse1 {
          0%, 100% { opacity: 0.12; transform: scale(1) translate(0px, 0px); }
          50% { opacity: 0.20; transform: scale(1.08) translate(20px, -10px); }
        }
        @keyframes ambientPulse2 {
          0%, 100% { opacity: 0.08; transform: scale(1.05) translate(0px, 0px); }
          50% { opacity: 0.15; transform: scale(0.95) translate(-30px, 20px); }
        }
        @keyframes lightBeam1 {
          0% { transform: translateX(-100%) rotate(35deg); opacity: 0; }
          10% { opacity: 0.03; }
          90% { opacity: 0.03; }
          100% { transform: translateX(200%) rotate(35deg); opacity: 0; }
        }
      `}</style>

      {/* Theme-aware hero background gradient */}
      <div
        className="absolute inset-0 transition-colors duration-700"
        style={{
          background: "var(--hero-bg-start)",
        }}
      />

      {/* Moving Ambient Blue Background Lights */}
      <div
        className="absolute top-[15%] left-[10%] w-[600px] h-[600px] rounded-full transition-colors duration-700"
        style={{
          background: "radial-gradient(circle, var(--hero-ambient-blue) 0%, transparent 70%)",
          filter: "blur(140px)",
          animation: "ambientPulse1 14s ease-in-out infinite",
        }}
      />
      <div
        className="absolute bottom-[20%] right-[10%] w-[700px] h-[700px] rounded-full transition-colors duration-700"
        style={{
          background: "radial-gradient(circle, var(--hero-ambient-cyan) 0%, transparent 70%)",
          filter: "blur(160px)",
          animation: "ambientPulse2 18s ease-in-out infinite",
        }}
      />

      {/* Grid overlay — explicit theme colors */}
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{
          backgroundImage: `
            linear-gradient(var(--hero-grid-color) 1px, transparent 1px),
            linear-gradient(90deg, var(--hero-grid-color) 1px, transparent 1px)
          `,
          backgroundSize: "80px 80px",
        }}
      />

      {/* Light beam sweeps */}
      <div
        className="absolute top-[5%] left-0 w-[250px] h-[500px] opacity-0"
        style={{
          background: "linear-gradient(180deg, transparent 0%, rgba(59, 130, 246, 0.02) 50%, transparent 100%)",
          animation: "lightBeam1 22s ease-in-out infinite",
        }}
      />
    </div>
  );
}
