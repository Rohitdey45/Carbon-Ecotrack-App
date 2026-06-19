import type { AuthProvider } from "@/components/ecotrack/ecotrack-config";
import type { CarbonInput } from "@/lib/ecotrack/carbon";
import type { SnapshotRequest, SnapshotSummary } from "@/lib/ecotrack/snapshot";

const MAX_SNAPSHOTS_PER_USER = 12;

export type StoredSnapshot = SnapshotSummary & {
  completedGoalIds: string[];
  form: CarbonInput;
  provider: AuthProvider;
};

const snapshotsByUser = new Map<string, StoredSnapshot[]>();

export function saveSnapshot(payload: SnapshotRequest, summary: SnapshotSummary) {
  const userKey = normalizeEmail(payload.profile.email);
  const currentSnapshots = snapshotsByUser.get(userKey) ?? [];
  const storedSnapshot: StoredSnapshot = {
    ...summary,
    completedGoalIds: payload.completedGoals,
    form: payload.form,
    provider: payload.authSession.provider,
  };
  const nextSnapshots = [storedSnapshot, ...currentSnapshots].slice(0, MAX_SNAPSHOTS_PER_USER);

  snapshotsByUser.set(userKey, nextSnapshots);

  return {
    snapshot: storedSnapshot,
    totalSnapshots: nextSnapshots.length,
  };
}

export function listSnapshots(email: string, limit = 5) {
  const boundedLimit = Math.min(Math.max(limit, 1), MAX_SNAPSHOTS_PER_USER);

  return (snapshotsByUser.get(normalizeEmail(email)) ?? []).slice(0, boundedLimit);
}

export function clearSnapshotStoreForTests() {
  snapshotsByUser.clear();
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}
