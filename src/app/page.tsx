import { EcoTrackWorkspace } from "@/components/ecotrack/ecotrack-workspace";
import { AppShell } from "@/components/layout/app-shell";

export default function HomePage() {
  return (
    <AppShell>
      <EcoTrackWorkspace />
    </AppShell>
  );
}
