"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Award,
  BadgeCheck,
  Bolt,
  CarFront,
  Check,
  Leaf,
  LineChart,
  Plane,
  Recycle,
  Save,
  ShoppingBag,
  Sparkles,
  Target,
  Trees,
  UserRound,
  Utensils,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  calculateFootprint,
  calculateGoalSummary,
  carbonInputSchema,
  defaultCarbonInput,
  ecoGoals,
  emissionCategories,
  generateInsights,
  getCategoryLabel,
  type CarbonInput,
  type EmissionCategory,
  type FootprintResult,
} from "@/lib/ecotrack/carbon";
import { cn } from "@/lib/utils";

type Profile = {
  email: string;
  name: string;
};

type StoredEcoTrackState = {
  completedGoals?: string[];
  form?: CarbonInput;
  profile?: Profile;
};

const STORAGE_KEY = "ecotrack:v1";

const defaultProfile: Profile = {
  email: "student@example.com",
  name: "Eco learner",
};

const categoryIcons: Record<EmissionCategory, typeof CarFront> = {
  transportation: CarFront,
  electricity: Bolt,
  food: Utensils,
  shopping: ShoppingBag,
  waste: Recycle,
  travel: Plane,
};

const categoryAccent: Record<EmissionCategory, string> = {
  transportation: "bg-sky-400",
  electricity: "bg-amber-300",
  food: "bg-lime-400",
  shopping: "bg-rose-300",
  waste: "bg-emerald-400",
  travel: "bg-violet-300",
};

const transportationOptions = [
  { label: "Walk or cycle", value: "walk-cycle" },
  { label: "Public transport", value: "public-transit" },
  { label: "Motorbike", value: "motorbike" },
  { label: "Car", value: "car" },
  { label: "Ride share", value: "ride-share" },
] satisfies Array<{ label: string; value: CarbonInput["transportationMode"] }>;

const dietOptions = [
  { label: "Plant based", value: "plant-based" },
  { label: "Vegetarian", value: "vegetarian" },
  { label: "Mixed diet", value: "mixed" },
  { label: "Meat heavy", value: "meat-heavy" },
] satisfies Array<{ label: string; value: CarbonInput["dietType"] }>;

const shoppingOptions = [
  { label: "Rarely", value: "rare" },
  { label: "Monthly", value: "monthly" },
  { label: "Weekly", value: "weekly" },
  { label: "Frequent", value: "frequent" },
] satisfies Array<{ label: string; value: CarbonInput["shoppingFrequency"] }>;

const recyclingOptions = [
  { label: "Not yet", value: "none" },
  { label: "Sometimes", value: "sometimes" },
  { label: "Often", value: "often" },
  { label: "Always", value: "always" },
] satisfies Array<{ label: string; value: CarbonInput["recyclingHabit"] }>;

const awarenessItems = [
  {
    label: "Climate fact",
    title: "Daily habits compound into yearly impact.",
    text: "Small repeatable changes in travel, power use, food, shopping, and waste can lower a personal footprint month after month.",
  },
  {
    label: "Renewable energy",
    title: "Cleaner electricity improves many routines at once.",
    text: "Efficient appliances, lower standby power, and renewable supply reduce the footprint of studying, working, cooling, and charging devices.",
  },
  {
    label: "Recycling",
    title: "Reuse comes before disposal.",
    text: "Reusable bags, refillable bottles, repair, donation, and sorted recycling reduce waste and the emissions tied to new products.",
  },
] as const;

export function EcoTrackWorkspace() {
  const [form, setForm] = useState<CarbonInput>(defaultCarbonInput);
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [completedGoals, setCompletedGoals] = useState<string[]>([]);
  const [hasHydrated, setHasHydrated] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);

  useEffect(() => {
    let isCancelled = false;

    queueMicrotask(() => {
      if (isCancelled) {
        return;
      }

      const stored = readStoredState();

      if (stored?.form) {
        const parsedForm = carbonInputSchema.safeParse(stored.form);
        if (parsedForm.success) {
          setForm(parsedForm.data);
        }
      }

      if (stored?.profile) {
        setProfile({
          email: stored.profile.email.slice(0, 120),
          name: stored.profile.name.slice(0, 80),
        });
      }

      if (stored?.completedGoals) {
        const validGoalIds = new Set(ecoGoals.map((goal) => goal.id));
        setCompletedGoals(stored.completedGoals.filter((goalId) => validGoalIds.has(goalId)));
      }

      setHasHydrated(true);
    });

    return () => {
      isCancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hasHydrated) {
      return;
    }

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        completedGoals,
        form,
        profile,
      } satisfies StoredEcoTrackState),
    );
  }, [completedGoals, form, hasHydrated, profile]);

  const result = useMemo(() => calculateFootprint(form), [form]);
  const insights = useMemo(() => generateInsights(form, result), [form, result]);
  const goalSummary = useMemo(() => calculateGoalSummary(completedGoals), [completedGoals]);

  const updateForm = <Key extends keyof CarbonInput>(key: Key, value: CarbonInput[Key]) => {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const toggleGoal = (goalId: string) => {
    setCompletedGoals((current) =>
      current.includes(goalId) ? current.filter((id) => id !== goalId) : [...current, goalId],
    );
  };

  const saveSnapshot = () => {
    setSavedAt(
      new Intl.DateTimeFormat("en", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date()),
    );
  };

  const resetToStarterProfile = () => {
    setForm(defaultCarbonInput);
    setCompletedGoals([]);
    setSavedAt(null);
  };

  return (
    <main className="min-h-[calc(100svh-8rem)]">
      <section className="border-b border-white/10 px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-4 lg:grid-cols-[1.25fr_0.75fr]">
          <Card className="glass-panel border-white/10">
            <CardContent className="grid gap-5 p-5 sm:grid-cols-[auto_1fr_auto] sm:items-center">
              <div className="flex size-16 items-center justify-center rounded-md border border-primary/30 bg-primary/15 text-primary shadow-glow">
                <Leaf className="size-8" aria-hidden="true" />
              </div>
              <div>
                <Badge variant="glass">Smart carbon awareness</Badge>
                <h1 className="mt-3 text-3xl font-black leading-tight sm:text-4xl">EcoTrack</h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
                  Measure lifestyle emissions, see the biggest sources, and turn personalized
                  suggestions into weekly eco goals.
                </p>
              </div>
              <div
                aria-live="polite"
                className="rounded-md border border-primary/25 bg-primary/10 p-4"
              >
                <div className="text-sm text-muted-foreground">Monthly footprint</div>
                <div className="mt-1 text-3xl font-black text-primary">
                  {formatKg(result.monthlyKg)}
                </div>
              </div>
            </CardContent>
          </Card>

          <ProfilePanel
            profile={profile}
            savedAt={savedAt}
            onProfileChange={setProfile}
            onSaveSnapshot={saveSnapshot}
          />
        </div>
      </section>

      <section className="px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-5 xl:grid-cols-[0.95fr_1.05fr]">
          <CalculatorPanel form={form} onUpdate={updateForm} onReset={resetToStarterProfile} />

          <div className="space-y-5">
            <MetricGrid result={result} />
            <EmissionBreakdownChart result={result} />
            <ProgressTimeline result={result} goalSavingsKg={goalSummary.monthlySavingsKg} />
          </div>
        </div>
      </section>

      <section className="border-y border-white/10 bg-white/[0.025] px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-[1fr_1fr]">
          <InsightPanel insights={insights} />
          <GoalPanel
            completedGoals={completedGoals}
            goalSummary={goalSummary}
            onToggleGoal={toggleGoal}
          />
        </div>
      </section>

      <section className="px-4 py-6 sm:px-6 lg:px-8">
        <AwarenessPanel />
      </section>
    </main>
  );
}

function ProfilePanel({
  onProfileChange,
  onSaveSnapshot,
  profile,
  savedAt,
}: {
  onProfileChange: (profile: Profile) => void;
  onSaveSnapshot: () => void;
  profile: Profile;
  savedAt: string | null;
}) {
  return (
    <Card className="glass-panel border-white/10">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <UserRound className="size-5 text-primary" aria-hidden="true" />
          Local Profile
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <label className="grid gap-1 text-sm font-medium">
          Name
          <input
            className="h-10 rounded-md border border-white/10 bg-white/[0.06] px-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/30"
            maxLength={80}
            onChange={(event) => onProfileChange({ ...profile, name: event.currentTarget.value })}
            value={profile.name}
          />
        </label>
        <label className="grid gap-1 text-sm font-medium">
          Email
          <input
            className="h-10 rounded-md border border-white/10 bg-white/[0.06] px-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/30"
            maxLength={120}
            onChange={(event) => onProfileChange({ ...profile, email: event.currentTarget.value })}
            type="email"
            value={profile.email}
          />
        </label>
        <Button className="w-full" onClick={onSaveSnapshot} type="button">
          <Save className="size-4" aria-hidden="true" />
          Save Progress
        </Button>
        <p aria-live="polite" className="min-h-5 text-xs text-muted-foreground">
          {savedAt ? `Saved ${savedAt}` : "Progress is stored privately in this browser."}
        </p>
      </CardContent>
    </Card>
  );
}

function CalculatorPanel({
  form,
  onReset,
  onUpdate,
}: {
  form: CarbonInput;
  onReset: () => void;
  onUpdate: <Key extends keyof CarbonInput>(key: Key, value: CarbonInput[Key]) => void;
}) {
  return (
    <Card className="glass-panel border-white/10">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <Target className="size-5 text-primary" aria-hidden="true" />
          Carbon Footprint Calculator
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid gap-4 md:grid-cols-2">
          <SelectField
            label="Transportation method"
            onChange={(value) => onUpdate("transportationMode", value)}
            options={transportationOptions}
            value={form.transportationMode}
          />
          <NumberField
            label="Travel distance"
            max={1500}
            min={0}
            onChange={(value) => onUpdate("weeklyTravelKm", value)}
            suffix="km/week"
            value={form.weeklyTravelKm}
          />
          <NumberField
            label="Electricity usage"
            max={5000}
            min={0}
            onChange={(value) => onUpdate("electricityKwh", value)}
            suffix="kWh/month"
            value={form.electricityKwh}
          />
          <NumberField
            label="Renewable electricity"
            max={100}
            min={0}
            onChange={(value) => onUpdate("renewablePercent", value)}
            suffix="%"
            value={form.renewablePercent}
          />
          <SelectField
            label="Food habits"
            onChange={(value) => onUpdate("dietType", value)}
            options={dietOptions}
            value={form.dietType}
          />
          <NumberField
            label="Meals outside home"
            max={28}
            min={0}
            onChange={(value) => onUpdate("mealsOutPerWeek", value)}
            suffix="meals/week"
            value={form.mealsOutPerWeek}
          />
          <SelectField
            label="Shopping frequency"
            onChange={(value) => onUpdate("shoppingFrequency", value)}
            options={shoppingOptions}
            value={form.shoppingFrequency}
          />
          <SelectField
            label="Recycling habit"
            onChange={(value) => onUpdate("recyclingHabit", value)}
            options={recyclingOptions}
            value={form.recyclingHabit}
          />
          <NumberField
            label="Waste generation"
            max={30}
            min={0}
            onChange={(value) => onUpdate("wasteBagsPerWeek", value)}
            suffix="bags/week"
            value={form.wasteBagsPerWeek}
          />
          <NumberField
            label="Short flights"
            max={60}
            min={0}
            onChange={(value) => onUpdate("shortFlightsPerYear", value)}
            suffix="per year"
            value={form.shortFlightsPerYear}
          />
          <NumberField
            label="Long flights"
            max={30}
            min={0}
            onChange={(value) => onUpdate("longFlightsPerYear", value)}
            suffix="per year"
            value={form.longFlightsPerYear}
          />
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            Inputs are range-limited before calculation and before API processing.
          </p>
          <Button onClick={onReset} type="button" variant="outline">
            Reset
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function MetricGrid({ result }: { result: FootprintResult }) {
  const comparisonLabel =
    result.comparisonPercent <= 1
      ? `${Math.round((1 - result.comparisonPercent) * 100)}% below average`
      : `${Math.round((result.comparisonPercent - 1) * 100)}% above average`;

  const metrics = [
    {
      icon: Leaf,
      label: "Total footprint",
      value: formatKg(result.monthlyKg),
      helper: `${formatKg(result.yearlyKg)} yearly`,
    },
    {
      icon: categoryIcons[result.majorSource],
      label: "Major source",
      value: getCategoryLabel(result.majorSource),
      helper: `${formatKg(result.breakdown[result.majorSource])} monthly`,
    },
    {
      icon: LineChart,
      label: "Average comparison",
      value: comparisonLabel,
      helper: `${formatKg(result.averageUserMonthlyKg)} platform average`,
    },
    {
      icon: Target,
      label: "Reduction goal",
      value: formatKg(result.targetMonthlyKg),
      helper: "15% monthly target",
    },
  ];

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

function EmissionBreakdownChart({ result }: { result: FootprintResult }) {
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

function ProgressTimeline({
  goalSavingsKg,
  result,
}: {
  goalSavingsKg: number;
  result: FootprintResult;
}) {
  const projected = Math.max(result.targetMonthlyKg, result.monthlyKg - goalSavingsKg);
  const points = [
    { label: "Last month", value: result.lastMonthKg },
    { label: "Current", value: result.monthlyKg },
    { label: "After goals", value: projected },
  ];
  const maxValue = Math.max(...points.map((point) => point.value), 1);
  const polyline = points
    .map((point, index) => {
      const x = 16 + index * 132;
      const y = 122 - (point.value / maxValue) * 92;
      return `${x},${y}`;
    })
    .join(" ");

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
            const x = 16 + index * 132;
            const y = 122 - (point.value / maxValue) * 92;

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

function InsightPanel({ insights }: { insights: ReturnType<typeof generateInsights> }) {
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

function GoalPanel({
  completedGoals,
  goalSummary,
  onToggleGoal,
}: {
  completedGoals: string[];
  goalSummary: ReturnType<typeof calculateGoalSummary>;
  onToggleGoal: (goalId: string) => void;
}) {
  return (
    <Card className="glass-panel border-white/10">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-xl">
          <Award className="size-5 text-primary" aria-hidden="true" />
          Eco Goals and Challenges
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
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

        <div className="grid gap-3">
          {ecoGoals.map((goal) => {
            const isComplete = completedGoals.includes(goal.id);

            return (
              <button
                aria-pressed={isComplete}
                className={cn(
                  "grid w-full gap-3 rounded-md border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:grid-cols-[auto_1fr_auto] sm:items-center",
                  isComplete
                    ? "border-primary/40 bg-primary/10"
                    : "border-white/10 bg-white/[0.045] hover:bg-white/[0.075]",
                )}
                key={goal.id}
                onClick={() => onToggleGoal(goal.id)}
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
                  {isComplete ? <Check className="size-5" aria-hidden="true" /> : goal.points}
                </span>
                <span>
                  <span className="block font-semibold">{goal.title}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    {goal.target} - {goal.cadence} - {goal.badge}
                  </span>
                </span>
                <span className="text-sm font-semibold text-primary">
                  {formatKg(goal.carbonSavingKg)}
                </span>
              </button>
            );
          })}
        </div>

        {goalSummary.unlockedBadges.length > 0 ? (
          <div className="flex flex-wrap gap-2" aria-label="Unlocked badges">
            {goalSummary.unlockedBadges.map((badge) => (
              <Badge key={badge} variant="glass">
                {badge}
              </Badge>
            ))}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

function AwarenessPanel() {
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

function SelectField<Value extends string>({
  label,
  onChange,
  options,
  value,
}: {
  label: string;
  onChange: (value: Value) => void;
  options: Array<{ label: string; value: Value }>;
  value: Value;
}) {
  return (
    <label className="grid gap-2 text-sm font-medium">
      {label}
      <select
        className="h-11 rounded-md border border-white/10 bg-white/[0.06] px-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/30"
        onChange={(event) => onChange(event.currentTarget.value as Value)}
        value={value}
      >
        {options.map((option) => (
          <option className="bg-background text-foreground" key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function NumberField({
  label,
  max,
  min,
  onChange,
  suffix,
  value,
}: {
  label: string;
  max: number;
  min: number;
  onChange: (value: number) => void;
  suffix: string;
  value: number;
}) {
  const safeValue = Number.isFinite(value) ? value : min;

  return (
    <label className="grid gap-2 text-sm font-medium">
      <span className="flex items-center justify-between gap-3">
        <span>{label}</span>
        <span className="text-xs text-muted-foreground">{suffix}</span>
      </span>
      <input
        aria-label={label}
        className="h-11 rounded-md border border-white/10 bg-white/[0.06] px-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/30"
        inputMode="decimal"
        max={max}
        min={min}
        onChange={(event) => onChange(clampInput(event.currentTarget.value, min, max))}
        type="number"
        value={safeValue}
      />
    </label>
  );
}

function readStoredState(): StoredEcoTrackState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredEcoTrackState) : null;
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return null;
  }
}

function clampInput(rawValue: string, min: number, max: number) {
  const value = rawValue === "" ? min : Number(rawValue);
  if (!Number.isFinite(value)) {
    return min;
  }

  return Math.min(Math.max(value, min), max);
}

function formatKg(value: number) {
  return `${new Intl.NumberFormat("en", {
    maximumFractionDigits: value >= 100 ? 0 : 1,
    minimumFractionDigits: 0,
  }).format(value)} kg CO2e`;
}
