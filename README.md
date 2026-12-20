# Armillary

**Living software architecture verified by live telemetry.**

Armillary bridges the gap between static architecture diagrams and noisy observability maps. It ingests OpenTelemetry (OTel) data to auto-discover your real topology, overlays near-real-time traffic across environments and regions, and detects drift between your *intended* architecture and what is *actually* running.

> Named after the medieval *armillary sphere*—a 3D model of interlocking rings used to visualize and align different layers of the world at once.

## Vision

- **Telemetry-native auto-discovery** — Ingest OTel from existing sources (Dynatrace, Grafana Tempo, Datadog, Honeycomb, OTel Collector) or deploy a drop-in collector to derive services, dependencies, and environments automatically.
- **Spatial 2D & 3D visualization** — Zoom from global user traffic → regions/networks/gateways → services → databases, with real-time layer toggles to show or hide any part of the system.
- **Rhumblines (saved feature flows)** — Save named paths through your architecture (e.g., *Checkout*, *Auth*) and track live usage, latency, and health over time.
- **Architecture drift detection** — Define intended architecture (via typed YAML/DSL or imported Mermaid/Backstage catalog) and get alerted when live traffic diverges (shadow dependencies, undocumented services, zombie paths, environment skew).
- **Pluggable into DevX portals** — Headless API-first core with embeddable views and bidirectional integrations for Backstage and other developer portals.

## Status

Early design & architecture phase.
