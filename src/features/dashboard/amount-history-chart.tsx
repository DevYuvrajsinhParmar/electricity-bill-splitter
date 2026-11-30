"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { formatPaiseAsRupees } from "@/lib/billing/money";

const chartConfig = {
  amountPaise: {
    label: "Bill total",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

type AmountHistoryChartProps = {
  data: Array<{
    period: string;
    amountPaise: number;
  }>;
};

export function AmountHistoryChart({ data }: AmountHistoryChartProps) {
  return (
    <ChartContainer config={chartConfig} className="mt-5 h-64 w-full">
      <BarChart accessibilityLayer data={data} margin={{ left: 0, right: 8 }}>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="period"
          tickLine={false}
          tickMargin={10}
          axisLine={false}
        />
        <YAxis
          width={58}
          tickLine={false}
          axisLine={false}
          tickFormatter={(value: number) =>
            `₹${Math.round(value / 100).toLocaleString("en-IN")}`
          }
        />
        <ChartTooltip
          cursor={false}
          content={
            <ChartTooltipContent
              labelFormatter={(_, payload) => payload[0]?.payload.period}
              formatter={(value) => (
                <div className="flex w-full items-center justify-between gap-6">
                  <span className="text-muted-foreground">Bill total</span>
                  <span className="font-medium tabular-nums">
                    {formatPaiseAsRupees(Number(value))}
                  </span>
                </div>
              )}
            />
          }
        />
        <Bar
          dataKey="amountPaise"
          fill="var(--color-amountPaise)"
          maxBarSize={72}
          radius={[4, 4, 0, 0]}
        />
      </BarChart>
    </ChartContainer>
  );
}
