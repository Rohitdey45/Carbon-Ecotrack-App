import React from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { EcoTrackWorkspace } from "@/components/ecotrack/ecotrack-workspace";
import { calculateFootprint, defaultCarbonInput } from "@/lib/ecotrack/carbon";

describe("EcoTrackWorkspace", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("renders the calculator with accessible lifestyle inputs", async () => {
    await renderWorkspace();

    expect(screen.getByRole("heading", { name: "EcoTrack" })).toBeInTheDocument();
    expect(screen.getByLabelText("Transportation method")).toHaveValue("public-transit");
    expect(screen.getByLabelText("Electricity usage")).toHaveValue(
      defaultCarbonInput.electricityKwh,
    );
    expect(screen.getByLabelText("Food habits")).toHaveValue("mixed");
    expect(screen.getByLabelText("Recycling habit")).toHaveValue("sometimes");
  });

  it("recalculates the monthly footprint when electricity use changes", async () => {
    await renderWorkspace();

    const updatedInput = {
      ...defaultCarbonInput,
      electricityKwh: 500,
    };
    const expectedFootprint = calculateFootprint(updatedInput);

    fireEvent.change(screen.getByLabelText("Electricity usage"), {
      target: { value: updatedInput.electricityKwh.toString() },
    });

    expect(screen.getByLabelText("Electricity usage")).toHaveValue(updatedInput.electricityKwh);
    expect(screen.getAllByText(formatKg(expectedFootprint.monthlyKg)).length).toBeGreaterThan(0);
  });

  it("toggles an eco challenge and exposes completion state", async () => {
    await renderWorkspace();

    const goalsRegion = screen.getByRole("heading", { name: "Eco Goals and Challenges" })
      .parentElement?.parentElement;
    expect(goalsRegion).toBeTruthy();

    const goalButton = within(goalsRegion as HTMLElement).getByRole("button", {
      name: /Use public transport 3 times/,
    });

    expect(goalButton).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(goalButton);
    expect(goalButton).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByLabelText("Unlocked badges")).toHaveTextContent("Transit Starter");
  });
});

async function renderWorkspace() {
  render(<EcoTrackWorkspace />);
  await act(async () => {
    await Promise.resolve();
  });
}

function formatKg(value: number) {
  return `${new Intl.NumberFormat("en", {
    maximumFractionDigits: value >= 100 ? 0 : 1,
    minimumFractionDigits: 0,
  }).format(value)} kg CO2e`;
}
