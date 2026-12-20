import type {
  DriftFinding,
  EnvironmentSummary,
  Rhumbline,
  TopologyEdge,
  TopologyNode,
  TopologySnapshot,
} from "@armillary/schema";

const nowIso = () => new Date().toISOString();

function bucket(rps: number, errorRate: number, p50: number, p95: number, p99: number) {
  const windowSeconds = 10;
  const requestCount = Math.round(rps * windowSeconds);
  const errorCount = Math.round(requestCount * errorRate);
  return {
    windowStartIso: nowIso(),
    windowSeconds,
    delaySeconds: 10,
    requestCount,
    errorCount,
    rps,
    errorRate,
    latencyP50Ms: p50,
    latencyP95Ms: p95,
    latencyP99Ms: p99,
  };
}

const PROD_NODES: TopologyNode[] = [
  {
    id: "client-us",
    name: "Users (US-Central)",
    kind: "client-region",
    env: "prod",
    region: "us-central",
    provenance: "observed-traffic",
    aliases: [],
    tags: { geo: "NA" },
  },
  {
    id: "edge-gw",
    name: "Edge Gateway",
    kind: "gateway",
    env: "prod",
    region: "us-east-1",
    network: "public-edge",
    owner: "platform-team",
    lifecycle: "active",
    provenance: "reconciled",
    aliases: ["envoy-edge"],
    tags: { tier: "edge" },
  },
  {
    id: "graphql-api",
    name: "GraphQL API",
    kind: "api",
    env: "prod",
    region: "us-east-1",
    network: "vpc-prod",
    owner: "api-team",
    lifecycle: "active",
    provenance: "reconciled",
    aliases: ["api-gateway-gql"],
    tags: { tier: "api" },
  },
  {
    id: "checkout-svc",
    name: "Checkout Service",
    kind: "service",
    env: "prod",
    region: "us-east-1",
    network: "vpc-prod",
    owner: "commerce-team",
    lifecycle: "active",
    provenance: "reconciled",
    aliases: ["checkout"],
    tags: { domain: "commerce" },
  },
  {
    id: "orders-db",
    name: "Orders Postgres",
    kind: "database",
    env: "prod",
    region: "us-east-1",
    network: "vpc-prod-data",
    owner: "commerce-team",
    lifecycle: "active",
    provenance: "reconciled",
    aliases: ["pg-orders-prod"],
    tags: { engine: "postgres" },
  },
  {
    id: "stripe-api",
    name: "Stripe API",
    kind: "external",
    env: "prod",
    provenance: "observed-traffic",
    aliases: ["api.stripe.com"],
    tags: { provider: "stripe" },
  },
];

const PROD_EDGES: TopologyEdge[] = [
  {
    id: "e-users-edge",
    source: "client-us",
    target: "edge-gw",
    protocol: "http",
    env: "prod",
    provenance: "observed-traffic",
    traffic: bucket(420, 0.002, 18, 42, 78),
  },
  {
    id: "e-edge-gql",
    source: "edge-gw",
    target: "graphql-api",
    protocol: "graphql",
    env: "prod",
    provenance: "reconciled",
    traffic: bucket(415, 0.003, 12, 31, 64),
  },
  {
    id: "e-gql-checkout",
    source: "graphql-api",
    target: "checkout-svc",
    protocol: "grpc",
    env: "prod",
    provenance: "reconciled",
    traffic: bucket(180, 0.008, 22, 68, 124),
  },
  {
    id: "e-checkout-db",
    source: "checkout-svc",
    target: "orders-db",
    protocol: "sql",
    env: "prod",
    provenance: "observed-traffic",
    traffic: bucket(210, 0.001, 4, 14, 29),
  },
  {
    id: "e-checkout-stripe",
    source: "checkout-svc",
    target: "stripe-api",
    protocol: "http",
    env: "prod",
    provenance: "reconciled",
    traffic: bucket(42, 0.012, 140, 290, 480),
  },
];

const DRIFT_FINDINGS: DriftFinding[] = [
  {
    id: "drift-1",
    kind: "shadow-dependency",
    severity: "warning",
    env: "prod",
    title: "Direct database read bypassing GraphQL API",
    description: "checkout-svc queries orders-db directly in observed OTel traces without a declared edge in intent spec.",
    edgeId: "e-checkout-db",
    detectedAtIso: nowIso(),
  },
  {
    id: "drift-2",
    kind: "undocumented-component",
    severity: "info",
    env: "prod",
    title: "External host observed in checkout traces",
    description: "api.stripe.com appeared in observed production traffic and is not yet linked to a catalog entity.",
    nodeId: "stripe-api",
    detectedAtIso: nowIso(),
  },
];

const RHUMBLINES: Rhumbline[] = [
  {
    id: "rh-checkout",
    name: "Checkout",
    description: "End-to-end cart checkout flow from edge ingress through payment confirmation.",
    env: "prod",
    nodeIds: ["client-us", "edge-gw", "graphql-api", "checkout-svc", "orders-db", "stripe-api"],
    edgeIds: ["e-users-edge", "e-edge-gql", "e-gql-checkout", "e-checkout-db", "e-checkout-stripe"],
    seededFromTraceId: "4bf92f3577b34da6a3ce929d0e0e4736",
    rps: 42,
    p95LatencyMs: 312,
    errorRate: 0.012,
  },
];

export function listEnvironments(): EnvironmentSummary[] {
  return [
    {
      id: "prod",
      label: "Production",
      nodeCount: PROD_NODES.length,
      edgeCount: PROD_EDGES.length,
      driftCount: DRIFT_FINDINGS.length,
    },
    {
      id: "staging",
      label: "Staging",
      nodeCount: 4,
      edgeCount: 3,
      driftCount: 0,
    },
    {
      id: "dev",
      label: "Development",
      nodeCount: 3,
      edgeCount: 2,
      driftCount: 0,
    },
  ];
}

export function getTopology(env: string, delaySeconds: number): TopologySnapshot {
  if (env === "staging") {
    const nodes = PROD_NODES.slice(0, 4).map((n) => ({ ...n, env: "staging" }));
    const edges = PROD_EDGES.slice(0, 3).map((e) => ({
      ...e,
      env: "staging",
      traffic: { ...e.traffic, rps: Math.round(e.traffic.rps * 0.15) },
    }));
    return { env: "staging", capturedAtIso: nowIso(), delaySeconds, nodes, edges };
  }
  if (env === "dev") {
    const nodes = PROD_NODES.slice(0, 3).map((n) => ({ ...n, env: "dev" }));
    const edges = PROD_EDGES.slice(0, 2).map((e) => ({
      ...e,
      env: "dev",
      traffic: { ...e.traffic, rps: Math.round(e.traffic.rps * 0.05) },
    }));
    return { env: "dev", capturedAtIso: nowIso(), delaySeconds, nodes, edges };
  }
  return {
    env: "prod",
    capturedAtIso: nowIso(),
    delaySeconds,
    nodes: PROD_NODES,
    edges: PROD_EDGES,
  };
}

export function getRhumblines(env: string): Rhumbline[] {
  return env === "prod" ? RHUMBLINES : [];
}

export function getDriftFindings(env: string): DriftFinding[] {
  return env === "prod" ? DRIFT_FINDINGS : [];
}
