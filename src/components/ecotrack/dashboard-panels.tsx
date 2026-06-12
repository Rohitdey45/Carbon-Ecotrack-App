import { BadgeCheck, Leaf, LineChart, Target, type LucideIcon } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { categoryAccent, categoryIcons } from "@/components/ecotrack/ecotrack-config";
import { emissionCategories, getCategoryLabel, type FootprintResult } from "@/lib/ecotrack/carbon";
import { formatKg } from "@/lib/ecotrack/format";
import { cn } from "@/lib/utils";

type DashboardMetric = {
  helper: string;
  icon: LucideIcon;
  label: string;
  value: string;
};

type TimelinePoint = {
  label: string;
  value: number;
};

export function MetricGrid({ result }: { result: FootprintResult }) {
  const metrics = getDashboardMetrics(result);

  return (
    <section aria-label="Personalized dashboard" className="grid gap-3 sm:grid-cols-2">
      {metrics.map((metric) => {
        const Icon = metric.icon;

        return (
          <Card key={metric.label} className="border-white/10 bg-white/[0.055]">
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-muted-foreground">{metric.label}</p>
                  <p className="mt-2 text-2xl font-black leading-tight">{metric.value}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{metric.helper}</p>
                </div>
                <Icon className="size-5 text-primary" aria-hidden="true" />
              </div>
            </CardContent>
          </Card>
        );
      })}
    </section>
  );
}

export function EmissionBreakdownChart({ result }: { result: FootprintResult }) {
  const maxValue = Math.max(...emissionCategories.map((category) => result.breakdown[category]), 1);

  return (
    <Card className="glass-panel border-white/10">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-xl">
          <LineChart className="size-5 text-primary" aria-hidden="true" />
          Emission Sources
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div aria-label="Monthly emission source breakdown" className="space-y-4" role="img">
          {emissionCategories.map((category) => {
            const Icon = categoryIcons[category];
            const value = result.breakdown[category];
            const width = Math.max(4, (value / maxValue) * 100);

            return (
              <div key={category} className="grid gap-2">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex items-center gap-2 font-medium">
                    <Icon className="size-4 text-primary" aria-hidden="true" />
                    {getCategoryLabel(category)}
                  </span>
                  <span className="text-muted-foreground">{formatKg(value)}</span>
                </div>
                <div className="h-3 rounded-full bg-white/10">
                  <div
                    className={cn("h-3 rounded-full", categoryAccent[category])}
                    style={{ width: `${width}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

export function ProgressTimeline({
  goalSavingsKg,
  result,
}: {
  goalSavingsKg: number;
  result: FootprintResult;
}) {
  const points = getTimelinePoints(result, goalSavingsKg);
  const maxValue = Math.max(...points.map((point) => point.value), 1);
  const polyline = getTimelinePolyline(points, maxValue);

  return (
    <Card className="glass-panel border-white/10">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-xl">
          <BadgeCheck className="size-5 text-primary" aria-hidden="true" />
          Progress Tracking
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
        <svg
          aria-label="Carbon progress from last month to projected goal result"
          className="h-40 w-full overflow-visible"
          role="img"
          viewBox="0 0 300 150"
        >
          <line stroke="currentColor" strokeOpacity="0.2" x1="16" x2="280" y1="122" y2="122" />
          <polyline fill="none" points={polyline} stroke="hsl(var(--primary))" strokeWidth="5" />
          {points.map((point, index) => {
            const { x, y } = getTimelineCoordinates(point.value, index, maxValue);

            return (
              <g key={point.label}>
                <circle cx={x} cy={y} fill="hsl(var(--secondary))" r="6" />
                <text fill="currentColor" fontSize="12" x={Math.max(4, x - 28)} y="145">
                  {point.label}
                </text>
              </g>
            );
          })}
        </svg>
        <div className="space-y-3">
          {points.map((point) => (
            <div key={point.label} className="flex items-center justify-between gap-4 text-sm">
              <span className="text-muted-foreground">{point.label}</span>
              <span className="font-semibold">{formatKg(point.value)}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function getDashboardMetrics(result: FootprintResult): DashboardMetric[] {
  return [
    {
      helper: `${formatKg(result.yearlyKg)} yearly`,
      icon: Leaf,
      label: "Total footprint",
      value: formatKg(result.monthlyKg),
    },
    {
      helper: `${formatKg(result.breakdown[result.majorSource])} monthly`,
      icon: categoryIcons[result.majorSource],
      label: "Major source",
      value: getCategoryLabel(result.majorSource),
    },
    {
      helper: `${formatKg(result.averageUserMonthlyKg)} platform average`,
      icon: LineChart,
      label: "Average comparison",
      value: getComparisonLabel(result.comparisonPercent),
    },
    {
      helper: "15% monthly target",
      icon: Target,
      label: "Reduction goal",
      value: formatKg(result.targetMonthlyKg),
    },
  ];
}

function getComparisonLabel(comparisonPercent: number) {
  if (comparisonPercent <= 1) {
    return `${Math.round((1 - comparisonPercent) * 100)}% below average`;
  }

  return `${Math.round((comparisonPercent - 1) * 100)}% above average`;
}

function getTimelinePoints(result: FootprintResult, goalSavingsKg: number): TimelinePoint[] {
  const projected = Math.max(result.targetMonthlyKg, result.monthlyKg - goalSavingsKg);

  return [
    { label: "Last month", value: result.lastMonthKg },
    { label: "Current", value: result.monthlyKg },
    { label: "After goals", value: projected },
  ];
}

function getTimelinePolyline(points: TimelinePoint[], maxValue: number) {
  return points
    .map((point, index) => {
      const { x, y } = getTimelineCoordinates(point.value, index, maxValue);
      return `${x},${y}`;
    })
    .join(" ");
}

function getTimelineCoordinates(value: number, index: number, maxValue: number) {
  return {
    x: 16 + index * 132,
    y: 122 - (value / maxValue) * 92,
  };
}
