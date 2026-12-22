"use client";

import { useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { STATUS_LABEL } from "@/lib/constants";
import type { DashboardStats } from "@/lib/types";
import { format, parseISO } from "date-fns";
import { BarsSkeleton, NumberSkeleton, RingSkeleton } from "./skeletons";

const barConfig = { count: { label: "Requests", color: "var(--chart-1)" } } satisfies ChartConfig;

// every bar is quiet ink, the one red bar is the busiest day, week or month
// the busiest bar is ink and the rest a quiet tint: red stays for blood that is needed
const quietBar = "color-mix(in srgb, var(--foreground) 28%, var(--card))";
const peakBar = "var(--foreground)";
const title = "text-[1.0625rem] leading-snug font-semibold tracking-tight";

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

// daily / weekly / monthly request counts, one bar chart with a switch.
// stats is undefined while it loads: the cards, titles and labels are drawn at once, only the charts wait
// peak: the hook's peakStrip(stats), the server's busiest of the last 14 days with its sentence
export default function RequestCharts({ stats, peak }: { stats?: DashboardStats; peak?: { date: string; count: number; text: string } | null }) {
  const [range, setRange] = useState<Range>("daily");

  const data = !stats
    ? []
    : range === "daily"
      ? stats.daily.map((d) => ({ label: safe(() => format(parseISO(d.date), "d MMM"), d.date), count: d.count }))
      : range === "weekly"
        ? stats.weekly.map((w) => ({ label: safe(() => `Week of ${format(parseISO(w.week), "d MMM")}`, w.week), count: w.count }))
        : stats.monthly.map((m) => ({ label: safe(() => format(parseISO(`${m.month}-01`), "MMM yyyy"), m.month), count: m.count }));

  // the first of the highest bars, none when the range is empty
  const top = Math.max(0, ...data.map((d) => d.count));
  // daily: the day the server names, so the red bar and the sentence always agree
  const named = range === "daily" && peak && stats ? stats.daily.findIndex((d) => d.date.slice(0, 10) === peak.date.slice(0, 10)) : -1;
  const peakIndex = named >= 0 ? named : top > 0 ? data.findIndex((d) => d.count === top) : -1;
  const strip = range === "daily" && peak ? peak.text : "";
  const unit = range === "daily" ? "day" : range === "weekly" ? "week" : "month";

  const statusData = (stats?.byStatus ?? []).filter((s) => s.count > 0).map((s) => ({ ...s, fill: `var(--color-${s.status})` }));
  const statusRows = stats?.byStatus ?? (Object.keys(statusConfig) as (keyof typeof statusConfig)[]).map((status) => ({ status, count: null }));

  return (
    <div className="grid gap-5 xl:grid-cols-3">
      <Card className="xl:col-span-2">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <h2 className={title}>Donation requests over time</h2>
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
        {/* the chart takes what is left of the card, so this card and the status card end on one line */}
        <CardContent className="flex flex-1 flex-col">
          {!stats ? (
            <BarsSkeleton className="min-h-72 flex-1" />
          ) : (
            <div className="relative min-h-72 flex-1">
              <ChartContainer config={barConfig} className="absolute inset-0 aspect-auto h-full w-full">
                <BarChart data={data} margin={{ left: -16, right: 8, top: 4 }}>
                  <CartesianGrid vertical={false} stroke="var(--border)" />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} minTickGap={12} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={40} />
                  <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                  <Bar dataKey="count" fill="var(--color-count)" radius={[4, 4, 0, 0]} maxBarSize={36}>
                    {data.map((d, i) => (
                      <Cell key={d.label} fill={i === peakIndex ? peakBar : quietBar} />
                    ))}
                  </Bar>
                </BarChart>
              </ChartContainer>
            </div>
          )}
          <p className="mt-4 flex min-h-5 items-start gap-2 border-t pt-4 text-sm leading-5 text-muted-foreground tabular-nums" data-peak-strip>
            {!stats ? (
              <NumberSkeleton className="h-3.5 w-64 max-w-full" />
            ) : peakIndex < 0 ? (
              "No requests in this range yet."
            ) : (
              <>
                <span aria-hidden className="mt-[0.3125rem] size-2.5 shrink-0 rounded-[3px] bg-foreground" />
                {strip ? (
                  <span>
                    <span className="font-semibold text-foreground">{strip.split(" · ")[0]}</span>
                    {strip.includes(" · ") && ` · ${strip.split(" · ").slice(1).join(" · ")}`}
                  </span>
                ) : (
                  <span>
                    <span className="font-semibold text-foreground">
                      Peak {unit}: {data[peakIndex].label.replace("Week of ", "week of ")}, {top} {top === 1 ? "request" : "requests"}
                    </span>
                    {` · ${(data.reduce((sum, d) => sum + d.count, 0) / data.length).toFixed(1)} a ${unit} on average`}
                  </span>
                )}
              </>
            )}
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <h2 className={title}>Requests by status</h2>
          <CardDescription>All time</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-1 flex-col">
          {stats && statusData.length === 0 ? (
            <p className="py-20 text-center text-muted-foreground">No requests yet</p>
          ) : (
            <>
              {stats ? (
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
              ) : (
                <div className="flex h-56 items-center">
                  <RingSkeleton />
                </div>
              )}
              <ul className="mt-auto border-t text-[0.9375rem]">
                {statusRows.map((s) => (
                  <li key={s.status} className="flex items-center gap-2.5 border-b py-2 last:border-b-0">
                    <span aria-hidden className="size-2.5 rounded-full" style={{ background: statusConfig[s.status]?.color }} />
                    <span className="text-muted-foreground">{STATUS_LABEL[s.status]}</span>
                    <span className="ml-auto font-semibold tabular-nums">{s.count ?? <NumberSkeleton />}</span>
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
