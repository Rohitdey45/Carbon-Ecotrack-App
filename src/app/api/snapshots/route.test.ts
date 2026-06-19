import { beforeEach, describe, expect, it } from "vitest";

import { defaultProfile } from "@/components/ecotrack/ecotrack-config";
import { defaultCarbonInput, ecoGoals } from "@/lib/ecotrack/carbon";
import { clearSnapshotStoreForTests } from "@/lib/ecotrack/snapshot-store";
import { GET, POST } from "./route";

const validPayload = {
  authSession: {
    provider: "email",
    signedInAt: "2026-06-19T06:30:00.000Z",
  },
  completedGoals: [ecoGoals[0].id],
  form: defaultCarbonInput,
  profile: defaultProfile,
};

describe("/api/snapshots", () => {
  beforeEach(() => {
    clearSnapshotStoreForTests();
  });

  it("validates and summarizes a progress snapshot", async () => {
    const response = await POST(
      new Request("http://localhost/api/snapshots", {
        body: JSON.stringify(validPayload),
        headers: {
          "content-type": "application/json",
        },
        method: "POST",
      }),
    );
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.snapshot.snapshotId).toEqual(expect.any(String));
    expect(body.snapshot.result.monthlyKg).toBeGreaterThan(250);
    expect(body.snapshot.goalSummary.completedCount).toBe(1);
    expect(body.snapshot.profile.email).toBe(defaultProfile.email);
    expect(body.totalSnapshots).toBe(1);
  });

  it("stores and returns recent snapshots for a user", async () => {
    await POST(
      new Request("http://localhost/api/snapshots", {
        body: JSON.stringify(validPayload),
        headers: {
          "content-type": "application/json",
        },
        method: "POST",
      }),
    );

    const response = await GET(
      new Request(`http://localhost/api/snapshots?email=${defaultProfile.email}`),
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.snapshots).toHaveLength(1);
    expect(body.snapshots[0].profile.email).toBe(defaultProfile.email);
    expect(body.snapshots[0].completedGoalIds).toEqual([ecoGoals[0].id]);
  });

  it("rejects unknown completed goals", async () => {
    const response = await POST(
      new Request("http://localhost/api/snapshots", {
        body: JSON.stringify({
          ...validPayload,
          completedGoals: ["unknown-goal"],
        }),
        headers: {
          "content-type": "application/json",
        },
        method: "POST",
      }),
    );
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.issues[0].field).toBe("completedGoals.0");
  });

  it("requires a signed local session", async () => {
    const response = await POST(
      new Request("http://localhost/api/snapshots", {
        body: JSON.stringify({
          ...validPayload,
          authSession: null,
        }),
        headers: {
          "content-type": "application/json",
        },
        method: "POST",
      }),
    );

    expect(response.status).toBe(400);
  });

  it("rejects invalid snapshot history queries", async () => {
    const response = await GET(new Request("http://localhost/api/snapshots?email=not-email"));
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.issues[0].field).toBe("email");
  });
});
