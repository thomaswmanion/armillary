import React, { useEffect, useMemo, useState } from "react";
import type {
  DriftFinding,
  EnvironmentSummary,
  HealthStatus,
  Rhumbline,
  TopologySnapshot,
} from "@armillary/schema";
import { ArmillaryClient } from "@armillary/sdk";
import { provenanceColor, severityColor } from "@armillary/ui";

export function App() {
  const client = useMemo(() => new ArmillaryClient(""), []);
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [envs, setEnvs] = useState<EnvironmentSummary[]>([]);
  const [activeEnv, setActiveEnv] = useState("prod");
  const [topology, setTopology] = useState<TopologySnapshot | null>(null);
  const [rhumblines, setRhumblines] = useState<Rhumbline[]>([]);
  const [drift, setDrift] = useState<DriftFinding[]>([]);
  const [showTraffic, setShowTraffic] = useState(true);
  const [showDrift, setShowDrift] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([client.health(), client.environments()])
      .then(([h, e]) => {
        setHealth(h);
        setEnvs(e);
      })
      .catch((err) => setError(err instanceof Error ? err.message : String(err)));
  }, [client]);

  useEffect(() => {
    Promise.all([
      client.topology(activeEnv),
      client.rhumblines(activeEnv),
      client.drift(activeEnv),
    ])
      .then(([t, r, d]) => {
        setTopology(t);
        setRhumblines(r);
        setDrift(d);
        setError(null);
      })
      .catch((err) => setError(err instanceof Error ? err.message : String(err)));
  }, [client, activeEnv]);

  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">
          <span className="ring" aria-hidden="true" />
          <div>
            <h1>Armillary</h1>
            <p className="subtitle">Living architecture verified by live OpenTelemetry traffic</p>
          </div>
        </div>
        <div className="badges">
          <span className="badge">
            Server: {health ? health.status.toUpperCase() : "CONNECTING"}
          </span>
          <span className="badge">
            Auth: {health ? (health.authEnabled ? "ON" : "OPEN") : "—"}
          </span>
          <span className="badge badge-accent">
            OTLP: {health?.otlpEnabled ? "ACTIVE" : "OFF"}
          </span>
        </div>
      </header>

      <section className="toolbar">
        <div className="env-tabs">
          {envs.map((env) => (
            <button
              key={env.id}
              type="button"
              className={env.id === activeEnv ? "tab tab-active" : "tab"}
              onClick={() => setActiveEnv(env.id)}
            >
              {env.label} <span className="count">{env.nodeCount}</span>
            </button>
          ))}
        </div>
        <div className="toggles">
          <label>
            <input
              type="checkbox"
              checked={showTraffic}
              onChange={(e) => setShowTraffic(e.target.checked)}
            />
            Traffic Overlay
          </label>
          <label>
            <input
              type="checkbox"
              checked={showDrift}
              onChange={(e) => setShowDrift(e.target.checked)}
            />
            Drift Findings
          </label>
        </div>
      </section>

      {error ? <div className="error-banner">{error}</div> : null}

      <main className="grid">
        <section className="panel">
          <h2>Topology Nodes ({topology?.nodes.length ?? 0})</h2>
          <div className="node-list">
            {topology?.nodes.map((node) => (
              <article key={node.id} className="card">
                <div className="card-head">
                  <strong>{node.name}</strong>
                  <span
                    className="dot-label"
                    style={{ color: provenanceColor(node.provenance) }}
                  >
                    {node.provenance}
                  </span>
                </div>
                <div className="meta">
                  <span>{node.kind}</span>
                  {node.region ? <span>{node.region}</span> : null}
                  {node.owner ? <span>{node.owner}</span> : null}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="panel">
          <h2>Edges &amp; Rolling Traffic ({topology?.edges.length ?? 0})</h2>
          <div className="node-list">
            {topology?.edges.map((edge) => (
              <article key={edge.id} className="card">
                <div className="card-head">
                  <strong>
                    {edge.source} → {edge.target}
                  </strong>
                  <span className="pill">{edge.protocol}</span>
                </div>
                {showTraffic ? (
                  <div className="meta">
                    <span>{edge.traffic.rps} req/s</span>
                    <span>p95 {edge.traffic.latencyP95Ms}ms</span>
                    <span>err {(edge.traffic.errorRate * 100).toFixed(2)}%</span>
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        </section>

        <section className="panel">
          <h2>Rhumblines ({rhumblines.length})</h2>
          {rhumblines.length === 0 ? (
            <p className="muted">No saved feature flows for {activeEnv} yet.</p>
          ) : (
            rhumblines.map((r) => (
              <article key={r.id} className="card">
                <strong>{r.name}</strong>
                <p className="muted small">{r.description}</p>
                <div className="meta">
                  <span>{r.rps} req/s</span>
                  <span>p95 {r.p95LatencyMs}ms</span>
                  <span>{r.nodeIds.length} nodes</span>
                </div>
              </article>
            ))
          )}

          {showDrift ? (
            <>
              <h2 className="section-gap">Drift ({drift.length})</h2>
              {drift.length === 0 ? (
                <p className="muted">No drift detected in {activeEnv}.</p>
              ) : (
                drift.map((d) => (
                  <article key={d.id} className="card">
                    <div className="card-head">
                      <strong>{d.title}</strong>
                      <span
                        className="dot-label"
                        style={{ color: severityColor(d.severity) }}
                      >
                        {d.severity}
                      </span>
                    </div>
                    <p className="muted small">{d.description}</p>
                  </article>
                ))
              )}
            </>
          ) : null}
        </section>
      </main>
    </div>
  );
}
