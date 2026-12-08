import { describe, expect, it } from "vitest";
import {
  computePumpingMw,
  computeSeawaterFlow,
  runFallbackSimulation,
  SITES_DATA,
} from "./physics-fallback";

describe("NAHL Physics & MPC Fallback Engine", () => {
  it("calculates ~2.59 m3/s for 85 MW liquid load at 8 K rise", () => {
    const flow = computeSeawaterFlow(85, 8);
    expect(flow).toBeGreaterThanOrEqual(2.5);
    expect(flow).toBeLessThanOrEqual(2.7);
  });

  it("increases pumping MW as deep intake pipe length grows", () => {
    const shortPipe = computePumpingMw(2.6, 3.2, 1.8);
    const longPipe = computePumpingMw(2.6, 12.5, 1.8);
    expect(longPipe).toBeGreaterThan(shortPipe);
  });

  it("maintains zero RO feed violations (<= 35.0 C) across all sites and scenarios", () => {
    const scenarios = ["normal", "heatwave", "hab_bloom", "ro_trip"] as const;
    for (const site of SITES_DATA) {
      for (const scenario of scenarios) {
        const res = runFallbackSimulation({ site_id: site.id, scenario });
        expect(res.summary.thermal_violations).toBe(0);
        expect(res.summary.max_ro_feed_c).toBeLessThanOrEqual(35.0);
      }
    }
  });
});
