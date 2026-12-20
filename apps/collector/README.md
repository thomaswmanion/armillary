# Armillary Collector

Drop-in OpenTelemetry Collector configurations for teams that want to collect and forward telemetry to Armillary without modifying their existing APM pipelines.

## Modes
- **Docker Compose:** See [`../../deploy/docker/docker-compose.yml`](../../deploy/docker/docker-compose.yml).
- **Kubernetes Sidecar:** Adapt [`k8s-sidecar.yaml`](./k8s-sidecar.yaml) alongside your application container and point your SDK at `http://localhost:4318` (HTTP) or `http://localhost:4317` (gRPC).
- **Cluster DaemonSet / Gateway:** Mount [`otel-collector-config.yaml`](./otel-collector-config.yaml) and set `ARMILLARY_INGEST_ENDPOINT` to your Armillary server URL.
