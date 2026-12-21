"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { DriftFinding, TopologyEdge, TopologyNode } from "@armillary/schema";
import { ARMILLARY_COLORS, provenanceColor, severityColor } from "@armillary/ui";
import { subscribeDemoSpans, type DemoSpanEvent } from "@/lib/demoTelemetry";

type EnvKey = "prod" | "staging" | "dev";

interface PositionedNode extends TopologyNode {
  x: number;
  y: number;
}

const PROD_NODES: PositionedNode[] = [
  {
    id: "client-us",
    name: "Users (US-Central)",
    kind: "client-region",
    env: "prod",
    region: "us-central",
    provenance: "observed-traffic",
    aliases: [],
    tags: { geo: "NA" },
    x: 95,
    y: 190,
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
    x: 270,
    y: 190,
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
    x: 455,
    y: 120,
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
    x: 635,
    y: 190,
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
    x: 455,
    y: 285,
  },
  {
    id: "stripe-api",
    name: "Stripe API",
    kind: "external",
    env: "prod",
    provenance: "observed-traffic",
    aliases: ["api.stripe.com"],
    tags: { provider: "stripe" },
    x: 805,
    y: 190,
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
    traffic: {
      windowStartIso: "live",
      windowSeconds: 10,
      delaySeconds: 10,
      requestCount: 4200,
      errorCount: 8,
      rps: 420,
      errorRate: 0.002,
      latencyP50Ms: 18,
      latencyP95Ms: 42,
      latencyP99Ms: 78,
    },
  },
  {
    id: "e-edge-gql",
    source: "edge-gw",
    target: "graphql-api",
    protocol: "graphql",
    env: "prod",
    provenance: "reconciled",
    traffic: {
      windowStartIso: "live",
      windowSeconds: 10,
      delaySeconds: 10,
      requestCount: 4150,
      errorCount: 12,
      rps: 415,
      errorRate: 0.003,
      latencyP50Ms: 12,
      latencyP95Ms: 31,
      latencyP99Ms: 64,
    },
  },
  {
    id: "e-gql-checkout",
    source: "graphql-api",
    target: "checkout-svc",
    protocol: "grpc",
    env: "prod",
    provenance: "reconciled",
    traffic: {
      windowStartIso: "live",
      windowSeconds: 10,
      delaySeconds: 10,
      requestCount: 1800,
      errorCount: 14,
      rps: 180,
      errorRate: 0.008,
      latencyP50Ms: 22,
      latencyP95Ms: 68,
      latencyP99Ms: 124,
    },
  },
  {
    id: "e-checkout-db",
    source: "checkout-svc",
    target: "orders-db",
    protocol: "sql",
    env: "prod",
    provenance: "observed-traffic",
    traffic: {
      windowStartIso: "live",
      windowSeconds: 10,
      delaySeconds: 10,
      requestCount: 2100,
      errorCount: 2,
      rps: 210,
      errorRate: 0.001,
      latencyP50Ms: 4,
      latencyP95Ms: 14,
      latencyP99Ms: 29,
    },
  },
  {
    id: "e-checkout-stripe",
    source: "checkout-svc",
    target: "stripe-api",
    protocol: "http",
    env: "prod",
    provenance: "reconciled",
    traffic: {
      windowStartIso: "live",
      windowSeconds: 10,
      delaySeconds: 10,
      requestCount: 420,
      errorCount: 5,
      rps: 42,
      errorRate: 0.012,
      latencyP50Ms: 140,
      latencyP95Ms: 290,
      latencyP99Ms: 480,
    },
  },
];

const PROD_DRIFT: DriftFinding[] = [
  {
    id: "drift-1",
    kind: "shadow-dependency",
    severity: "warning",
    env: "prod",
    title: "Shadow dependency: checkout-svc → orders-db",
    description:
      "Observed SQL calls in production traces bypass the declared GraphQL API boundary.",
    edgeId: "e-checkout-db",
    detectedAtIso: "10s ago",
  },
  {
    id: "drift-2",
    kind: "undocumented-component",
    severity: "info",
    env: "prod",
    title: "Undocumented external host: api.stripe.com",
    description: "Discovered via OTel egress spans; not yet mapped to a catalog entity.",
    nodeId: "stripe-api",
    detectedAtIso: "10s ago",
  },
];

const CHECKOUT_RHUMBLINE = new Set([
  "e-users-edge",
  "e-edge-gql",
  "e-gql-checkout",
  "e-checkout-stripe",
]);

export function TopologyDemo() {
  const [env, setEnv] = useState<EnvKey>("prod");
  const [showTraffic, setShowTraffic] = useState(true);
  const [showDrift, setShowDrift] = useState(true);
  const [highlightRhumbline, setHighlightRhumbline] = useState(false);
  const [selectedId, setSelectedId] = useState<string>("checkout-svc");
  const [liveCount, setLiveCount] = useState(0);
  const [recentSpans, setRecentSpans] = useState<DemoSpanEvent[]>([]);
  const [hotEdges, setHotEdges] = useState<Record<string, { extraRps: number; lastMs: number; errors: number; pulseAt: number }>>({});

  useEffect(() => {
    return subscribeDemoSpans((incoming) => {
      const now = Date.now();
      setLiveCount((c) => c + incoming.length);
      setRecentSpans((prev) => [...incoming].reverse().concat(prev).slice(0, 5));
      setHotEdges((prev) => {
        const next = { ...prev };
        for (const span of incoming) {
          const existing = next[span.edgeId] ?? { extraRps: 0, lastMs: span.durationMs, errors: 0, pulseAt: now };
          next[span.edgeId] = {
            extraRps: existing.extraRps + 1,
            lastMs: span.durationMs,
            errors: existing.errors + (span.isError ? 1 : 0),
            pulseAt: now,
          };
        }
        return next;
      });
    });
  }, []);

  const nodes = useMemo(() => {
    if (env === "staging") return PROD_NODES.slice(0, 4).map((n) => ({ ...n, env }));
    if (env === "dev") return PROD_NODES.slice(0, 3).map((n) => ({ ...n, env }));
    return PROD_NODES;
  }, [env]);

  const edges = useMemo(() => {
    const scale = env === "staging" ? 0.15 : env === "dev" ? 0.05 : 1;
    const base =
      env === "staging"
        ? PROD_EDGES.slice(0, 3)
        : env === "dev"
          ? PROD_EDGES.slice(0, 2)
          : PROD_EDGES;
    return base.map((e) => {
      const hot = env === "prod" ? hotEdges[e.id] : undefined;
      return {
        ...e,
        env,
        traffic: {
          ...e.traffic,
          rps: Math.max(1, Math.round(e.traffic.rps * scale)) + (hot?.extraRps ?? 0),
          latencyP95Ms: hot ? hot.lastMs : e.traffic.latencyP95Ms,
          errorCount: e.traffic.errorCount + (hot?.errors ?? 0),
        },
      };
    });
  }, [env, hotEdges]);

  const nodeMap = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);
  const selectedNode = nodeMap.get(selectedId) ?? nodes[0];
  const drift = env === "prod" ? PROD_DRIFT : [];
  const driftEdgeIds = new Set(drift.map((d) => d.edgeId).filter(Boolean));
  const driftNodeIds = new Set(drift.map((d) => d.nodeId).filter(Boolean));

  return (
    <div className="demo-shell">
      <div className="demo-toolbar">
        <div className="tab-group" role="tablist" aria-label="Environment">
          {(["prod", "staging", "dev"] as EnvKey[]).map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={env === key}
              className={env === key ? "tab tab-active" : "tab"}
              onClick={() => setEnv(key)}
            >
              {key === "prod" ? "Production" : key === "staging" ? "Staging" : "Development"}
            </button>
          ))}
        </div>

        <div className="toggle-group">
          <label>
            <input
              type="checkbox"
              checked={showTraffic}
              onChange={(e) => setShowTraffic(e.target.checked)}
            />
            Traffic pulses
          </label>
          <label>
            <input
              type="checkbox"
              checked={showDrift}
              onChange={(e) => setShowDrift(e.target.checked)}
            />
            Drift alerts
          </label>
          <label>
            <input
              type="checkbox"
              checked={highlightRhumbline}
              onChange={(e) => setHighlightRhumbline(e.target.checked)}
            />
            Rhumbline: Checkout
          </label>
          <Link
            href="/demoapp"
            target="_blank"
            className="btn btn-sm"
            style={{ borderColor: "rgba(76,201,240,0.5)", color: "#7ce0ff" }}
          >
            Open Demo App ↗
          </Link>
        </div>
      </div>

      <div className="demo-body">
        <div className="demo-canvas">
          <svg viewBox="0 0 900 370" role="img" aria-label="Interactive Armillary architecture demo">
            <defs>
              <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
                <path
                  d="M 32 0 L 0 0 0 32"
                  fill="none"
                  stroke="rgba(35,50,77,0.35)"
                  strokeWidth="0.7"
                />
              </pattern>
            </defs>
            <rect width="900" height="370" fill="url(#grid)" rx="8" />

            {/* Edges */}
            {edges.map((edge) => {
              const s = nodeMap.get(edge.source);
              const t = nodeMap.get(edge.target);
              if (!s || !t) return null;

              const isDrift = showDrift && driftEdgeIds.has(edge.id);
              const inRhumbline = highlightRhumbline && CHECKOUT_RHUMBLINE.has(edge.id);
              const dimmed = highlightRhumbline && !inRhumbline;
              const hot = env === "prod" ? hotEdges[edge.id] : undefined;
              const hasLiveError = Boolean(hot && hot.errors > 0);

              const stroke = hasLiveError
                ? ARMILLARY_COLORS.rose
                : isDrift
                  ? ARMILLARY_COLORS.amber
                  : inRhumbline
                    ? ARMILLARY_COLORS.brass
                    : ARMILLARY_COLORS.cyan;

              const midX = (s.x + t.x) / 2;
              const midY = (s.y + t.y) / 2;

              return (
                <g key={edge.id} opacity={dimmed ? 0.25 : 1}>
                  <line
                    x1={s.x}
                    y1={s.y}
                    x2={t.x}
                    y2={t.y}
                    stroke={stroke}
                    strokeOpacity={0.35}
                    strokeWidth={inRhumbline ? 4 : 2.5}
                  />
                  {showTraffic ? (
                    <line
                      x1={s.x}
                      y1={s.y}
                      x2={t.x}
                      y2={t.y}
                      stroke={stroke}
                      strokeWidth={inRhumbline ? 3 : 2}
                      className="edge-pulse"
                    />
                  ) : null}
                  {showTraffic ? (
                    <g transform={`translate(${midX}, ${midY - 12})`}>
                      <rect
                        x="-42"
                        y="-10"
                        width="84"
                        height="20"
                        rx="6"
                        fill="#0c1220"
                        stroke="rgba(35,50,77,0.9)"
                      />
                      <text
                        x="0"
                        y="4"
                        textAnchor="middle"
                        fontSize="10"
                        fill="#cfe0f5"
                      >
                        {edge.traffic.rps} rps · {edge.traffic.latencyP95Ms}ms
                      </text>
                    </g>
                  ) : null}
                </g>
              );
            })}

            {/* Nodes */}
            {nodes.map((node) => {
              const isSelected = selectedNode?.id === node.id;
              const isDrift = showDrift && driftNodeIds.has(node.id);
              const color = isDrift ? ARMILLARY_COLORS.amber : provenanceColor(node.provenance);
              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  style={{ cursor: "pointer" }}
                  onClick={() => setSelectedId(node.id)}
                >
                  <rect
                    x="-68"
                    y="-28"
                    width="136"
                    height="56"
                    rx="10"
                    fill="#101726"
                    stroke={isSelected ? ARMILLARY_COLORS.brass : color}
                    strokeWidth={isSelected ? 2.6 : 1.5}
                  />
                  <circle cx="-50" cy="-8" r="4.5" fill={color} />
                  <text
                    x="-39"
                    y="-4"
                    fontSize="9.5"
                    fill="#8ea2c0"
                    style={{ textTransform: "uppercase" }}
                  >
                    {node.kind}
                  </text>
                  <text x="0" y="15" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#e6edf7">
                    {node.name}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <aside className="demo-sidebar">
          <div>
            <h3>Live Spans Received ({liveCount})</h3>
            <div className="inspector-card">
              {recentSpans.length === 0 ? (
                <p>
                  Open{" "}
                  <Link href="/demoapp" target="_blank" style={{ color: "#4cc9f0", textDecoration: "underline" }}>
                    /demoapp
                  </Link>{" "}
                  in another tab and click actions to watch live traffic fly in here.
                </p>
              ) : (
                recentSpans.map((span) => (
                  <div key={span.spanId} className="kv">
                    <span style={{ color: span.isError ? "#fb7185" : "#cfe0f5" }}>
                      {span.source}→{span.target}
                    </span>
                    <span style={{ color: span.isError ? "#fb7185" : "#4cc9f0" }}>
                      {span.durationMs}ms
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div>
            <h3>Selected Node</h3>
            <div className="inspector-card">
              <strong>{selectedNode?.name}</strong>
              <div className="kv" style={{ marginTop: 8 }}>
                <span>Kind</span>
                <span>{selectedNode?.kind}</span>
              </div>
              <div className="kv">
                <span>Provenance</span>
                <span style={{ color: provenanceColor(selectedNode.provenance) }}>
                  {selectedNode?.provenance}
                </span>
              </div>
              {selectedNode?.region ? (
                <div className="kv">
                  <span>Region</span>
                  <span>{selectedNode.region}</span>
                </div>
              ) : null}
              {selectedNode?.network ? (
                <div className="kv">
                  <span>Network</span>
                  <span>{selectedNode.network}</span>
                </div>
              ) : null}
              {selectedNode?.owner ? (
                <div className="kv">
                  <span>Owner</span>
                  <span>{selectedNode.owner}</span>
                </div>
              ) : null}
            </div>
          </div>

          <div>
            <h3>Drift Findings ({showDrift ? drift.length : 0})</h3>
            {!showDrift ? (
              <div className="inspector-card">
                <p>Drift overlay is hidden. Toggle it on to inspect intent mismatches.</p>
              </div>
            ) : drift.length === 0 ? (
              <div className="inspector-card">
                <p>No drift detected in {env}.</p>
              </div>
            ) : (
              drift.map((item) => (
                <div key={item.id} className="inspector-card" style={{ marginBottom: 8 }}>
                  <strong style={{ color: severityColor(item.severity) }}>
                    {item.severity.toUpperCase()}
                  </strong>
                  <p style={{ color: "#e6edf7", fontWeight: 600 }}>{item.title}</p>
                  <p>{item.description}</p>
                </div>
              ))
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
