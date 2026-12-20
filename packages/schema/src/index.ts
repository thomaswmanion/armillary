export type Provenance =
  | "declared"
  | "discovered-infra"
  | "observed-traffic"
  | "reconciled";

export type NodeKind =
  | "client-region"
  | "gateway"
  | "service"
  | "api"
  | "database"
  | "queue"
  | "external";

export type DriftKind =
  | "shadow-dependency"
  | "undocumented-component"
  | "zombie-path"
  | "lifecycle-mismatch"
  | "environment-skew";

export type DriftSeverity = "info" | "warning" | "critical";

export interface RollingTrafficBucket {
  windowStartIso: string;
  windowSeconds: number;
  delaySeconds: number;
  requestCount: number;
  errorCount: number;
  rps: number;
  errorRate: number;
  latencyP50Ms: number;
  latencyP95Ms: number;
  latencyP99Ms: number;
}

export interface TopologyNode {
  id: string;
  name: string;
  kind: NodeKind;
  env: string;
  region?: string;
  network?: string;
  owner?: string;
  lifecycle?: "active" | "deprecated" | "experimental";
  provenance: Provenance;
  aliases: string[];
  tags: Record<string, string>;
}

export interface TopologyEdge {
  id: string;
  source: string;
  target: string;
  protocol: "http" | "grpc" | "graphql" | "sql" | "amqp" | "kafka" | "tcp" | "unknown";
  env: string;
  provenance: Provenance;
  traffic: RollingTrafficBucket;
}

export interface Rhumbline {
  id: string;
  name: string;
  description: string;
  env: string;
  nodeIds: string[];
  edgeIds: string[];
  seededFromTraceId?: string;
  rps: number;
  p95LatencyMs: number;
  errorRate: number;
}

export interface DriftFinding {
  id: string;
  kind: DriftKind;
  severity: DriftSeverity;
  env: string;
  title: string;
  description: string;
  nodeId?: string;
  edgeId?: string;
  detectedAtIso: string;
}

export interface EnvironmentSummary {
  id: string;
  label: string;
  nodeCount: number;
  edgeCount: number;
  driftCount: number;
}

export interface TopologySnapshot {
  env: string;
  capturedAtIso: string;
  delaySeconds: number;
  nodes: TopologyNode[];
  edges: TopologyEdge[];
}

export interface HealthStatus {
  status: "ok" | "degraded";
  service: "armillary-server";
  version: string;
  authEnabled: boolean;
  otlpEnabled: boolean;
  rustCore: {
    wired: boolean;
    mode: "pending-ffi" | "napi" | "wasm";
  };
}

export interface ArmillaryConfig {
  host: string;
  port: number;
  defaultEnv: string;
  otlpEnabled: boolean;
  trafficDelaySeconds: number;
  auth: {
    enabled: boolean;
    oidcIssuer?: string;
    oidcClientId?: string;
  };
}

export function computeErrorRate(requestCount: number, errorCount: number): number {
  if (requestCount <= 0) return 0;
  return Number((errorCount / requestCount).toFixed(4));
}
