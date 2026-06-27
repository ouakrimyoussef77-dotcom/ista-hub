"use client";

import { useState, useEffect } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface ProfileAttendanceChartProps {
  attendancePie: any[];
}

export default function ProfileAttendanceChart({ attendancePie }: ProfileAttendanceChartProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  if (!mounted) {
    return <div className="flex justify-center"><div className="h-48 w-48" style={{ minHeight: "192px", minWidth: "192px" }} /></div>;
  }

  if (!attendancePie?.length) {
    return <div className="flex justify-center"><div className="h-48 w-48 flex items-center justify-center text-sm text-text-muted" style={{ minHeight: "192px", minWidth: "192px" }}>Aucune donnée</div></div>;
  }

  return (
    <div className="flex justify-center">
      <div className="h-48 w-48" style={{ minHeight: "192px", minWidth: "192px" }}>
        <ResponsiveContainer width="100%" height={192}>
          <PieChart>
            <Pie data={attendancePie} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value">
              {attendancePie.map((_, i) => (
                <Cell key={i} fill={i === 0 ? "#10B981" : "#EF4444"} fillOpacity={0.85} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
