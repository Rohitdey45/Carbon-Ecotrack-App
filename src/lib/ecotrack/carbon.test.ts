import { describe, expect, it } from "vitest";

import {
  calculateFootprint,
  calculateGoalSummary,
  carbonInputSchema,
  defaultCarbonInput,
  ecoGoals,
  generateInsights,
} from "@/lib/ecotrack/carbon";

describe("EcoTrack carbon engine", () => {
  it("calculates a stable monthly and yearly footprint", () => {
    const result = calculateFootprint(defaultCarbonInput);

    expect(result.monthlyKg).toBeGreaterThan(250);
    expect(result.yearlyKg).toBeCloseTo(result.monthlyKg * 12, 1);
    expect(result.breakdown.food).toBeGreaterThan(result.breakdown.waste);
    expect(result.majorSource).toBe("food");
  });

  it("rejects unrealistic or unsafe calculator input", () => {
    const parsed = carbonInputSchema.safeParse({
      ...defaultCarbonInput,
      weeklyTravelKm: -1,
      electricityKwh: Number.POSITIVE_INFINITY,
    });

    expect(parsed.success).toBe(false);
  });

  it("reduces electricity emissions as renewable share increases", () => {
    const lowRenewable = calculateFootprint({
      ...defaultCarbonInput,
      electricityKwh: 300,
      renewablePercent: 0,
    });
    const highRenewable = calculateFootprint({
      ...defaultCarbonInput,
      electricityKwh: 300,
      renewablePercent: 80,
    });

    expect(highRenewable.breakdown.electricity).toBeLessThan(lowRenewable.breakdown.electricity);
  });

  it("prioritizes the highest-impact personalized insights", () => {
    const insights = generateInsights({
      ...defaultCarbonInput,
      transportationMode: "car",
      weeklyTravelKm: 350,
      dietType: "meat-heavy",
      shoppingFrequency: "frequent",
    });

    expect(insights.length).toBeGreaterThanOrEqual(4);
    expect(insights[0].impactKgMonthly).toBeGreaterThanOrEqual(insights[1].impactKgMonthly);
    expect(insights.map((insight) => insight.category)).toContain("transportation");
  });

  it("summarizes completed challenge progress without over-counting unknown ids", () => {
    const summary = calculateGoalSummary([ecoGoals[0].id, ecoGoals[1].id, "unknown-goal"]);

    expect(summary.completedCount).toBe(2);
    expect(summary.completionRate).toBeCloseTo(2 / ecoGoals.length, 3);
    expect(summary.points).toBe(ecoGoals[0].points + ecoGoals[1].points);
    expect(summary.unlockedBadges).toEqual([ecoGoals[0].badge, ecoGoals[1].badge]);
  });
});
