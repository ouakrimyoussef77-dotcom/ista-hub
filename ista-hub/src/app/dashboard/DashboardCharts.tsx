"use client";

import { useState, useEffect } from "react";
import {
  TrendingUp,
  BarChart3,
  Compass,
  BookOpen,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  AreaChart,
  Area,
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

const COLORS = ["#2563EB", "#06B6D4", "#10B981", "#F59E0B"];
const RESOURCE_COLORS = ["#2563EB", "#06B6D4", "#10B981", "#F59E0B"];

const chartTooltipStyle = {
  background: "var(--surface)",
  border: "1px solid var(--border)",
  borderRadius: "12px",
  fontSize: "12px",
  boxShadow: "var(--shadow-lg)",
  padding: "8px 12px",
};

interface DashboardChartsProps {
  attendanceData: any[];
  gradeData: any[];
  clubData: any[];
  resourceUsage: any[];
}

export default function DashboardCharts({
  attendanceData,
  gradeData,
  clubData,
  resourceUsage,
}: DashboardChartsProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  if (!mounted) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="surface-card p-6"><div className="h-64" /></div>
        <div className="surface-card p-6"><div className="h-64" /></div>
      </div>
    );
  }

  return (
    <>
      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Attendance Trend */}
        <div className="surface-card p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-primary">
                <TrendingUp size={18} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground">
                  Taux de Présence
                </h3>
                <p className="text-xs text-text-muted mt-0.5">
                  Évolution sur l&apos;année académique
                </p>
              </div>
            </div>
          </div>
          <div className="h-64" style={{ minHeight: "256px" }}>
            {attendanceData.length > 0 ? (
            <ResponsiveContainer width="100%" height={256}>
              <AreaChart data={attendanceData}>
                <defs>
                  <linearGradient id="attendanceGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 11, fill: "var(--text-muted)" }}
                  axisLine={{ stroke: "var(--border)" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "var(--text-muted)" }}
                  axisLine={false}
                  tickLine={false}
                  domain={[75, 100]}
                />
                <Tooltip contentStyle={chartTooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="taux"
                  stroke="#2563EB"
                  strokeWidth={2}
                  fill="url(#attendanceGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-text-muted">
                Aucune donnée de présence disponible
              </div>
            )}
          </div>
        </div>

        {/* Grades Distribution */}
        <div className="surface-card p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-warning/20 to-warning/5 flex items-center justify-center text-warning">
                <BarChart3 size={18} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground">
                  Performance Académique
                </h3>
                <p className="text-xs text-text-muted mt-0.5">
                  Moyennes par module
                </p>
              </div>
            </div>
          </div>
          <div className="h-64" style={{ minHeight: "256px" }}>
            {gradeData.length > 0 ? (
              <ResponsiveContainer width="100%" height={256}>
                <BarChart data={gradeData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis
                    type="number"
                    domain={[0, 20]}
                    tick={{ fontSize: 11, fill: "var(--text-muted)" }}
                    axisLine={{ stroke: "var(--border)" }}
                    tickLine={false}
                  />
                  <YAxis
                    dataKey="module"
                    type="category"
                    tick={{ fontSize: 11, fill: "var(--text-muted)" }}
                    axisLine={false}
                    tickLine={false}
                    width={140}
                  />
                  <Tooltip contentStyle={chartTooltipStyle} formatter={(value) => [`${value}/20`, "Moyenne"]} />
                  <Bar dataKey="average" radius={[0, 6, 6, 0]} fill="#F59E0B" fillOpacity={0.8} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-text-muted">
                Aucune donnée de note disponible
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Second Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Club Participation */}
        <div className="surface-card p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-success/20 to-success/5 flex items-center justify-center text-success">
                <Compass size={18} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground">
                  Participation aux Clubs
                </h3>
                <p className="text-xs text-text-muted mt-0.5">
                  Membres par club
                </p>
              </div>
            </div>
          </div>
          <div className="h-64" style={{ minHeight: "256px" }}>
            {clubData.length > 0 ? (
              <ResponsiveContainer width="100%" height={256}>
                <BarChart data={clubData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis
                    type="number"
                    tick={{ fontSize: 11, fill: "var(--text-muted)" }}
                    axisLine={{ stroke: "var(--border)" }}
                    tickLine={false}
                  />
                  <YAxis
                    dataKey="name"
                    type="category"
                    tick={{ fontSize: 11, fill: "var(--text-muted)" }}
                    axisLine={false}
                    tickLine={false}
                    width={100}
                  />
                  <Tooltip contentStyle={chartTooltipStyle} />
                  <Bar dataKey="membres" radius={[0, 6, 6, 0]}>
                    {clubData.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                        fillOpacity={0.8}
                      />
                    ))}
                  </Bar>
                </BarChart>
            </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-text-muted">
                Aucun club disponible
              </div>
            )}
          </div>
        </div>

        {/* Resource Overview */}
        <div className="surface-card p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent/20 to-accent/5 flex items-center justify-center text-accent">
                <BookOpen size={18} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground">
                  Ressources Disponibles
                </h3>
                <p className="text-xs text-text-muted mt-0.5">
                  Médiathèque de la plateforme
                </p>
              </div>
            </div>
            <Link href="/resources">
              <Button variant="ghost" size="sm" className="text-xs gap-1">
                Voir tout <ArrowRight size={12} />
              </Button>
            </Link>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-8">
            <div className="h-56 w-56" style={{ minHeight: "224px", minWidth: "224px" }}>
              {resourceUsage.length > 0 ? (
              <ResponsiveContainer width="100%" height={224}>
                <PieChart>
                  <Pie
                    data={resourceUsage}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {resourceUsage.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={RESOURCE_COLORS[index % RESOURCE_COLORS.length]}
                        fillOpacity={0.85}
                      />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={chartTooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-sm text-text-muted">
                  Aucune ressource
                </div>
              )}
            </div>
            <div className="space-y-3">
              {resourceUsage.map((item, i) => (
                <div key={i} className="flex items-center gap-3 min-w-[180px]">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: RESOURCE_COLORS[i] }}
                  />
                  <span className="text-sm text-foreground flex-1">{item.name}</span>
                  <span className="text-sm font-semibold text-foreground">{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
