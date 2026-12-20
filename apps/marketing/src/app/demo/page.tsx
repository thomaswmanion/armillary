import Link from "next/link";
import { TopologyDemo } from "@/components/TopologyDemo";

export const metadata = {
  title: "Interactive Demo — Armillary",
  description: "Explore a live interactive preview of Armillary topology, Rhumblines, and drift detection.",
};

export default function DemoPage() {
  return (
    <div className="container section">
      <div className="section-header">
        <span className="card-tag">Interactive Preview</span>
        <h2>Armillary Topology Demo</h2>
        <p>
          Click any node to inspect ownership, region, network, and provenance. Switch between
          environments, toggle simulated rolling traffic pulses, highlight the{" "}
          <strong>Checkout Rhumbline</strong>, or inspect active drift alerts.
        </p>
      </div>

      <TopologyDemo />

      <div className="grid-3" style={{ marginTop: 28 }}>
        <div className="card">
          <h3>Provenance Legend</h3>
          <p>
            <strong style={{ color: "#34d399" }}>Reconciled:</strong> Matches both declared intent
            and live OTel traffic.
            <br />
            <strong style={{ color: "#4cc9f0" }}>Observed-traffic:</strong> Seen in traces, not
            yet declared in spec.
          </p>
        </div>
        <div className="card">
          <h3>Try Drift Detection</h3>
          <p>
            In <strong>Production</strong>, toggle <em>Drift alerts</em> to reveal the shadow SQL
            dependency bypassing the GraphQL API boundary.
          </p>
        </div>
        <div className="card">
          <h3>Run With Your Own Traces</h3>
          <p>
            Ready to point real OpenTelemetry spans at Armillary? Jump to the{" "}
            <Link href="/docs#collector" style={{ color: "#4cc9f0" }}>
              Collector &amp; Sidecar docs
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
