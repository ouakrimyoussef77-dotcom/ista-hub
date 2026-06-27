import { TrendingUp, Users, GraduationCap, BookOpen, Calendar, Layers } from "lucide-react";
import { CountUp } from "@/components/ui/count-up";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const chiffres = [
  { label: "Taux d'Assiduité", value: 95.8, suffix: "%", icon: TrendingUp, color: "bg-success/10 text-success border-success/20", decimals: 1 },
  { label: "Stagiaires Formés", value: 1250, suffix: "+", icon: Users, color: "bg-primary/10 text-primary border-primary/20" },
  { label: "Formateurs Experts", value: 85, suffix: "+", icon: GraduationCap, color: "bg-info/10 text-info border-info/20" },
  { label: "Filières Proposées", value: 4, suffix: "", icon: BookOpen, color: "bg-warning/10 text-warning border-warning/20" },
  { label: "Événements Annuels", value: 24, suffix: "+", icon: Calendar, color: "bg-danger/10 text-danger border-danger/20" },
  { label: "Groupes de Cours", value: 48, suffix: "", icon: Layers, color: "bg-accent/10 text-accent border-accent/20" },
];

export function ChiffresSection() {
  return (
    <section id="chiffres" className="space-y-12 pt-12" aria-label="Chiffres">
      <div className="text-center space-y-4 reveal">
        <Badge className="bg-primary/10 text-primary border-primary/25 px-4 py-1.5 font-bold uppercase tracking-wider text-xs rounded-full">
          Métriques Institutionnelles
        </Badge>
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-foreground tracking-tight">
          L&apos;Établissement en Chiffres
        </h2>
        <p className="text-text-secondary text-sm sm:text-base max-w-2xl mx-auto font-medium">
          Aperçu en temps réel des indicateurs clés de performance de l&apos;institut de formation professionnelle.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5">
        {chiffres.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={index}
              className="group relative rounded-2xl p-5 sm:p-6 flex flex-col items-center justify-center text-center overflow-hidden transition-all duration-500 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-primary/10 reveal"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-2xl"
                style={{
                  background: "radial-gradient(circle at 50% 50%, rgba(37,99,235,0.15) 0%, transparent 70%)",
                }}
              />
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none rounded-2xl"
                style={{
                  background: "linear-gradient(135deg, transparent 40%, rgba(255,255,255,0.06) 50%, transparent 60%)",
                  backgroundSize: "200% 200%",
                }}
              />

              <div className={cn("p-3 rounded-2xl border transition-all duration-500 group-hover:scale-110 group-hover:shadow-lg relative z-10", stat.color)}>
                <Icon size={20} />
              </div>
              <h4 className="text-2xl sm:text-3xl font-black text-foreground mt-4 tracking-tight relative z-10">
                <CountUp end={stat.value} suffix={stat.suffix} decimals={"decimals" in stat ? (stat as any).decimals : 0} />
              </h4>
              <p className="text-[10px] sm:text-[11px] font-bold text-text-secondary uppercase tracking-widest mt-1.5 text-center relative z-10">
                {stat.label}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
