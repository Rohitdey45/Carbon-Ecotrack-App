import Link from "next/link";
import { Home } from "lucide-react";

import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <AppShell>
      <main className="flex min-h-[calc(100svh-8rem)] items-center justify-center px-4 py-16">
        <section className="glass-panel w-full max-w-lg rounded-lg border border-white/10 p-8 text-center">
          <p className="text-sm font-semibold uppercase text-primary">404</p>
          <h1 className="mt-3 text-3xl font-bold">Page not found</h1>
          <p className="mt-3 text-muted-foreground">
            That route is not part of the current match setup.
          </p>
          <Button asChild className="mt-6">
            <Link href="/">
              <Home className="size-4" />
              Home
            </Link>
          </Button>
        </section>
      </main>
    </AppShell>
  );
}
