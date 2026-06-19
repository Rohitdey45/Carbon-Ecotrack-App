import React from "react";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { STORAGE_KEY } from "@/components/ecotrack/ecotrack-config";
import { EcoTrackWorkspace } from "@/components/ecotrack/ecotrack-workspace";
import { calculateFootprint, defaultCarbonInput } from "@/lib/ecotrack/carbon";
import { formatKg } from "@/lib/ecotrack/format";

describe("EcoTrackWorkspace", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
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

  it("clamps unrealistic calculator values before recalculating", async () => {
    await renderWorkspace();

    const expectedFootprint = calculateFootprint({
      ...defaultCarbonInput,
      electricityKwh: 5000,
    });

    fireEvent.change(screen.getByLabelText("Electricity usage"), {
      target: { value: "9000" },
    });

    expect(screen.getByLabelText("Electricity usage")).toHaveValue(5000);
    expect(screen.getAllByText(formatKg(expectedFootprint.monthlyKg)).length).toBeGreaterThan(0);
  });

  it("ignores malformed browser storage during hydration", async () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        authSession: { provider: "phone", signedInAt: 42 },
        completedGoals: "public-transport-three",
        profile: { email: 42, name: null },
      }),
    );

    await renderWorkspace();

    expect(screen.getByLabelText("Name")).toHaveValue("Eco learner");
    expect(screen.getByLabelText("Electricity usage")).toHaveValue(
      defaultCarbonInput.electricityKwh,
    );
    expect(screen.queryByText("Signed in")).not.toBeInTheDocument();
  });

  it("supports a browser-local email demo flow", async () => {
    await renderWorkspace();

    fireEvent.click(screen.getByRole("button", { name: "Email Demo" }));

    expect(screen.getByText("Demo account active")).toBeInTheDocument();
    expect(screen.getByText("Email demo")).toBeInTheDocument();
  });

  it("prevents demo sign-in until profile contact details are valid", async () => {
    await renderWorkspace();

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "not-an-email" },
    });

    expect(screen.getByRole("button", { name: "Email Demo" })).toBeDisabled();
    expect(screen.getByLabelText("Email")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("Enter a valid email address for snapshot history.")).toBeInTheDocument();
  });

  it("syncs a signed-in progress snapshot through the backend API", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      json: async () => ({
        snapshot: {
          savedAt: "2026-06-19T06:30:00.000Z",
          snapshotId: "snapshot-12345678",
        },
        totalSnapshots: 1,
      }),
      ok: true,
    } as Response);

    await renderWorkspace();

    fireEvent.click(screen.getByRole("button", { name: "Email Demo" }));
    fireEvent.click(screen.getByRole("button", { name: "Save Progress" }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/snapshots",
        expect.objectContaining({
          method: "POST",
        }),
      );
    });
    expect(await screen.findByText(/Synced/)).toBeInTheDocument();
    expect(screen.getByText(/Snapshot snapshot/)).toBeInTheDocument();
    expect(screen.getByText(/1 saved snapshot in history/)).toBeInTheDocument();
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
