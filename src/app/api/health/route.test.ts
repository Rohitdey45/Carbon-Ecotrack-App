import { describe, expect, it } from "vitest";

import { GET } from "./route";

describe("GET /api/health", () => {
  it("returns EcoTrack service metadata and implemented feature flags", async () => {
    const response = GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toMatchObject({
      app: "EcoTrack",
      ok: true,
      phase: "carbon-awareness",
    });
    expect(body.features).toEqual(
      expect.arrayContaining([
        "carbon-footprint-calculator",
        "personalized-dashboard",
        "eco-goals",
        "progress-tracking",
        "awareness-content",
      ]),
    );
    expect(Number.isNaN(Date.parse(body.timestamp))).toBe(false);
  });
});
