"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CHART_COLORS, ChartTooltip } from "@/components/charts/ChartTooltip";
import type { FeatureVelocityPoint } from "@/types";

export interface FeatureVelocityChartProps {
  data: readonly FeatureVelocityPoint[];
}

/** Planned vs. delivered story points per sprint — delivery predictability. */
export function FeatureVelocityChart({ data }: FeatureVelocityChartProps) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data as FeatureVelocityPoint[]} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} vertical={false} />
          <XAxis dataKey="sprint" stroke={CHART_COLORS.axis} fontSize={11} tickLine={false} />
          <YAxis stroke={CHART_COLORS.axis} fontSize={11} tickLine={false} axisLine={false} width={32} />
          <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="planned" name="Planned" fill={CHART_COLORS.axis} radius={[2, 2, 0, 0]} />
          <Bar dataKey="delivered" name="Delivered" fill={CHART_COLORS.brand} radius={[2, 2, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
