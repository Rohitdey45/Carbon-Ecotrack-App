import { APP_NAME } from "@/lib/constants";

export function SiteFooter() {
  return (
    <footer className="border-t border-white/10 px-4 py-6 text-sm text-muted-foreground sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p>{APP_NAME}</p>
        <p>Built for carbon awareness, progress tracking, and practical eco habits.</p>
      </div>
    </footer>
  );
}
