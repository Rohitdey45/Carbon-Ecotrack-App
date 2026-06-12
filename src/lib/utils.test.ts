import { describe, expect, it } from "vitest";

import { clamp, cn, formatPercent } from "@/lib/utils";

describe("utility helpers", () => {
  it("merges Tailwind classes with conflict resolution", () => {
    expect(cn("px-2", "px-4", false && "hidden")).toBe("px-4");
  });

  it("clamps values into the provided range", () => {
    expect(clamp(1.4)).toBe(1);
    expect(clamp(-0.2)).toBe(0);
    expect(clamp(7, 3, 5)).toBe(5);
  });

  it("formats probabilities as percentages", () => {
    expect(formatPercent(0.8)).toBe("80%");
  });
});
