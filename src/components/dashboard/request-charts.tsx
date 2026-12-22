"use client";

import { useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { STATUS_LABEL } from "@/lib/constants";
import type { DashboardStats } from "@/lib/types";
import { format, parseISO } from "date-fns";

const barConfig = { count: { label: "Requests", color: "var(--chart-1)" } } satisfies ChartConfig;

const statusConfig = {
  // the same colours as the status badges
  pending: { label: STATUS_LABEL.pending, color: "var(--warn)" },
  inprogress: { label: STATUS_LABEL.inprogress, color: "var(--info)" },
  done: { label: STATUS_LABEL.done, color: "var(--success)" },
  canceled: { label: STATUS_LABEL.canceled, color: "var(--dot)" },
} satisfies ChartConfig;

type Range = "daily" | "weekly" | "monthly";

function safe(fn: () => string, fallback: string) {
  try {
    return fn();
  } catch {
    return fallback;
  }
}

// daily / weekly / monthly request counts, one bar chart with a switch
export default function RequestCharts({ stats }: { stats: DashboardStats }) {
  const [range, setRange] = useState<Range>("daily");

  const data =
    range === "daily"
      ? stats.daily.map((d) => ({ label: safe(() => format(parseISO(d.date), "d MMM"), d.date), count: d.count }))
      : range === "weekly"
        ? stats.weekly.map((w) => ({ label: safe(() => `Week of ${format(parseISO(w.week), "d MMM")}`, w.week), count: w.count }))
        : stats.monthly.map((m) => ({ label: safe(() => format(parseISO(`${m.month}-01`), "MMM yyyy"), m.month), count: m.count }));

  const statusData = stats.byStatus.filter((s) => s.count > 0).map((s) => ({ ...s, fill: `var(--color-${s.status})` }));

  return (
    <div className="grid gap-5 xl:grid-cols-3">
      <Card className="xl:col-span-2">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <h2 className="text-[1.0625rem] leading-snug font-semibold tracking-tight">Donation requests over time</h2>
            <CardDescription>
              {range === "daily" ? "Last 14 days" : range === "weekly" ? "Last 8 weeks" : "Last 6 months"}
            </CardDescription>
          </div>
          <Tabs value={range} onValueChange={(v) => setRange(v as Range)}>
            <TabsList>
              <TabsTrigger value="daily">Daily</TabsTrigger>
              <TabsTrigger value="weekly">Weekly</TabsTrigger>
              <TabsTrigger value="monthly">Monthly</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>
        <CardContent>
          <ChartContainer config={barConfig} className="h-72 w-full">
            <BarChart data={data} margin={{ left: -16, right: 8 }}>
              <CartesianGrid vertical={false} stroke="var(--border)" />
              <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} minTickGap={12} />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={40} />
              <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
              <Bar dataKey="count" fill="var(--color-count)" radius={[4, 4, 0, 0]} maxBarSize={36} />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <h2 className="text-[1.0625rem] leading-snug font-semibold tracking-tight">Requests by status</h2>
          <CardDescription>All time</CardDescription>
        </CardHeader>
        <CardContent>
          {statusData.length === 0 ? (
            <p className="py-20 text-center text-muted-foreground">No requests yet</p>
          ) : (
            <>
              <ChartContainer config={statusConfig} className="mx-auto aspect-square h-56">
                <PieChart>
                  <ChartTooltip content={<ChartTooltipContent nameKey="status" hideLabel />} />
                  <Pie data={statusData} dataKey="count" nameKey="status" innerRadius={58} strokeWidth={3} stroke="var(--card)">
                    {statusData.map((s) => (
                      <Cell key={s.status} fill={s.fill} />
                    ))}
                  </Pie>
                </PieChart>
              </ChartContainer>
              <ul className="mt-5 border-t">
                {stats.byStatus.map((s) => (
                  <li key={s.status} className="flex items-center gap-2.5 border-b py-2 last:border-b-0">
                    <span aria-hidden className="size-2.5 rounded-full" style={{ background: statusConfig[s.status]?.color }} />
                    <span className="text-muted-foreground">{STATUS_LABEL[s.status]}</span>
                    <span className="ml-auto font-semibold tabular-nums">{s.count}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
