import Link from "next/link";
import { BarChart3, Calculator } from "lucide-react";

import { BrandMark } from "@/components/brand/brand-mark";
import { Button } from "@/components/ui/button";
import { APP_NAME } from "@/lib/constants";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-background/78 px-4 py-3 backdrop-blur-xl sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        <Link href="/" className="flex min-w-0 items-center gap-3">
          <BrandMark size="sm" />
          <span className="truncate text-sm font-bold sm:text-base">{APP_NAME}</span>
        </Link>
        <nav className="flex items-center gap-2">
          <Button asChild variant="ghost" size="icon" title="Calculator">
            <Link href="/" aria-label="Calculator">
              <Calculator className="size-5" />
            </Link>
          </Button>
          <Button asChild variant="ghost" size="icon" title="Dashboard">
            <Link href="/dashboard" aria-label="Dashboard">
              <BarChart3 className="size-5" />
            </Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}
