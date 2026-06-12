"use client";

import { useEffect, useMemo, useState } from "react";
import { z } from "zod";

import {
  defaultProfile,
  STORAGE_KEY,
  type CarbonInputUpdater,
  type Profile,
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
    completedGoals: z.array(z.string()).optional(),
    form: z.unknown().optional(),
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
      const validStoredState = normalizeStoredState(stored);

      if (validStoredState.form) {
        setForm(validStoredState.form);
      }

      if (validStoredState.profile) {
        setProfile(validStoredState.profile);
      }

      if (validStoredState.completedGoals) {
        setCompletedGoals(validStoredState.completedGoals);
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

  return {
    completedGoals,
    form,
    goalSummary,
    insights,
    profile,
    resetToStarterProfile,
    result,
    savedAt,
    saveSnapshot,
    setProfile,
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
