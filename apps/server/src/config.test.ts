import { describe, expect, test } from "bun:test";
import { loadConfig } from "./config";

describe("loadConfig", () => {
  test("defaults to auth disabled for local dev", () => {
    const config = loadConfig({});
    expect(config.port).toBe(4040);
    expect(config.defaultEnv).toBe("prod");
    expect(config.auth.enabled).toBe(false);
    expect(config.otlpEnabled).toBe(true);
  });

  test("enables auth when ARMILLARY_AUTH_ENABLED=true", () => {
    const config = loadConfig({
      ARMILLARY_AUTH_ENABLED: "true",
      ARMILLARY_PORT: "8080",
      ARMILLARY_OIDC_ISSUER: "https://idp.example.com",
    });
    expect(config.port).toBe(8080);
    expect(config.auth.enabled).toBe(true);
    expect(config.auth.oidcIssuer).toBe("https://idp.example.com");
  });
});
