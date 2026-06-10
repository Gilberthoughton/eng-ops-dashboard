"use client";

import {
  Area,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CHART_COLORS, ChartTooltip } from "@/components/charts/ChartTooltip";
import type { DeploymentTrendPoint } from "@/types";

function shortDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getUTCMonth() + 1}/${d.getUTCDate()}`;
}

export interface DeploymentTrendChartProps {
  data: readonly DeploymentTrendPoint[];
}

/** Deployments per day with failures overlaid, to spot risky periods. */
export function DeploymentTrendChart({ data }: DeploymentTrendChartProps) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data as DeploymentTrendPoint[]} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
          <defs>
            <linearGradient id="deployFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={CHART_COLORS.brand} stopOpacity={0.35} />
              <stop offset="100%" stopColor={CHART_COLORS.brand} stopOpacity={0} />
            </linearGradient>
          </defs>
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
          <Tooltip content={<ChartTooltip />} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Area
            type="monotone"
            dataKey="deployments"
            name="Deployments"
            stroke={CHART_COLORS.brand}
            fill="url(#deployFill)"
            strokeWidth={2}
          />
          <Line
            type="monotone"
            dataKey="failures"
            name="Failures"
            stroke={CHART_COLORS.danger}
            strokeWidth={2}
            dot={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
