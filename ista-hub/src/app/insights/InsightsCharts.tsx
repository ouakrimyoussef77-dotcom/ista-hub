"use client";

import { useState, useEffect } from "react";
import { BarChart3, TrendingUp } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const COLORS = ["#2563EB", "#06B6D4", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#EC4899"];

interface InsightsChartsProps {
  overviewData: any[];
}

export default function InsightsCharts({ overviewData }: InsightsChartsProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  if (!mounted) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="surface-card p-6"><div className="h-72" /></div>
        <div className="surface-card p-6"><div className="h-64 w-64" /></div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Overview Bar Chart */}
      <div className="surface-card p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-primary">
            <BarChart3 size={18} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">Vue d&apos;Ensemble</h3>
            <p className="text-xs text-text-muted mt-0.5">Toutes les entités de la plateforme</p>
          </div>
        </div>
        <div className="h-72" style={{ minHeight: "288px" }}>
          {overviewData.length > 0 ? (
          <ResponsiveContainer width="100%" height={288}>
            <BarChart data={overviewData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "var(--text-muted)" }} />
              <YAxis tick={{ fontSize: 11, fill: "var(--text-muted)" }} />
              <Tooltip
                contentStyle={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "12px", fontSize: "12px" }}
              />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {overviewData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} fillOpacity={0.8} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-sm text-text-muted">
              Aucune donnée disponible
            </div>
          )}
        </div>
      </div>

      {/* Distribution Pie Chart */}
      <div className="surface-card p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-success/20 to-success/5 flex items-center justify-center text-success">
            <TrendingUp size={18} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">Répartition</h3>
            <p className="text-xs text-text-muted mt-0.5">Distribution des données</p>
          </div>
        </div>
        <div className="flex flex-col items-center">
          <div className="h-64 w-64" style={{ minHeight: "256px", minWidth: "256px" }}>
            {overviewData.length > 0 ? (
            <ResponsiveContainer width="100%" height={256}>
              <PieChart>
                <Pie data={overviewData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={3} dataKey="value">
                  {overviewData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} fillOpacity={0.85} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-text-muted">
                Aucune donnée disponible
              </div>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
            {overviewData.map((item, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-xs text-text-muted">{item.name}: <strong className="text-foreground">{item.value}</strong></span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
