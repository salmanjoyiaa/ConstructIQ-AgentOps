"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const chartPalette = ["#059669", "#d97706", "#0891b2", "#be123c", "#52525b"];

export function ProgressIntelligenceChart({
  data,
}: {
  data: { week: string; planned: number; actual: number; reports: number }[];
}) {
  return (
    <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
      <AreaChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
        <XAxis dataKey="week" stroke="#71717a" />
        <YAxis stroke="#71717a" />
        <Tooltip />
        <Area
          type="monotone"
          dataKey="planned"
          stroke="#d97706"
          fill="#fed7aa"
          strokeWidth={2}
        />
        <Area
          type="monotone"
          dataKey="actual"
          stroke="#059669"
          fill="#bbf7d0"
          strokeWidth={2}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function WorkflowMixChart({
  data,
}: {
  data: { name: string; value: number }[];
}) {
  return (
    <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius={58}
          outerRadius={92}
          paddingAngle={3}
        >
          {data.map((entry, index) => (
            <Cell
              key={entry.name}
              fill={chartPalette[index % chartPalette.length]}
            />
          ))}
        </Pie>
        <Tooltip />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function RiskSnapshotChart({
  data,
}: {
  data: { name: string; openRisks: number }[];
}) {
  return (
    <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
        <XAxis dataKey="name" hide />
        <YAxis stroke="#71717a" />
        <Tooltip />
        <Bar dataKey="openRisks" fill="#be123c" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
