import { Award, Check, Sparkles, Trees } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { awarenessItems, categoryIcons } from "@/components/ecotrack/ecotrack-config";
import { calculateGoalSummary, ecoGoals, generateInsights } from "@/lib/ecotrack/carbon";
import { formatKg } from "@/lib/ecotrack/format";
import { cn } from "@/lib/utils";

type GoalSummary = ReturnType<typeof calculateGoalSummary>;
type InsightList = ReturnType<typeof generateInsights>;

type GoalPanelProps = {
  completedGoals: string[];
  goalSummary: GoalSummary;
  onToggleGoal: (goalId: string) => void;
};

export function InsightPanel({ insights }: { insights: InsightList }) {
  return (
    <Card className="glass-panel border-white/10">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-xl">
          <Sparkles className="size-5 text-primary" aria-hidden="true" />
          Personalized Insights
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {insights.map((insight) => {
          const Icon = categoryIcons[insight.category];

          return (
            <article
              className="rounded-md border border-white/10 bg-white/[0.05] p-4"
              key={insight.id}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex gap-3">
                  <Icon className="mt-0.5 size-5 text-primary" aria-hidden="true" />
                  <div>
                    <h2 className="text-base font-bold">{insight.title}</h2>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">{insight.action}</p>
                  </div>
                </div>
                <Badge variant="secondary">{formatKg(insight.impactKgMonthly)}</Badge>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">{insight.rationale}</p>
            </article>
          );
        })}
      </CardContent>
    </Card>
  );
}

export function GoalPanel({ completedGoals, goalSummary, onToggleGoal }: GoalPanelProps) {
  return (
    <Card className="glass-panel border-white/10">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-xl">
          <Award className="size-5 text-primary" aria-hidden="true" />
          Eco Goals and Challenges
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <GoalSummaryCard goalSummary={goalSummary} />

        <div className="grid gap-3">
          {ecoGoals.map((goal) => (
            <GoalToggle
              goalId={goal.id}
              isComplete={completedGoals.includes(goal.id)}
              key={goal.id}
              onToggleGoal={onToggleGoal}
              points={goal.points}
              savingKg={goal.carbonSavingKg}
              subtitle={`${goal.target} - ${goal.cadence} - ${goal.badge}`}
              title={goal.title}
            />
          ))}
        </div>

        <UnlockedBadges badges={goalSummary.unlockedBadges} />
      </CardContent>
    </Card>
  );
}

export function AwarenessPanel() {
  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-4 flex items-center gap-2">
        <Trees className="size-5 text-primary" aria-hidden="true" />
        <h2 className="text-xl font-black">Awareness Content</h2>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {awarenessItems.map((item) => (
          <article
            className="rounded-md border border-white/10 bg-white/[0.045] p-5"
            key={item.title}
          >
            <Badge variant="outline">{item.label}</Badge>
            <h3 className="mt-4 text-lg font-bold">{item.title}</h3>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">{item.text}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

function GoalSummaryCard({ goalSummary }: { goalSummary: GoalSummary }) {
  return (
    <div className="rounded-md border border-primary/20 bg-primary/10 p-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">Challenge points</p>
          <p className="mt-1 text-3xl font-black text-primary">{goalSummary.points}</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-muted-foreground">Projected savings</p>
          <p className="mt-1 text-xl font-bold">{formatKg(goalSummary.monthlySavingsKg)}</p>
        </div>
      </div>
      <Progress
        aria-label="Eco goal completion"
        className="mt-4"
        value={goalSummary.completionRate * 100}
      />
    </div>
  );
}

function GoalToggle({
  goalId,
  isComplete,
  onToggleGoal,
  points,
  savingKg,
  subtitle,
  title,
}: {
  goalId: string;
  isComplete: boolean;
  onToggleGoal: (goalId: string) => void;
  points: number;
  savingKg: number;
  subtitle: string;
  title: string;
}) {
  return (
    <button
      aria-pressed={isComplete}
      className={cn(
        "grid w-full gap-3 rounded-md border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:grid-cols-[auto_1fr_auto] sm:items-center",
        isComplete
          ? "border-primary/40 bg-primary/10"
          : "border-white/10 bg-white/[0.045] hover:bg-white/[0.075]",
      )}
      onClick={() => onToggleGoal(goalId)}
      type="button"
    >
      <span
        className={cn(
          "flex size-9 items-center justify-center rounded-md border",
          isComplete
            ? "border-primary bg-primary text-primary-foreground"
            : "border-white/15 text-muted-foreground",
        )}
      >
        {isComplete ? <Check className="size-5" aria-hidden="true" /> : points}
      </span>
      <span>
        <span className="block font-semibold">{title}</span>
        <span className="mt-1 block text-sm text-muted-foreground">{subtitle}</span>
      </span>
      <span className="text-sm font-semibold text-primary">{formatKg(savingKg)}</span>
    </button>
  );
}

function UnlockedBadges({ badges }: { badges: string[] }) {
  if (badges.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap gap-2" aria-label="Unlocked badges">
      {badges.map((badge) => (
        <Badge key={badge} variant="glass">
          {badge}
        </Badge>
      ))}
    </div>
  );
}
