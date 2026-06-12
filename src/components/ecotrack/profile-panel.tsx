import { Save, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Profile } from "@/components/ecotrack/ecotrack-config";

type ProfilePanelProps = {
  onProfileChange: (profile: Profile) => void;
  onSaveSnapshot: () => void;
  profile: Profile;
  savedAt: string | null;
};

const inputClassName =
  "h-10 rounded-md border border-white/10 bg-white/[0.06] px-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/30";

export function ProfilePanel({
  onProfileChange,
  onSaveSnapshot,
  profile,
  savedAt,
}: ProfilePanelProps) {
  return (
    <Card className="glass-panel border-white/10">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <UserRound className="size-5 text-primary" aria-hidden="true" />
          Local Profile
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <label className="grid gap-1 text-sm font-medium">
          Name
          <input
            className={inputClassName}
            maxLength={80}
            onChange={(event) => onProfileChange({ ...profile, name: event.currentTarget.value })}
            value={profile.name}
          />
        </label>
        <label className="grid gap-1 text-sm font-medium">
          Email
          <input
            className={inputClassName}
            maxLength={120}
            onChange={(event) => onProfileChange({ ...profile, email: event.currentTarget.value })}
            type="email"
            value={profile.email}
          />
        </label>
        <Button className="w-full" onClick={onSaveSnapshot} type="button">
          <Save className="size-4" aria-hidden="true" />
          Save Progress
        </Button>
        <p aria-live="polite" className="min-h-5 text-xs text-muted-foreground">
          {savedAt ? `Saved ${savedAt}` : "Progress is stored privately in this browser."}
        </p>
      </CardContent>
    </Card>
  );
}
