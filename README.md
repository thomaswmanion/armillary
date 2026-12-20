# Armillary

**Living software architecture verified by live telemetry.**

Armillary bridges the gap between two broken worlds:
- **Static architecture diagrams** (Lucidchart, Miro, Mermaid) are clean and communicate intent, but they rot the moment they are drawn. Nobody trusts them.
- **APM service maps** (Dynatrace, Datadog, Jaeger) reflect reality through telemetry, but they are noisy, flat hairballs with zero business context, no deployment/network structure, and no concept of *what the system is supposed to look like*.

Armillary fuses them. **Live OpenTelemetry traffic becomes the proof of truth for your architecture**, and **your declared architecture becomes the spec that reality is continuously checked against.**

> Named after the medieval *armillary sphere* (*AR-muh-lair-ee*, from Latin *armilla*, "ring")—a 3D instrument of interlocking rings used to model, layer, and align different frames of reference at once.

---

## Core Vision

1. **Always accurate by default** — No more manually dragging boxes in a wiki to keep up with reality.
2. **Proof through live traffic** — See delayed, near-real-time requests flowing from users into gateways, services, and databases across your actual environments and regions.
3. **Intent vs. reality** — Define what your architecture *should* be and let Armillary call out drift the moment reality diverges.
4. **Meet teams where they live** — Headless, API-first core designed to run standalone *or* plug directly into Backstage and other developer portals.

---

## Key Features

### 1. Telemetry-Native Auto-Discovery
- Built around **OpenTelemetry (OTel)** standards from day one.
- **Bring your own source:** Connect to existing telemetry backends (Dynatrace, Grafana Tempo, Datadog, Honeycomb, Jaeger, Prometheus, or any OTel Collector).
- **Drop-in collection:** Optionally deploy Armillary's own lightweight OTel collector/agents to scrape, receive, and report topology and traffic data directly.
- Automatically derives services, APIs, databases, queues, third-party dependencies, protocols, and environment boundaries from span and resource attributes.

### 2. Spatial 2D & 3D Visualization
- **2D mode** for crisp, fast daily engineering reviews, debugging, and blast-radius analysis.
- **3D & globe mode** for macro storytelling—showing where users are coming from geographically, edge/CDN entry points, cloud regions, VPCs/networks, and deployed servers.
- **Live traffic overlay:** Near-real-time (configurable delay, e.g. 5–30s) aggregated traffic pulses scaled by throughput and colored by latency and error rate.
- **Real-time layer controls:** Instantly show or hide environments, regions, network boundaries, infra layers, protocols, erroring paths, or individual features without losing context.

### 3. Environments & Topology Layers
- First-class separation and comparison across environments (`dev`, `staging`, `prod`, ephemeral/preview, or custom).
- Represent both **logical architecture** (systems, domains, APIs, services) and **physical/network topology** (clouds, regions, clusters, gateways, databases, external providers).
- Switch between environments instantly or diff two environments side by side to catch topology skew before promotion.

### 4. Rhumblines (Saved Feature Flows)
- Save named paths through your architecture representing real product capabilities (e.g., *Checkout*, *GraphQL Auth*, *Webhook Delivery*).
- Seed a Rhumbline by selecting nodes/edges directly on the map or by picking a real captured OTel trace.
- Track live usage, throughput, p95 latency, error rate, and dependency changes per business feature—not just per raw microservice.

### 5. Architecture-as-Code & Drift Detection
- Define **intended architecture** using a clean, typed canonical schema (YAML/JSON in Git or managed in-app), with support for C4-style modeling.
- **Mermaid interoperability:** Import Mermaid diagrams to bootstrap intended state (binding diagram nodes to discovered OTel services), and export verified current state *back* to Mermaid so READMEs and docs stay honest automatically.
- **Continuous drift alerts** when observed reality disagrees with declared intent:
  - **Shadow dependency** — Service A calls the database directly instead of going through the GraphQL API.
  - **Undocumented component** — A new microservice, queue, or external API appeared in `prod` traces.
  - **Zombie path** — A declared service or edge has received zero traffic over a configured window.
  - **Lifecycle mismatch** — A component marked `deprecated` is still receiving production traffic.
  - **Environment skew** — `staging` and `prod` topologies diverged unexpectedly.

### 6. Architecture History & Time Travel
- Automatic versioned **snapshots** of your discovered topology, declared specs, and drift findings over time.
- **Time-travel slider** to inspect what your architecture looked like yesterday, last release, or last quarter.
- **Topology diffs:** Visually compare two points in time to highlight added/removed nodes, new dependencies, shifted regions, and resolved or newly introduced drift.
- **Change correlation:** Overlay deployment markers and historical traffic windows so incidents can be traced back to the exact structural or traffic shift that preceded them.

### 7. Pluggable DevX & Backstage Ecosystem
- **Headless, API-first core** exposing topology, live traffic buckets, Rhumblines, history, and drift via REST/GraphQL + WebSockets/SSE.
- **Catalog & metadata adapters** for **Backstage**, Port, Cortex, OpsLevel, Kubernetes labels, Terraform state, and cloud resource tags—enriching telemetry nodes with ownership, teams, domains, runbooks, and lifecycle without replacing existing portals.
- **Embeddable UI components** (React package / Web Component / auth-scoped iframe):
  - **Service entity tab** inside Backstage showing immediate blast radius (upstream callers → service → downstream dependencies) and live health.
  - **System & domain view** rendering the full interactive map and Rhumblines.
  - **Drift badges** surfaced directly on catalog entity pages.
- **CI/CD & chat loops:** Owner-aware Slack/Teams alerts (using catalog ownership) and PR checks flagging architectural drift or blast-radius changes.
- **Deep-links out, no rip-and-replace:** Click any slow edge or error spike to jump directly into raw traces/logs in Dynatrace, Grafana, or Datadog.

### 8. Optional Authentication & Access Control
Authentication is **fully configurable and can be turned on or off**:
- **Auth disabled (open mode):** Zero-friction mode for local development, sandbox exploration, demos, or trusted private networks.
- **Auth enabled (secured mode):**
  - SSO via **OIDC / OAuth2 / SAML** (GitHub, Google, Okta, Entra ID, Keycloak, etc.).
  - Scoped **API tokens** for collectors, CI/CD drift checks, and programmatic access.
  - **Signed/scoped embed tokens** for safely embedding live views inside Backstage or internal portals.
  - **Role-Based Access Control (RBAC)** (e.g., *Viewer*, *Editor*, *Admin*) and optional team/domain/environment scoping.
  - Audit trail for edits to declared architecture, Rhumblines, and drift rule acknowledgments.

---

## Additional Capabilities That Shape the Product

To stay reliable and genuinely useful at real organizational scale, Armillary is designed around a few practical pillars:

- **Entity Resolution & Aliasing:** Clean mapping rules (explicit annotations like `armillary.io/otel-service`, glob rules, and fuzzy matching) to reconcile `service.name`, Kubernetes workloads, serverless functions, load balancers, and catalog entities into a single logical node.
- **Semantic Zoom & Smart Grouping:** C4-inspired progressive disclosure (Org/Globe → Domain/Region → System → Service → Endpoint/DB) so diagrams stay readable at 10 services *or* 1,000+ services.
- **Honest Traffic Aggregation:** Driven by short rolling buckets (req/s, p50/p95/p99 latency, error rate) rather than pretending to render every raw packet—clearly indicating live window, delay, and sampling rate.
- **Multi-Source Provenance & Confidence:** Every node and edge tracks *where* it came from (`declared`, `discovered-infra`, `observed-traffic`, or reconciled) so users always know why something is on the map.
- **Blast-Radius & Incident Lens:** One-click isolation of upstream callers, downstream dependencies, and active error propagation paths during outages.
- **Deployment & Change Markers:** Ingest release events from GitHub Actions, Argo CD, or webhooks to annotate timeline history with *what changed and when*.
- **AI & Agent Context (Optional MCP):** Expose a read-only Model Context Protocol (MCP) / API endpoint so coding assistants can query real, verified architecture and drift findings instead of guessing from stale docs.
- **Easy Self-Hosting:** Lightweight single-node Docker Compose deployment for getting started quickly, scaling up to Helm/Kubernetes for org-wide rollouts.

---

## Conceptual Architecture

```mermaid
flowchart LR
    subgraph Sources["Telemetry & Metadata Sources"]
        OTel["OTel Collectors / Agents"]
        APM["Dynatrace / Tempo / Datadog / Honeycomb"]
        Cat["Backstage / Port / Cortex / K8s / Terraform"]
        Spec["Intended Specs (YAML / DSL / Mermaid)"]
    end

    subgraph Core["Armillary Core Engine (API-First)"]
        Ingest["Ingestion & Entity Resolution"]
        Graph["Topology & Environment Graph"]
        Traffic["Rolling Traffic Aggregator"]
        Drift["Drift Detection Engine"]
        Hist["Snapshot & History Store"]
        Auth["Optional Auth & RBAC"]
    end

    subgraph Views["Experience & Integrations"]
        UI["Standalone 2D / 3D Globe UI"]
        Plugin["Backstage & Portal Plugins"]
        Alerts["PR Checks / Slack / Webhooks"]
        Deep["Deep-Links (Traces & Logs)"]
    end

    OTel --> Ingest
    APM --> Ingest
    Cat --> Ingest
    Spec --> Drift

    Ingest --> Graph
    Ingest --> Traffic
    Graph --> Drift
    Graph --> Hist
    Traffic --> Hist

    Auth --> UI
    Auth --> Plugin
    Graph --> UI
    Traffic --> UI
    Drift --> UI
    Hist --> UI
    Graph --> Plugin
    Drift --> Alerts
    UI --> Deep
```

---

## What Armillary Is *Not*

- **Not a replacement for your APM or log storage.** Keep Dynatrace, Datadog, Grafana Tempo, or Loki for raw trace/log forensics—Armillary sits on top as the living architecture layer and deep-links straight into them.
- **Not a rigid diagramming tool.** You shouldn't have to manually maintain boxes and arrows to get value on day one.

---

## Proposed Roadmap

- **Phase 1 — Foundation & Live 2D Map (MVP)**
  - Headless core with OTel receiver/collector ingestion
  - Entity resolution & environment separation
  - Interactive 2D topology canvas with rolling traffic overlays and layer toggles
  - Auth toggle (`on`/`off` config) and local Docker Compose setup
- **Phase 2 — Rhumblines & Drift Detection**
  - Canonical intended-architecture schema + Mermaid import/export
  - Saved **Rhumblines** (feature flow tracking & trace seeding)
  - Continuous drift detection (shadow deps, undocumented nodes, zombie paths, env skew)
- **Phase 3 — 3D Globe & Architecture History**
  - 3D / geographic globe view showing user regions, edge traffic, and deployment topology
  - Snapshot history, time-travel slider, topology diffs, and deployment markers
- **Phase 4 — DevX Plugins & Enterprise Readiness**
  - Official **Backstage plugin** (entity blast-radius tab, system map, drift badges)
  - Adapter SDK for additional catalogs & telemetry backends
  - SSO/OIDC/SAML, RBAC, scoped embed tokens, CI/PR checks, and owner-aware alerting

---

## Stack & Monorepo Layout

Armillary is an **Nx monorepo** powered by **Bun** (frontend + API/orchestration) and **Rust** (high-speed telemetry aggregation, graph diffing, and drift engine), paired with drop-in **OpenTelemetry Collector** configs.

```text
armillary/
├── apps/
│   ├── web/               # React + TS (Bun-built) 2D / 3D Globe UI
│   ├── server/            # Bun API server (config, optional Auth/RBAC, OTLP ingest)
│   ├── collector/         # Drop-in OTel Collector configs (sidecar / DaemonSet / Compose)
│   └── marketing/         # Next.js marketing site, interactive demo & docs (Vercel)
├── packages/
│   ├── schema/            # Canonical data model (nodes, edges, env, Rhumblines, drift)
│   ├── sdk/               # Typed API client & future embeddable Backstage widgets
│   └── ui/                # Shared UI tokens and helpers
├── crates/
│   └── armillary-core/    # Rust core (rolling traffic buckets, future N-API/WASM bridge)
└── deploy/
    ├── docker/            # Local docker-compose (server + collector)
    └── helm/              # Future K8s Helm chart
```

### Quick Start

```bash
bun install
bun run build
bun run test
bun run rust:test
bun run dev
```

---

## Status

Early design and MVP scaffold phase. Contributions, ideas, and design discussions are welcome as the core schema and live 2D canvas take shape.
