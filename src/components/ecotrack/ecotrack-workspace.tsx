"use client";

import { Leaf } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { CalculatorPanel } from "@/components/ecotrack/calculator-panel";
import {
  EmissionBreakdownChart,
  MetricGrid,
  ProgressTimeline,
} from "@/components/ecotrack/dashboard-panels";
import { AwarenessPanel, GoalPanel, InsightPanel } from "@/components/ecotrack/engagement-panels";
import { ProfilePanel } from "@/components/ecotrack/profile-panel";
import { useEcoTrackState } from "@/components/ecotrack/use-ecotrack-state";
import { formatKg } from "@/lib/ecotrack/format";

export function EcoTrackWorkspace() {
  const {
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
    authSession,
  } = useEcoTrackState();

  return (
    <main className="min-h-[calc(100svh-8rem)]">
      <section className="border-b border-white/10 px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-4 lg:grid-cols-[1.25fr_0.75fr]">
          <HeroPanel monthlyKg={result.monthlyKg} />
          <ProfilePanel
            authSession={authSession}
            lastSnapshotCount={lastSnapshotCount}
            lastSnapshotId={lastSnapshotId}
            profile={profile}
            savedAt={savedAt}
            onProfileChange={setProfile}
            onSaveSnapshot={saveSnapshot}
            onSignIn={signIn}
            onSignOut={signOut}
            syncStatus={syncStatus}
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

function HeroPanel({ monthlyKg }: { monthlyKg: number }) {
  return (
    <Card className="glass-panel border-white/10">
      <CardContent className="grid gap-5 p-5 sm:grid-cols-[auto_1fr_auto] sm:items-center">
        <div className="flex size-16 items-center justify-center rounded-md border border-primary/30 bg-primary/15 text-primary shadow-glow">
          <Leaf className="size-8" aria-hidden="true" />
        </div>
        <div>
          <Badge variant="glass">Smart carbon awareness</Badge>
          <h1 className="mt-3 text-3xl font-black leading-tight sm:text-4xl">EcoTrack</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
            Measure lifestyle emissions, see the biggest sources, and turn personalized suggestions
            into weekly eco goals.
          </p>
        </div>
        <div aria-live="polite" className="rounded-md border border-primary/25 bg-primary/10 p-4">
          <div className="text-sm text-muted-foreground">Monthly footprint</div>
          <div className="mt-1 text-3xl font-black text-primary">{formatKg(monthlyKg)}</div>
        </div>
      </CardContent>
    </Card>
  );
}
