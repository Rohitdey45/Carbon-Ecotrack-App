import { describe, expect, it } from "vitest";

import { defaultCarbonInput } from "@/lib/ecotrack/carbon";
import { POST } from "./route";

describe("POST /api/footprint", () => {
  it("returns a footprint result and insights for valid input", async () => {
    const response = await POST(
      new Request("http://localhost/api/footprint", {
        body: JSON.stringify(defaultCarbonInput),
        headers: {
          "content-type": "application/json",
        },
        method: "POST",
      }),
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.result.monthlyKg).toBeGreaterThan(250);
    expect(body.insights.length).toBeGreaterThan(0);
  });

  it("rejects non-json requests", async () => {
    const response = await POST(
      new Request("http://localhost/api/footprint", {
        body: "not-json",
        headers: {
          "content-type": "text/plain",
        },
        method: "POST",
      }),
    );

    expect(response.status).toBe(415);
  });

  it("returns validation details for unsafe calculator ranges", async () => {
    const response = await POST(
      new Request("http://localhost/api/footprint", {
        body: JSON.stringify({
          ...defaultCarbonInput,
          electricityKwh: 6000,
        }),
        headers: {
          "content-type": "application/json",
        },
        method: "POST",
      }),
    );
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.issues[0].field).toBe("electricityKwh");
  });
});
