"use client";

import { RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 text-foreground">
      <section className="glass-panel w-full max-w-md rounded-lg border border-white/10 p-6">
        <p className="text-sm font-semibold uppercase text-destructive">Runtime Error</p>
        <h1 className="mt-3 text-2xl font-bold">The innings paused unexpectedly.</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">{error.message}</p>
        <Button onClick={reset} className="mt-6">
          <RotateCcw className="size-4" />
          Try Again
        </Button>
      </section>
    </main>
  );
}
