"use client";

import { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

interface ProfileGradesChartProps {
  grades: any[];
}

export default function ProfileGradesChart({ grades }: ProfileGradesChartProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  if (!mounted) {
    return <div className="h-64 mb-6" style={{ minHeight: "256px" }} />;
  }

  if (!grades?.length) {
    return <div className="h-64 mb-6 flex items-center justify-center text-sm text-text-muted" style={{ minHeight: "256px" }}>Aucune note disponible</div>;
  }

  return (
    <div className="h-64 mb-6" style={{ minHeight: "256px" }}>
      <ResponsiveContainer width="100%" height={256}>
        <BarChart data={grades}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis dataKey="module" tick={{ fontSize: 10, fill: "var(--text-muted)" }} angle={-20} textAnchor="end" height={60} />
          <YAxis domain={[0, 20]} tick={{ fontSize: 11, fill: "var(--text-muted)" }} />
          <Tooltip
            contentStyle={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "12px", fontSize: "12px" }}
            formatter={(value) => [`${value}/20`, "Note"]}
          />
          <Bar dataKey="average" radius={[4, 4, 0, 0]}>
            {grades.map((g, i) => (
              <Cell key={i} fill={g.average >= 10 ? "#10B981" : "#EF4444"} fillOpacity={0.8} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
