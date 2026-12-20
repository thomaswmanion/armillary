import type { DriftSeverity, Provenance } from "@armillary/schema";

export const ARMILLARY_COLORS = {
  bg: "#080c14",
  surface: "#101726",
  surfaceElevated: "#162033",
  border: "#23324d",
  text: "#e6edf7",
  textMuted: "#8ea2c0",
  brass: "#d4a853",
  cyan: "#4cc9f0",
  emerald: "#34d399",
  amber: "#f59e0b",
  rose: "#f43f5e",
} as const;

export function provenanceColor(provenance: Provenance): string {
  switch (provenance) {
    case "reconciled":
      return ARMILLARY_COLORS.emerald;
    case "observed-traffic":
      return ARMILLARY_COLORS.cyan;
    case "discovered-infra":
      return ARMILLARY_COLORS.brass;
    case "declared":
      return ARMILLARY_COLORS.textMuted;
  }
}

export function severityColor(severity: DriftSeverity): string {
  switch (severity) {
    case "critical":
      return ARMILLARY_COLORS.rose;
    case "warning":
      return ARMILLARY_COLORS.amber;
    case "info":
      return ARMILLARY_COLORS.cyan;
  }
}
