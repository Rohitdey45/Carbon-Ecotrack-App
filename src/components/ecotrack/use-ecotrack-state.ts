"use client";

import { useEffect, useMemo, useState } from "react";
import { z } from "zod";

import {
  type AuthProvider,
  type AuthSession,
  defaultProfile,
  STORAGE_KEY,
  type CarbonInputUpdater,
  type Profile,
  type SnapshotSyncStatus,
  type StoredEcoTrackState,
} from "@/components/ecotrack/ecotrack-config";
import {
  calculateFootprint,
  calculateGoalSummary,
  carbonInputSchema,
  defaultCarbonInput,
  ecoGoals,
  generateInsights,
  type CarbonInput,
} from "@/lib/ecotrack/carbon";

const storedStateSchema = z
  .object({
    authSession: z
      .object({
        provider: z.enum(["email", "google"]),
        signedInAt: z.string().max(80),
      })
      .nullable()
      .optional(),
    completedGoals: z.array(z.string()).optional(),
    form: z.unknown().optional(),
    lastSnapshotCount: z.number().int().min(0).max(12).optional(),
    lastSnapshotId: z.string().max(80).nullable().optional(),
    profile: z
      .object({
        email: z.string(),
        name: z.string(),
      })
      .optional(),
  })
  .partial();

export function useEcoTrackState() {
  const [form, setForm] = useState<CarbonInput>(defaultCarbonInput);
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [authSession, setAuthSession] = useState<AuthSession | null>(null);
  const [completedGoals, setCompletedGoals] = useState<string[]>([]);
  const [hasHydrated, setHasHydrated] = useState(false);
  const [lastSnapshotCount, setLastSnapshotCount] = useState(0);
  const [lastSnapshotId, setLastSnapshotId] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<SnapshotSyncStatus>("idle");

  useEffect(() => {
    let isCancelled = false;

    queueMicrotask(() => {
      if (isCancelled) {
        return;
      }

      const stored = readStoredState();
      const validStoredState = normalizeStoredState(stored);

      if (validStoredState.form) {
        setForm(validStoredState.form);
      }

      if (validStoredState.profile) {
        setProfile(validStoredState.profile);
      }

      if (validStoredState.authSession !== undefined) {
        setAuthSession(validStoredState.authSession);
      }

      if (validStoredState.completedGoals) {
        setCompletedGoals(validStoredState.completedGoals);
      }

      if (validStoredState.lastSnapshotId !== undefined) {
        setLastSnapshotId(validStoredState.lastSnapshotId);
      }

      if (validStoredState.lastSnapshotCount !== undefined) {
        setLastSnapshotCount(validStoredState.lastSnapshotCount);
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
        authSession,
        completedGoals,
        form,
        lastSnapshotCount,
        lastSnapshotId,
        profile,
      } satisfies StoredEcoTrackState),
    );
  }, [authSession, completedGoals, form, hasHydrated, lastSnapshotCount, lastSnapshotId, profile]);

  const result = useMemo(() => calculateFootprint(form), [form]);
  const insights = useMemo(() => generateInsights(form, result), [form, result]);
  const goalSummary = useMemo(() => calculateGoalSummary(completedGoals), [completedGoals]);

  const updateForm: CarbonInputUpdater = (key, value) => {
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

  const saveSnapshot = async () => {
    if (!authSession) {
      setSyncStatus("local-only");
      setSavedAt(formatSavedAt(new Date()));
      return;
    }

    setSyncStatus("saving");

    try {
      const response = await fetch("/api/snapshots", {
        body: JSON.stringify({
          authSession,
          completedGoals,
          form,
          profile,
        }),
        headers: {
          "content-type": "application/json",
        },
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Snapshot request failed.");
      }

      const body = (await response.json()) as {
        snapshot?: {
          savedAt?: string;
          snapshotId?: string;
        };
        totalSnapshots?: number;
      };
      const savedAtDate = body.snapshot?.savedAt ? new Date(body.snapshot.savedAt) : new Date();

      setLastSnapshotId(body.snapshot?.snapshotId ?? null);
      setLastSnapshotCount(body.totalSnapshots ?? 1);
      setSavedAt(formatSavedAt(savedAtDate));
      setSyncStatus("synced");
    } catch {
      setLastSnapshotCount(0);
      setLastSnapshotId(null);
      setSavedAt(formatSavedAt(new Date()));
      setSyncStatus("error");
    }
  };

  const signIn = (provider: AuthProvider) => {
    setAuthSession({
      provider,
      signedInAt: new Date().toISOString(),
    });
    setSavedAt(formatSavedAt(new Date()));
    setSyncStatus("local-only");
  };

  const signOut = () => {
    setAuthSession(null);
    setLastSnapshotCount(0);
    setLastSnapshotId(null);
    setSavedAt(null);
    setSyncStatus("idle");
  };

  const resetToStarterProfile = () => {
    setForm(defaultCarbonInput);
    setCompletedGoals([]);
    setLastSnapshotCount(0);
    setLastSnapshotId(null);
    setSavedAt(null);
    setSyncStatus("idle");
  };

  return {
    authSession,
    completedGoals,
    form,
    goalSummary,
    insights,
    lastSnapshotCount,
    lastSnapshotId,
    profile,
    resetToStarterProfile,
    result,
    savedAt,
    saveSnapshot,
    setProfile,
    signIn,
    signOut,
    syncStatus,
    toggleGoal,
    updateForm,
  };
}

function normalizeStoredState(stored: unknown): StoredEcoTrackState {
  if (!stored) {
    return {};
  }

  const parsedState = storedStateSchema.safeParse(stored);
  if (!parsedState.success) {
    return {};
  }

  const safeState = parsedState.data;
  const normalized: StoredEcoTrackState = {};

  if (safeState.authSession !== undefined) {
    normalized.authSession = safeState.authSession;
  }

  if (safeState.form) {
    const parsedForm = carbonInputSchema.safeParse(safeState.form);
    if (parsedForm.success) {
      normalized.form = parsedForm.data;
    }
  }

  if (safeState.profile) {
    normalized.profile = {
      email: safeState.profile.email.slice(0, 120),
      name: safeState.profile.name.slice(0, 80),
    };
  }

  if (safeState.completedGoals) {
    const validGoalIds = new Set(ecoGoals.map((goal) => goal.id));
    normalized.completedGoals = safeState.completedGoals.filter((goalId) =>
      validGoalIds.has(goalId),
    );
  }

  if (safeState.lastSnapshotId !== undefined) {
    normalized.lastSnapshotId = safeState.lastSnapshotId;
  }

  if (safeState.lastSnapshotCount !== undefined) {
    normalized.lastSnapshotCount = safeState.lastSnapshotCount;
  }

  return normalized;
}

function readStoredState(): unknown {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return null;
  }
}

function formatSavedAt(date: Date) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}
