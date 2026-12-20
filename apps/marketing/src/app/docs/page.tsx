import Link from "next/link";

export const metadata = {
  title: "Documentation — Armillary",
  description: "Quick start, architecture concepts, OpenTelemetry Collector setup, and configuration reference.",
};

export default function DocsPage() {
  return (
    <div className="container docs-grid">
      <aside className="docs-nav" aria-label="Documentation">
        <a href="#overview">Overview</a>
        <a href="#quick-start">Quick Start</a>
        <a href="#concepts">Core Concepts</a>
        <a href="#collector">Collector &amp; Sidecar</a>
        <a href="#configuration">Configuration &amp; Auth</a>
        <a href="#stack">Architecture &amp; Stack</a>
      </aside>

      <article className="docs-content">
        <section id="overview">
          <span className="card-tag">Documentation</span>
          <h1>Armillary Docs</h1>
          <p>
            Armillary is an OpenTelemetry-first, self-hosted platform that bridges static
            architecture diagrams and noisy APM service maps. Live traffic becomes the proof of
            truth for your architecture, checked continuously against your declared intent.
          </p>
        </section>

        <section id="quick-start">
          <h2>Quick Start</h2>
          <p>Clone the repository and run the Nx + Bun + Rust monorepo locally:</p>
          <pre className="code-block">
            {`git clone git@github.com:thomaswmanion/armillary.git
cd armillary

bun install
bun run build
bun run test
bun run rust:test
bun run dev`}
          </pre>
          <p>
            Or launch the server together with the pre-configured OpenTelemetry Collector using
            Docker Compose:
          </p>
          <pre className="code-block">
            {`docker compose -f deploy/docker/docker-compose.yml up`}
          </pre>
        </section>

        <section id="concepts">
          <h2>Core Concepts</h2>
          <ul>
            <li>
              <strong>Provenance &amp; Confidence:</strong> Every node and edge tracks whether it
              is <code>declared</code>, <code>discovered-infra</code>,{" "}
              <code>observed-traffic</code>, or <code>reconciled</code>.
            </li>
            <li>
              <strong>Rhumblines:</strong> Named feature flows (for example, <em>Checkout</em> or{" "}
              <em>GraphQL Auth</em>) seeded from topology selections or real OTel trace IDs.
            </li>
            <li>
              <strong>Drift Detection:</strong> Continuous checks for shadow dependencies,
              undocumented components, zombie paths, lifecycle mismatches, and environment skew.
            </li>
            <li>
              <strong>Architecture History:</strong> Periodic snapshots and diffs let you scrub
              back across releases and incidents.
            </li>
          </ul>
        </section>

        <section id="collector">
          <h2>Drop-in Collector &amp; Sidecar</h2>
          <p>
            Keep your existing APM (Dynatrace, Datadog, Grafana Tempo, Honeycomb, Jaeger). Point
            your OTel SDKs at Armillary&apos;s drop-in collector config in{" "}
            <code>apps/collector/otel-collector-config.yaml</code> or attach the Kubernetes sidecar
            snippet from <code>apps/collector/k8s-sidecar.yaml</code>:
          </p>
          <pre className="code-block">
            {`exporters:
  otlphttp/armillary:
    endpoint: \${env:ARMILLARY_INGEST_ENDPOINT:-http://armillary-server:4040}
    compression: gzip`}
          </pre>
        </section>

        <section id="configuration">
          <h2>Configuration &amp; Optional Auth</h2>
          <p>
            Authentication is explicitly toggleable so local sandboxes stay frictionless while
            production deployments can lock down access via SSO and RBAC:
          </p>
          <pre className="code-block">
            {`ARMILLARY_HOST=0.0.0.0
ARMILLARY_PORT=4040
ARMILLARY_DEFAULT_ENV=prod

# Set to true to enable OIDC/OAuth2/SAML + RBAC
ARMILLARY_AUTH_ENABLED=false

ARMILLARY_OTLP_ENABLED=true
ARMILLARY_TRAFFIC_DELAY_SECONDS=10`}
          </pre>
        </section>

        <section id="stack">
          <h2>Monorepo &amp; Stack</h2>
          <p>
            This marketing site (<code>apps/marketing</code>) is a standalone Next.js app built for
            Vercel. The self-hosted Armillary product stays lean and zero-Next.js:
          </p>
          <ul>
            <li>
              <code>apps/web</code> — React + TypeScript UI compiled with Bun
            </li>
            <li>
              <code>apps/server</code> — Bun API server, config, optional Auth/RBAC, OTLP ingest
            </li>
            <li>
              <code>crates/armillary-core</code> — Rust core engine for high-speed telemetry
              aggregation, graph diffing, and drift math
            </li>
            <li>
              <code>packages/schema</code>, <code>packages/sdk</code>, <code>packages/ui</code> —
              Shared types, API client, and design tokens
            </li>
          </ul>
          <p>
            Want to see it visually first? Check out the{" "}
            <Link href="/demo" style={{ color: "#4cc9f0" }}>
              interactive demo
            </Link>
            .
          </p>
        </section>
      </article>
    </div>
  );
}
