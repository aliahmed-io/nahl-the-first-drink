import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NahlConsole } from "./NahlConsole";
import {
  AUDIT_LEDGER_DATA,
  runFallbackSimulation,
  SITES_DATA,
} from "@/lib/physics-fallback";

describe("NahlConsole", () => {
  it("renders Stitch-upgraded Live Twin, switches to Arabic RTL, and navigates to Judge Audit", () => {
    const initialSim = runFallbackSimulation({
      site_id: "rabigh",
      scenario: "normal",
    });

    const { container } = render(
      <NahlConsole
        initialSimulation={initialSim}
        sites={SITES_DATA}
        auditLedger={AUDIT_LEDGER_DATA}
      />
    );

    expect(screen.getByText(/NAHL: The First Drink/i)).toBeDefined();
    expect(
      screen.getByText(/Bathymetric-to-City Thermal Flow/i)
    ).toBeDefined();

    // Toggle Arabic RTL
    fireEvent.click(screen.getByRole("button", { name: /العربية/i }));
    const rootDiv = container.firstElementChild as HTMLElement;
    expect(rootDiv.getAttribute("dir")).toBe("rtl");

    // Navigate to Judge Audit tab
    const auditButtons = screen.getAllByRole("button", {
      name: /سجل التحكيم/i,
    });
    fireEvent.click(auditButtons[0]!);
    expect(screen.getByText(/سجل التحقق الهندسي/i)).toBeDefined();
  });
});
