"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

const chartConfig = {
  units: {
    label: "Usage",
    color: "var(--chart-3)",
  },
} satisfies ChartConfig;

type UsageHistoryChartProps = {
  data: Array<{
    period: string;
    units: number;
  }>;
};

export function UsageHistoryChart({ data }: UsageHistoryChartProps) {
  return (
    <ChartContainer
      config={chartConfig}
      className="mt-5 aspect-auto h-64 w-full"
    >
      <BarChart accessibilityLayer data={data} margin={{ left: 0, right: 8 }}>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="period"
          tickLine={false}
          tickMargin={10}
          axisLine={false}
        />
        <YAxis
          width={42}
          tickLine={false}
          axisLine={false}
          tickFormatter={(value: number) => value.toLocaleString("en-IN")}
        />
        <ChartTooltip
          cursor={false}
          content={
            <ChartTooltipContent
              labelFormatter={(_, payload) => payload[0]?.payload.period}
              formatter={(value) => (
                <div className="flex w-full items-center justify-between gap-6">
                  <span className="text-muted-foreground">Usage</span>
                  <span className="font-medium tabular-nums">
                    {Number(value).toLocaleString("en-IN")} units
                  </span>
                </div>
              )}
            />
          }
        />
        <Bar
          dataKey="units"
          fill="var(--color-units)"
          maxBarSize={72}
          radius={[4, 4, 0, 0]}
        />
      </BarChart>
    </ChartContainer>
  );
}
