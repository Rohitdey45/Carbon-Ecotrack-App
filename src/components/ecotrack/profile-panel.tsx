import { Chrome, LogOut, Mail, Save, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type {
  AuthProvider,
  AuthSession,
  Profile,
  SnapshotSyncStatus,
} from "@/components/ecotrack/ecotrack-config";

type ProfilePanelProps = {
  authSession: AuthSession | null;
  lastSnapshotCount: number;
  lastSnapshotId: string | null;
  onProfileChange: (profile: Profile) => void;
  onSaveSnapshot: () => Promise<void>;
  onSignIn: (provider: AuthProvider) => void;
  onSignOut: () => void;
  profile: Profile;
  savedAt: string | null;
  syncStatus: SnapshotSyncStatus;
};

const inputClassName =
  "h-10 rounded-md border border-white/10 bg-white/[0.06] px-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/30";

export function ProfilePanel({
  authSession,
  lastSnapshotCount,
  lastSnapshotId,
  onProfileChange,
  onSaveSnapshot,
  onSignIn,
  onSignOut,
  profile,
  savedAt,
  syncStatus,
}: ProfilePanelProps) {
  const profileValidation = validateProfile(profile);
  const canSignIn = profileValidation.isValid;
  const isSaving = syncStatus === "saving";

  return (
    <Card className="glass-panel border-white/10">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <UserRound className="size-5 text-primary" aria-hidden="true" />
          Account
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <AccountStatus authSession={authSession} />

        <label className="grid gap-1 text-sm font-medium">
          Name
          <input
            aria-invalid={profile.name.trim().length === 0}
            className={inputClassName}
            maxLength={80}
            onChange={(event) => onProfileChange({ ...profile, name: event.currentTarget.value })}
            value={profile.name}
          />
        </label>
        <label className="grid gap-1 text-sm font-medium">
          Email
          <input
            aria-describedby="profile-email-help"
            aria-invalid={!profileValidation.hasValidEmail}
            className={inputClassName}
            maxLength={120}
            onChange={(event) => onProfileChange({ ...profile, email: event.currentTarget.value })}
            type="email"
            value={profile.email}
          />
        </label>
        <p className="text-xs text-muted-foreground" id="profile-email-help">
          {profileValidation.message}
        </p>

        {authSession ? (
          <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
            <Button disabled={isSaving} onClick={onSaveSnapshot} type="button">
              <Save className="size-4" aria-hidden="true" />
              {isSaving ? "Saving" : "Save Progress"}
            </Button>
            <Button onClick={onSignOut} type="button" variant="outline">
              <LogOut className="size-4" aria-hidden="true" />
              Sign Out
            </Button>
          </div>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            <Button disabled={!canSignIn} onClick={() => onSignIn("email")} type="button">
              <Mail className="size-4" aria-hidden="true" />
              Email Demo
            </Button>
            <Button
              disabled={!canSignIn}
              onClick={() => onSignIn("google")}
              type="button"
              variant="secondary"
            >
              <Chrome className="size-4" aria-hidden="true" />
              Google Demo
            </Button>
          </div>
        )}

        <SaveStatus
          lastSnapshotCount={lastSnapshotCount}
          lastSnapshotId={lastSnapshotId}
          savedAt={savedAt}
          syncStatus={syncStatus}
        />
      </CardContent>
    </Card>
  );
}

function validateProfile(profile: Profile) {
  const hasName = profile.name.trim().length > 0;
  const hasValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email.trim());

  if (!hasName) {
    return {
      hasValidEmail,
      isValid: false,
      message: "Enter a name to start a demo account.",
    };
  }

  if (!hasValidEmail) {
    return {
      hasValidEmail,
      isValid: false,
      message: "Enter a valid email address for snapshot history.",
    };
  }

  return {
    hasValidEmail,
    isValid: true,
    message: "Used only for local demo sign-in and snapshot history.",
  };
}

function AccountStatus({ authSession }: { authSession: AuthSession | null }) {
  if (!authSession) {
    return (
      <div className="rounded-md border border-white/10 bg-white/[0.045] p-3 text-sm text-muted-foreground">
        Start a local demo account to personalize progress on this device.
      </div>
    );
  }

  const providerLabel = authSession.provider === "google" ? "Google demo" : "Email demo";

  return (
    <div
      aria-live="polite"
      className="flex items-center justify-between gap-3 rounded-md border border-primary/25 bg-primary/10 p-3 text-sm"
      role="status"
    >
      <span className="font-semibold text-primary">Demo account active</span>
      <span className="text-right text-muted-foreground">{providerLabel}</span>
    </div>
  );
}

function SaveStatus({
  lastSnapshotCount,
  lastSnapshotId,
  savedAt,
  syncStatus,
}: {
  lastSnapshotCount: number;
  lastSnapshotId: string | null;
  savedAt: string | null;
  syncStatus: SnapshotSyncStatus;
}) {
  const snapshotLabel = lastSnapshotId ? ` Snapshot ${lastSnapshotId.slice(0, 8)}.` : "";
  const historyLabel =
    lastSnapshotCount > 0
      ? ` ${lastSnapshotCount} saved ${lastSnapshotCount === 1 ? "snapshot" : "snapshots"} in history.`
      : "";
  const statusText: Record<SnapshotSyncStatus, string> = {
    error: savedAt
      ? `Saved locally ${savedAt}. Backend sync will retry next time.`
      : "Backend sync is unavailable right now.",
    idle: "Progress is stored privately in this browser.",
    "local-only": savedAt
      ? `Saved locally ${savedAt}.`
      : "Start a demo account to sync a validated snapshot.",
    saving: "Saving validated snapshot.",
    synced: savedAt
      ? `Synced ${savedAt}.${snapshotLabel}${historyLabel}`
      : `Synced progress snapshot.${historyLabel}`,
  };

  return (
    <p aria-live="polite" className="min-h-5 text-xs text-muted-foreground">
      {statusText[syncStatus]}
    </p>
  );
}
