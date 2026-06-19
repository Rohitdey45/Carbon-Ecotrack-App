import {
  Bolt,
  CarFront,
  Plane,
  Recycle,
  ShoppingBag,
  Utensils,
  type LucideIcon,
} from "lucide-react";

import type { CarbonInput, EmissionCategory } from "@/lib/ecotrack/carbon";

export type AuthProvider = "email" | "google";

export type AuthSession = {
  provider: AuthProvider;
  signedInAt: string;
};

export type SnapshotSyncStatus = "idle" | "saving" | "synced" | "local-only" | "error";

export type Profile = {
  email: string;
  name: string;
};

export type StoredEcoTrackState = {
  authSession?: AuthSession | null;
  completedGoals?: string[];
  form?: CarbonInput;
  lastSnapshotCount?: number;
  lastSnapshotId?: string | null;
  profile?: Profile;
};

export type CarbonInputUpdater = <Key extends keyof CarbonInput>(
  key: Key,
  value: CarbonInput[Key],
) => void;

export const STORAGE_KEY = "ecotrack:v1";

export const defaultProfile: Profile = {
  email: "student@example.com",
  name: "Eco learner",
};

export const categoryIcons: Record<EmissionCategory, LucideIcon> = {
  transportation: CarFront,
  electricity: Bolt,
  food: Utensils,
  shopping: ShoppingBag,
  waste: Recycle,
  travel: Plane,
};

export const categoryAccent: Record<EmissionCategory, string> = {
  transportation: "bg-sky-400",
  electricity: "bg-amber-300",
  food: "bg-lime-400",
  shopping: "bg-rose-300",
  waste: "bg-emerald-400",
  travel: "bg-violet-300",
};

export const transportationOptions = [
  { label: "Walk or cycle", value: "walk-cycle" },
  { label: "Public transport", value: "public-transit" },
  { label: "Motorbike", value: "motorbike" },
  { label: "Car", value: "car" },
  { label: "Ride share", value: "ride-share" },
] satisfies Array<{ label: string; value: CarbonInput["transportationMode"] }>;

export const dietOptions = [
  { label: "Plant based", value: "plant-based" },
  { label: "Vegetarian", value: "vegetarian" },
  { label: "Mixed diet", value: "mixed" },
  { label: "Meat heavy", value: "meat-heavy" },
] satisfies Array<{ label: string; value: CarbonInput["dietType"] }>;

export const shoppingOptions = [
  { label: "Rarely", value: "rare" },
  { label: "Monthly", value: "monthly" },
  { label: "Weekly", value: "weekly" },
  { label: "Frequent", value: "frequent" },
] satisfies Array<{ label: string; value: CarbonInput["shoppingFrequency"] }>;

export const recyclingOptions = [
  { label: "Not yet", value: "none" },
  { label: "Sometimes", value: "sometimes" },
  { label: "Often", value: "often" },
  { label: "Always", value: "always" },
] satisfies Array<{ label: string; value: CarbonInput["recyclingHabit"] }>;

export const awarenessItems = [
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
  {
    label: "Lifestyle habit",
    title: "A weekly goal turns awareness into action.",
    text: "Choosing one realistic habit at a time makes sustainable living easier to repeat, measure, and improve.",
  },
  {
    label: "Reduction tip",
    title: "Local choices often cut hidden emissions.",
    text: "Buying nearby food, sharing rides, and repairing useful items can lower transport, packaging, and shopping impact.",
  },
] as const;
