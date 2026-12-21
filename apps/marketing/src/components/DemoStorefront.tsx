"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  publishDemoSpans,
  randomHex,
  type DemoSpanEvent,
} from "@/lib/demoTelemetry";

interface CatalogItem {
  id: string;
  name: string;
  price: string;
  tag: string;
}

const CATALOG: CatalogItem[] = [
  { id: "brass-sphere", name: "Brass Meridian Sphere", price: "$240", tag: "Flagship" },
  { id: "celestial-globe", name: "Celestial Star Globe", price: "$185", tag: "Popular" },
  { id: "rhumb-compass", name: "Rhumbline Pocket Compass", price: "$95", tag: "New" },
];

export function DemoStorefront() {
  const [cart, setCart] = useState<CatalogItem[]>([CATALOG[0]]);
  const [log, setLog] = useState<DemoSpanEvent[]>([]);
  const [bursting, setBursting] = useState(false);

  const emitTrace = (action: string, hops: Omit<DemoSpanEvent, "traceId" | "spanId" | "action" | "timestampMs">[]) => {
    const traceId = randomHex(32);
    const now = Date.now();
    const spans: DemoSpanEvent[] = hops.map((hop, idx) => ({
      ...hop,
      traceId,
      spanId: randomHex(16),
      action,
      timestampMs: now + idx * 12,
    }));
    publishDemoSpans(spans);
    setLog((prev) => [...spans.reverse(), ...prev].slice(0, 12));
  };

  const handleBrowse = () => {
    emitTrace("GET /catalog", [
      { edgeId: "e-users-edge", source: "client-us", target: "edge-gw", protocol: "http", durationMs: 16 + Math.round(Math.random() * 14), isError: false },
      { edgeId: "e-edge-gql", source: "edge-gw", target: "graphql-api", protocol: "graphql", durationMs: 14 + Math.round(Math.random() * 18), isError: false },
    ]);
  };

  const handleAddToCart = (item: CatalogItem) => {
    setCart((prev) => [...prev, item]);
    emitTrace(`mutation AddToCart(${item.id})`, [
      { edgeId: "e-users-edge", source: "client-us", target: "edge-gw", protocol: "http", durationMs: 18 + Math.round(Math.random() * 12), isError: false },
      { edgeId: "e-edge-gql", source: "edge-gw", target: "graphql-api", protocol: "graphql", durationMs: 20 + Math.round(Math.random() * 15), isError: false },
      { edgeId: "e-gql-checkout", source: "graphql-api", target: "checkout-svc", protocol: "grpc", durationMs: 26 + Math.round(Math.random() * 20), isError: false },
    ]);
  };

  const handleCheckout = () => {
    emitTrace("POST /checkout (Stripe)", [
      { edgeId: "e-users-edge", source: "client-us", target: "edge-gw", protocol: "http", durationMs: 20, isError: false },
      { edgeId: "e-edge-gql", source: "edge-gw", target: "graphql-api", protocol: "graphql", durationMs: 24, isError: false },
      { edgeId: "e-gql-checkout", source: "graphql-api", target: "checkout-svc", protocol: "grpc", durationMs: 38 + Math.round(Math.random() * 25), isError: false },
      { edgeId: "e-checkout-db", source: "checkout-svc", target: "orders-db", protocol: "sql", durationMs: 12 + Math.round(Math.random() * 14), isError: false, isShadowDrift: true },
      { edgeId: "e-checkout-stripe", source: "checkout-svc", target: "stripe-api", protocol: "http", durationMs: 180 + Math.round(Math.random() * 160), isError: false },
    ]);
    setCart([]);
  };

  const handleShadowDbBypass = () => {
    emitTrace("SQL direct read (shadow drift)", [
      { edgeId: "e-checkout-db", source: "checkout-svc", target: "orders-db", protocol: "sql", durationMs: 8 + Math.round(Math.random() * 9), isError: false, isShadowDrift: true },
    ]);
  };

  const handleSimulateError = () => {
    emitTrace("POST /checkout (502 Stripe timeout)", [
      { edgeId: "e-users-edge", source: "client-us", target: "edge-gw", protocol: "http", durationMs: 22, isError: false },
      { edgeId: "e-gql-checkout", source: "graphql-api", target: "checkout-svc", protocol: "grpc", durationMs: 410, isError: true },
      { edgeId: "e-checkout-stripe", source: "checkout-svc", target: "stripe-api", protocol: "http", durationMs: 1240, isError: true },
    ]);
  };

  const handleBurst = () => {
    if (bursting) return;
    setBursting(true);
    let ticks = 0;
    const timer = window.setInterval(() => {
      ticks += 1;
      const roll = Math.random();
      if (roll < 0.35) handleBrowse();
      else if (roll < 0.65) handleShadowDbBypass();
      else if (roll < 0.88) handleCheckout();
      else handleSimulateError();

      if (ticks >= 10) {
        window.clearInterval(timer);
        setBursting(false);
      }
    }, 320);
  };

  return (
    <div className="container section">
      <div className="section-header">
        <span className="card-tag">Demo Storefront · demoapp.armillary.io</span>
        <h2>Astrolabe Supply Co.</h2>
        <p>
          Open{" "}
          <Link
            href="/demo"
            target="_blank"
            style={{ color: "#4cc9f0", textDecoration: "underline" }}
          >
            the Armillary Live Demo in a second tab
          </Link>{" "}
          and click actions below. Every click emits OTel-shaped trace spans over{" "}
          <code>BroadcastChannel</code> and lights up the architecture map in real time.
        </p>
      </div>

      <div className="grid-2" style={{ alignItems: "start" }}>
        <div className="card">
          <h3>Storefront Actions</h3>
          <p style={{ marginBottom: 14 }}>
            Cart currently has <strong>{cart.length}</strong> item{cart.length === 1 ? "" : "s"}.
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 18 }}>
            {CATALOG.map((item) => (
              <div
                key={item.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 12,
                  padding: "10px 12px",
                  borderRadius: 8,
                  background: "#162033",
                  border: "1px solid #23324d",
                }}
              >
                <div>
                  <strong style={{ fontSize: "0.92rem" }}>{item.name}</strong>
                  <div style={{ fontSize: "0.8rem", color: "#8ea2c0" }}>
                    {item.price} · {item.tag}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => handleAddToCart(item)}
                >
                  Add to Cart
                </button>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button type="button" className="btn btn-sm" onClick={handleBrowse}>
              Browse Catalog
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={handleCheckout}>
              Checkout ({cart.length})
            </button>
            <button type="button" className="btn btn-sm" onClick={handleShadowDbBypass}>
              Trigger Shadow DB Read
            </button>
            <button
              type="button"
              className="btn btn-sm"
              style={{ borderColor: "rgba(244,63,94,0.6)", color: "#fda4af" }}
              onClick={handleSimulateError}
            >
              Simulate 502 Outage
            </button>
            <button
              type="button"
              className="btn btn-sm"
              style={{ borderColor: "rgba(76,201,240,0.6)", color: "#7ce0ff" }}
              onClick={handleBurst}
              disabled={bursting}
            >
              {bursting ? "Streaming 10 traces…" : "Send 10-Trace Burst"}
            </button>
          </div>
        </div>

        <div className="card">
          <h3>Emitted OTel Spans ({log.length})</h3>
          {log.length === 0 ? (
            <p>Click any storefront button to emit live trace spans to Armillary.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {log.map((span) => (
                <div
                  key={span.spanId}
                  style={{
                    padding: "8px 10px",
                    borderRadius: 8,
                    background: "#0c1220",
                    border: `1px solid ${
                      span.isError
                        ? "rgba(244,63,94,0.6)"
                        : span.isShadowDrift
                          ? "rgba(245,158,11,0.6)"
                          : "#23324d"
                    }`,
                    fontSize: "0.78rem",
                    fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                    <strong style={{ color: span.isError ? "#fb7185" : "#4cc9f0" }}>
                      {span.source} → {span.target}
                    </strong>
                    <span>{span.durationMs}ms</span>
                  </div>
                  <div style={{ color: "#8ea2c0", marginTop: 2 }}>
                    {span.protocol.toUpperCase()} · {span.action}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
