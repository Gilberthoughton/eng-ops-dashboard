"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CHART_COLORS, ChartTooltip } from "@/components/charts/ChartTooltip";
import { formatCompact } from "@/lib/utils";
import type { ActiveUserPoint } from "@/types";

function shortDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getUTCMonth() + 1}/${d.getUTCDate()}`;
}

export interface ActiveUserGrowthChartProps {
  data: readonly ActiveUserPoint[];
}

/** Daily active users over time — the headline growth signal. */
export function ActiveUserGrowthChart({ data }: ActiveUserGrowthChartProps) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data as ActiveUserPoint[]} margin={{ top: 8, right: 8, bottom: 0, left: -8 }}>
          <defs>
            <linearGradient id="usersFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={CHART_COLORS.info} stopOpacity={0.35} />
              <stop offset="100%" stopColor={CHART_COLORS.info} stopOpacity={0} />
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
          <YAxis
            stroke={CHART_COLORS.axis}
            fontSize={11}
            tickLine={false}
            axisLine={false}
            width={44}
            tickFormatter={(v: number) => formatCompact(v)}
          />
          <Tooltip content={<ChartTooltip />} />
          <Area
            type="monotone"
            dataKey="users"
            name="Active users"
            stroke={CHART_COLORS.info}
            fill="url(#usersFill)"
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
