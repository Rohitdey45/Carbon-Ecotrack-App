import { Activity, BadgeCheck, BrainCircuit, Gauge, Leaf, Target } from "lucide-react";

import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  calculateFootprint,
  calculateGoalSummary,
  defaultCarbonInput,
  ecoGoals,
  generateInsights,
  getCategoryLabel,
} from "@/lib/ecotrack/carbon";

export default function DashboardPage() {
  const result = calculateFootprint(defaultCarbonInput);
  const insights = generateInsights(defaultCarbonInput, result);
  const goals = calculateGoalSummary(ecoGoals.slice(0, 3).map((goal) => goal.id));

  const metrics = [
    {
      icon: Leaf,
      label: "Monthly footprint",
      value: `${result.monthlyKg.toFixed(1)} kg CO2e`,
      detail: "Based on starter lifestyle data",
    },
    {
      icon: Gauge,
      label: "Major source",
      value: getCategoryLabel(result.majorSource),
      detail: `${result.breakdown[result.majorSource].toFixed(1)} kg CO2e monthly`,
    },
    {
      icon: Target,
      label: "Reduction goal",
      value: `${result.targetMonthlyKg.toFixed(1)} kg CO2e`,
      detail: "15% target for the next month",
    },
    {
      icon: BadgeCheck,
      label: "Challenge points",
      value: goals.points.toString(),
      detail: `${goals.completedCount} starter challenges completed`,
    },
  ];

  return (
    <AppShell>
      <main className="mx-auto min-h-[calc(100svh-8rem)] max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <Badge variant="glass">EcoTrack overview</Badge>
          <h1 className="mt-4 text-3xl font-black sm:text-4xl">Personalized Carbon Dashboard</h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            A focused view of footprint totals, major emission sources, reduction targets, and
            challenge progress.
          </p>
        </div>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {metrics.map((metric) => {
            const Icon = metric.icon;

            return (
              <Card key={metric.label} className="glass-panel border-white/10">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center justify-between gap-3 text-base">
                    {metric.label}
                    <Icon className="size-5 text-primary" aria-hidden="true" />
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-black">{metric.value}</div>
                  <p className="mt-2 text-sm text-muted-foreground">{metric.detail}</p>
                </CardContent>
              </Card>
            );
          })}
        </section>

        <section className="mt-6 grid gap-4 lg:grid-cols-[1fr_1fr]">
          <Card className="glass-panel border-white/10">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="size-5 text-primary" aria-hidden="true" />
                Source Distribution
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {Object.entries(result.breakdown).map(([category, value]) => (
                <div key={category} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>{getCategoryLabel(category as keyof typeof result.breakdown)}</span>
                    <span className="text-muted-foreground">{value.toFixed(1)} kg CO2e</span>
                  </div>
                  <Progress
                    aria-label={`${category} share`}
                    value={(value / Math.max(result.monthlyKg, 1)) * 100}
                  />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="glass-panel border-white/10">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BrainCircuit className="size-5 text-primary" aria-hidden="true" />
                Highest-Impact Suggestions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {insights.slice(0, 4).map((insight) => (
                <article
                  className="rounded-md border border-white/10 bg-white/[0.045] p-4"
                  key={insight.id}
                >
                  <div className="flex items-center justify-between gap-4">
                    <h2 className="font-semibold">{insight.title}</h2>
                    <Badge variant="secondary">{insight.impactKgMonthly.toFixed(1)} kg</Badge>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{insight.action}</p>
                </article>
              ))}
            </CardContent>
          </Card>
        </section>
      </main>
    </AppShell>
  );
}
