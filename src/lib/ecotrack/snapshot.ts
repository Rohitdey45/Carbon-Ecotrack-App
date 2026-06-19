import { z } from "zod";

import type { Profile } from "@/components/ecotrack/ecotrack-config";
import {
  calculateFootprint,
  calculateGoalSummary,
  carbonInputSchema,
  ecoGoals,
  generateInsights,
  type CarbonInput,
} from "@/lib/ecotrack/carbon";

const validGoalIds = new Set(ecoGoals.map((goal) => goal.id));

export const profileSchema = z.object({
  email: z.string().trim().email().max(120),
  name: z.string().trim().min(1).max(80),
});

export const authSessionSchema = z.object({
  provider: z.enum(["email", "google"]),
  signedInAt: z.string().datetime(),
});

export const snapshotRequestSchema = z.object({
  authSession: authSessionSchema,
  completedGoals: z.array(
    z.string().refine((goalId) => validGoalIds.has(goalId), "Unknown eco goal."),
  ),
  form: carbonInputSchema,
  profile: profileSchema,
});

export type SnapshotRequest = z.infer<typeof snapshotRequestSchema>;

export type SnapshotSummary = {
  goalSummary: ReturnType<typeof calculateGoalSummary>;
  insightCount: number;
  profile: Profile;
  result: ReturnType<typeof calculateFootprint>;
  savedAt: string;
  snapshotId: string;
};

export function createSnapshotSummary(
  payload: SnapshotRequest,
  options: { now?: Date; snapshotId?: string } = {},
): SnapshotSummary {
  const parsed = snapshotRequestSchema.parse(payload);
  const result = calculateFootprint(parsed.form as CarbonInput);
  const insights = generateInsights(parsed.form as CarbonInput, result);

  return {
    goalSummary: calculateGoalSummary(parsed.completedGoals),
    insightCount: insights.length,
    profile: parsed.profile,
    result,
    savedAt: (options.now ?? new Date()).toISOString(),
    snapshotId: options.snapshotId ?? crypto.randomUUID(),
  };
}
