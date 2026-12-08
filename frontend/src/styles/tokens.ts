/**
 * NAHL Design Tokens — Single source of truth for palette, spacing (8pt grid),
 * radii, and motion durations (transform & opacity only, respects reduced-motion).
 */
export const nahlTokens = {
  color: {
    day: {
      canvas: "#F4F7F9",
      surface: "#FFFFFF",
      surfaceSubtle: "#EBF1F5",
      inkPrimary: "#0A1D29",
      inkSecondary: "#476170",
      hairline: "#D0DCE3",
      oceanDeep: "#0B5E78",
      oceanTint: "#E3F2F7",
      thermalRise: "#C84B24",
      thermalTint: "#FCECE7",
      bloomRisk: "#8A5A00",
      bloomTint: "#FDF4E1",
      safeGreen: "#136F4A",
    },
    night: {
      canvas: "#07131B",
      surface: "#0D1E29",
      surfaceSubtle: "#132938",
      inkPrimary: "#EDF3F6",
      inkSecondary: "#8CA3B2",
      hairline: "#1E3A4C",
      oceanDeep: "#1FA3B8",
      oceanTint: "#0D2F3B",
      thermalRise: "#E06D3B",
      thermalTint: "#331A12",
      bloomRisk: "#D99B26",
      bloomTint: "#2E220B",
      safeGreen: "#2EB87E",
    },
  },
  spacing: {
    unit: 8,
    xs: "8px",
    sm: "16px",
    md: "24px",
    lg: "32px",
    xl: "48px",
    xxl: "64px",
  },
  radius: {
    panel: "4px",
    control: "4px",
  },
  motion: {
    stateChangeMs: 180,
    flowCycleMs: 2400,
  },
} as const;

export type NahlTokens = typeof nahlTokens;
