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
import type { BugResolutionPoint } from "@/types";

function shortDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getUTCMonth() + 1}/${d.getUTCDate()}`;
}

export interface BugResolutionChartProps {
  data: readonly BugResolutionPoint[];
}

/** Bugs opened vs. resolved per day — net trend signals backlog direction. */
export function BugResolutionChart({ data }: BugResolutionChartProps) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data as BugResolutionPoint[]} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={shortDate}
            stroke={CHART_COLORS.axis}
            fontSize={11}
            tickLine={false}
            minTickGap={28}
          />
          <YAxis stroke={CHART_COLORS.axis} fontSize={11} tickLine={false} axisLine={false} width={32} />
          <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="opened" name="Opened" fill={CHART_COLORS.warning} radius={[2, 2, 0, 0]} />
          <Bar dataKey="resolved" name="Resolved" fill={CHART_COLORS.success} radius={[2, 2, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
