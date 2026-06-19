import { z } from "zod";

export const emissionCategories = [
  "transportation",
  "electricity",
  "food",
  "shopping",
  "waste",
  "travel",
] as const;

export type EmissionCategory = (typeof emissionCategories)[number];

export const carbonInputSchema = z.object({
  transportationMode: z.enum(["walk-cycle", "public-transit", "motorbike", "car", "ride-share"]),
  weeklyTravelKm: z.coerce.number().finite().min(0).max(1500),
  electricityKwh: z.coerce.number().finite().min(0).max(5000),
  renewablePercent: z.coerce.number().finite().min(0).max(100),
  dietType: z.enum(["plant-based", "vegetarian", "mixed", "meat-heavy"]),
  mealsOutPerWeek: z.coerce.number().finite().min(0).max(28),
  shoppingFrequency: z.enum(["rare", "monthly", "weekly", "frequent"]),
  wasteBagsPerWeek: z.coerce.number().finite().min(0).max(30),
  recyclingHabit: z.enum(["none", "sometimes", "often", "always"]),
  shortFlightsPerYear: z.coerce.number().finite().min(0).max(60),
  longFlightsPerYear: z.coerce.number().finite().min(0).max(30),
});

export type CarbonInput = z.infer<typeof carbonInputSchema>;

export type EmissionBreakdown = Record<EmissionCategory, number>;

export type FootprintResult = {
  monthlyKg: number;
  yearlyKg: number;
  breakdown: EmissionBreakdown;
  majorSource: EmissionCategory;
  comparisonPercent: number;
  targetMonthlyKg: number;
  lastMonthKg: number;
  averageUserMonthlyKg: number;
};

export type EcoInsight = {
  id: string;
  category: EmissionCategory;
  title: string;
  action: string;
  rationale: string;
  impactKgMonthly: number;
};

export type EcoGoal = {
  id: string;
  title: string;
  category: EmissionCategory;
  cadence: "weekly" | "monthly";
  target: string;
  points: number;
  badge: string;
  carbonSavingKg: number;
};

const WEEKS_PER_MONTH = 52 / 12;
const SAMPLE_AVERAGE_MONTHLY_KG = 320;
const MONTHLY_REDUCTION_TARGET = 0.15;

const transportFactorsKgPerKm: Record<CarbonInput["transportationMode"], number> = {
  "walk-cycle": 0,
  "public-transit": 0.055,
  motorbike: 0.082,
  car: 0.192,
  "ride-share": 0.14,
};

const dietBaseMonthlyKg: Record<CarbonInput["dietType"], number> = {
  "plant-based": 78,
  vegetarian: 112,
  mixed: 184,
  "meat-heavy": 268,
};

const shoppingBaseMonthlyKg: Record<CarbonInput["shoppingFrequency"], number> = {
  rare: 18,
  monthly: 34,
  weekly: 62,
  frequent: 96,
};

const recyclingMultiplier: Record<CarbonInput["recyclingHabit"], number> = {
  none: 1,
  sometimes: 0.84,
  often: 0.68,
  always: 0.52,
};

export const defaultCarbonInput: CarbonInput = {
  transportationMode: "public-transit",
  weeklyTravelKm: 95,
  electricityKwh: 185,
  renewablePercent: 12,
  dietType: "mixed",
  mealsOutPerWeek: 3,
  shoppingFrequency: "monthly",
  wasteBagsPerWeek: 2,
  recyclingHabit: "sometimes",
  shortFlightsPerYear: 1,
  longFlightsPerYear: 0,
};

export const ecoGoals: EcoGoal[] = [
  {
    id: "public-transport-three",
    title: "Use public transport 3 times",
    category: "transportation",
    cadence: "weekly",
    target: "3 low-carbon trips",
    points: 90,
    badge: "Transit Starter",
    carbonSavingKg: 9,
  },
  {
    id: "electricity-ten",
    title: "Reduce electricity by 10%",
    category: "electricity",
    cadence: "monthly",
    target: "10% lower kWh",
    points: 110,
    badge: "Power Saver",
    carbonSavingKg: 13,
  },
  {
    id: "plant-meals",
    title: "Eat 5 plant-forward meals",
    category: "food",
    cadence: "weekly",
    target: "5 meals",
    points: 85,
    badge: "Plate Shift",
    carbonSavingKg: 7,
  },
  {
    id: "plastic-free-week",
    title: "Avoid plastic bags for 7 days",
    category: "waste",
    cadence: "weekly",
    target: "7 plastic-free days",
    points: 75,
    badge: "Reuse Ready",
    carbonSavingKg: 4,
  },
  {
    id: "local-low-buy",
    title: "Buy local or repair first",
    category: "shopping",
    cadence: "monthly",
    target: "2 mindful purchases",
    points: 95,
    badge: "Circular Shopper",
    carbonSavingKg: 11,
  },
  {
    id: "short-distance-active",
    title: "Walk or cycle short distances",
    category: "transportation",
    cadence: "weekly",
    target: "5 active trips",
    points: 80,
    badge: "Clean Miles",
    carbonSavingKg: 6,
  },
  {
    id: "plant-tree",
    title: "Plant a tree or care for green space",
    category: "waste",
    cadence: "monthly",
    target: "1 local green action",
    points: 70,
    badge: "Green Steward",
    carbonSavingKg: 2,
  },
];

export function calculateFootprint(input: CarbonInput): FootprintResult {
  const parsed = carbonInputSchema.parse(input);
  const electricityGridShare = 1 - parsed.renewablePercent / 100;

  const breakdown: EmissionBreakdown = {
    transportation:
      parsed.weeklyTravelKm * WEEKS_PER_MONTH * transportFactorsKgPerKm[parsed.transportationMode],
    electricity: parsed.electricityKwh * 0.42 * electricityGridShare,
    food: dietBaseMonthlyKg[parsed.dietType] + parsed.mealsOutPerWeek * WEEKS_PER_MONTH * 1.85,
    shopping: shoppingBaseMonthlyKg[parsed.shoppingFrequency],
    waste:
      parsed.wasteBagsPerWeek * WEEKS_PER_MONTH * 4.2 * recyclingMultiplier[parsed.recyclingHabit],
    travel: (parsed.shortFlightsPerYear * 95 + parsed.longFlightsPerYear * 950) / 12,
  };

  const monthlyKg = roundKg(sumBreakdown(breakdown));
  const majorSource = getMajorEmissionSource(breakdown);

  return {
    monthlyKg,
    yearlyKg: roundKg(monthlyKg * 12),
    breakdown: roundBreakdown(breakdown),
    majorSource,
    comparisonPercent: roundRatio(monthlyKg / SAMPLE_AVERAGE_MONTHLY_KG),
    targetMonthlyKg: roundKg(monthlyKg * (1 - MONTHLY_REDUCTION_TARGET)),
    lastMonthKg: roundKg(monthlyKg * 1.12),
    averageUserMonthlyKg: SAMPLE_AVERAGE_MONTHLY_KG,
  };
}

export function generateInsights(
  input: CarbonInput,
  result = calculateFootprint(input),
): EcoInsight[] {
  const parsed = carbonInputSchema.parse(input);
  const insights: EcoInsight[] = [];

  if (result.breakdown.transportation >= 25) {
    insights.push({
      id: "transport-mode-shift",
      category: "transportation",
      title: "Shift frequent trips to shared or active travel",
      action: "Replace two car or ride-share trips with public transport, walking, or cycling.",
      rationale: "Transportation is one of your largest monthly sources.",
      impactKgMonthly: estimateTransportSaving(parsed),
    });
  }

  if (result.breakdown.electricity >= 45 || parsed.renewablePercent < 25) {
    insights.push({
      id: "electricity-efficiency",
      category: "electricity",
      title: "Trim standby power and improve renewable share",
      action:
        "Switch off unused appliances, use efficient lighting, and choose a greener power plan where available.",
      rationale: "Electricity changes are easy to repeat every day.",
      impactKgMonthly: Math.max(8, result.breakdown.electricity * 0.12),
    });
  }

  if (result.breakdown.food >= 145 || parsed.dietType === "meat-heavy") {
    insights.push({
      id: "plant-forward-meals",
      category: "food",
      title: "Add more plant-forward meals",
      action: "Start with three plant-based lunches or dinners each week.",
      rationale: "Food choices can reduce emissions without requiring new equipment.",
      impactKgMonthly: parsed.dietType === "meat-heavy" ? 32 : 18,
    });
  }

  if (result.breakdown.shopping >= 55) {
    insights.push({
      id: "mindful-shopping",
      category: "shopping",
      title: "Buy less often and choose durable products",
      action: "Combine purchases, repair first, and choose local or reused items when practical.",
      rationale: "Shopping emissions grow quickly when purchases become weekly or frequent.",
      impactKgMonthly: Math.max(8, result.breakdown.shopping * 0.15),
    });
  }

  if (result.breakdown.waste >= 20 || parsed.recyclingHabit !== "always") {
    insights.push({
      id: "waste-reuse",
      category: "waste",
      title: "Increase reuse and recycling consistency",
      action: "Carry a reusable bag and separate recyclables before disposal.",
      rationale: "Waste habits are visible, trackable, and good for weekly challenges.",
      impactKgMonthly: Math.max(4, result.breakdown.waste * 0.18),
    });
  }

  if (result.breakdown.travel >= 25) {
    insights.push({
      id: "travel-planning",
      category: "travel",
      title: "Plan high-impact travel carefully",
      action: "Replace one short flight with rail or combine trips when possible.",
      rationale: "Air travel creates large jumps in yearly footprint.",
      impactKgMonthly: Math.max(10, result.breakdown.travel * 0.2),
    });
  }

  return insights
    .sort((left, right) => right.impactKgMonthly - left.impactKgMonthly)
    .slice(0, 5)
    .map((insight) => ({
      ...insight,
      impactKgMonthly: roundKg(insight.impactKgMonthly),
    }));
}

export function calculateGoalSummary(completedGoalIds: string[]) {
  const completed = new Set(completedGoalIds);
  const completedGoals = ecoGoals.filter((goal) => completed.has(goal.id));
  const points = completedGoals.reduce((total, goal) => total + goal.points, 0);
  const monthlySavingsKg = completedGoals.reduce((total, goal) => total + goal.carbonSavingKg, 0);
  const completionRate = ecoGoals.length === 0 ? 0 : completedGoals.length / ecoGoals.length;

  return {
    completedCount: completedGoals.length,
    completionRate: roundRatio(completionRate),
    monthlySavingsKg: roundKg(monthlySavingsKg),
    points,
    unlockedBadges: completedGoals.map((goal) => goal.badge),
  };
}

export function getCategoryLabel(category: EmissionCategory) {
  const labels: Record<EmissionCategory, string> = {
    transportation: "Transportation",
    electricity: "Electricity",
    food: "Food",
    shopping: "Shopping",
    waste: "Waste",
    travel: "Travel",
  };

  return labels[category];
}

function estimateTransportSaving(input: CarbonInput) {
  const factor = transportFactorsKgPerKm[input.transportationMode];
  return Math.max(5, input.weeklyTravelKm * 0.18 * WEEKS_PER_MONTH * factor);
}

function getMajorEmissionSource(breakdown: EmissionBreakdown): EmissionCategory {
  return emissionCategories.reduce((major, category) =>
    breakdown[category] > breakdown[major] ? category : major,
  );
}

function sumBreakdown(breakdown: EmissionBreakdown) {
  return emissionCategories.reduce((total, category) => total + breakdown[category], 0);
}

function roundBreakdown(breakdown: EmissionBreakdown): EmissionBreakdown {
  return emissionCategories.reduce((rounded, category) => {
    rounded[category] = roundKg(breakdown[category]);
    return rounded;
  }, {} as EmissionBreakdown);
}

function roundKg(value: number) {
  return Math.round(value * 10) / 10;
}

function roundRatio(value: number) {
  return Math.round(value * 1000) / 1000;
}
