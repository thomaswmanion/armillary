import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import type { HealthStatus } from "@armillary/schema";
import { loadConfig } from "./config";
import { getDriftFindings, getRhumblines, getTopology, listEnvironments } from "./sample-data";

const config = loadConfig();
const webDistDir = resolve(import.meta.dir, "../../web/dist");

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET,POST,OPTIONS",
      "access-control-allow-headers": "content-type,authorization",
    },
  });
}

const server = Bun.serve({
  hostname: config.host,
  port: config.port,
  async fetch(req) {
    const url = new URL(req.url);

    if (req.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "access-control-allow-origin": "*",
          "access-control-allow-methods": "GET,POST,OPTIONS",
          "access-control-allow-headers": "content-type,authorization",
        },
      });
    }

    if (url.pathname === "/api/health") {
      const health: HealthStatus = {
        status: "ok",
        service: "armillary-server",
        version: "0.1.0",
        authEnabled: config.auth.enabled,
        otlpEnabled: config.otlpEnabled,
        rustCore: {
          wired: false,
          mode: "pending-ffi",
        },
      };
      return json(health);
    }

    if (url.pathname === "/api/environments") {
      return json(listEnvironments());
    }

    if (url.pathname === "/api/topology") {
      const env = url.searchParams.get("env") ?? config.defaultEnv;
      return json(getTopology(env, config.trafficDelaySeconds));
    }

    if (url.pathname === "/api/rhumblines") {
      const env = url.searchParams.get("env") ?? config.defaultEnv;
      return json(getRhumblines(env));
    }

    if (url.pathname === "/api/drift") {
      const env = url.searchParams.get("env") ?? config.defaultEnv;
      return json(getDriftFindings(env));
    }

    if (url.pathname === "/v1/traces" && req.method === "POST") {
      if (!config.otlpEnabled) {
        return json({ error: "OTLP ingestion disabled" }, 403);
      }
      // Consume body to acknowledge collector batch cleanly.
      const bytes = await req.arrayBuffer();
      return json({ status: "accepted", receivedBytes: bytes.byteLength }, 202);
    }

    // Serve static frontend build when present.
    if (existsSync(webDistDir)) {
      const requested = url.pathname === "/" ? "index.html" : url.pathname.replace(/^\/+/, "");
      const filePath = join(webDistDir, requested);
      const file = Bun.file(filePath);
      if (await file.exists()) {
        return new Response(file);
      }
      const indexFile = Bun.file(join(webDistDir, "index.html"));
      if (await indexFile.exists()) {
        return new Response(indexFile);
      }
    }

    return json({ error: "Not found", path: url.pathname }, 404);
  },
});

console.log(
  `[armillary] server listening on http://${server.hostname}:${server.port} (auth=${config.auth.enabled ? "on" : "off"}, otlp=${config.otlpEnabled ? "on" : "off"})`,
);
