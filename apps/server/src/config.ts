import type { ArmillaryConfig } from "@armillary/schema";

function parseBoolean(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined || value.trim() === "") return fallback;
  const normalized = value.trim().toLowerCase();
  if (["true", "1", "yes", "on"].includes(normalized)) return true;
  if (["false", "0", "no", "off"].includes(normalized)) return false;
  return fallback;
}

function parseIntOr(value: string | undefined, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

export function loadConfig(env: Record<string, string | undefined> = process.env): ArmillaryConfig {
  return {
    host: env.ARMILLARY_HOST ?? "0.0.0.0",
    port: parseIntOr(env.ARMILLARY_PORT, 4040),
    defaultEnv: env.ARMILLARY_DEFAULT_ENV ?? "prod",
    otlpEnabled: parseBoolean(env.ARMILLARY_OTLP_ENABLED, true),
    trafficDelaySeconds: parseIntOr(env.ARMILLARY_TRAFFIC_DELAY_SECONDS, 10),
    auth: {
      enabled: parseBoolean(env.ARMILLARY_AUTH_ENABLED, false),
      oidcIssuer: env.ARMILLARY_OIDC_ISSUER,
      oidcClientId: env.ARMILLARY_OIDC_CLIENT_ID,
    },
  };
}
