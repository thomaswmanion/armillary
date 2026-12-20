import Link from "next/link";
import { ArmillaryLogo } from "@/components/ArmillaryLogo";
import { TopologyDemo } from "@/components/TopologyDemo";

const FEATURES = [
  {
    tag: "Auto-Discovery",
    title: "OTel-Native by Default",
    body: "Bring your own telemetry backend (Tempo, Jaeger, Datadog, Dynatrace, Honeycomb) or drop in Armillary's OpenTelemetry Collector sidecar and DaemonSet configs.",
  },
  {
    tag: "Spatial Views",
    title: "2D Precision & 3D Globe",
    body: "Daily engineering reviews in crisp 2D, plus macro geographic globe views for user regions, edge gateways, cloud regions, and VPC boundaries.",
  },
  {
    tag: "Rhumblines",
    title: "Feature Flows, Not Just Services",
    body: "Save named business paths—like Checkout or GraphQL Auth—seeded directly from real OTel traces to monitor usage, latency, and errors per capability.",
  },
  {
    tag: "Drift Engine",
    title: "Intent vs. Reality",
    body: "Declare intended architecture in YAML or Mermaid and catch shadow dependencies, undocumented hosts, zombie paths, and environment skew automatically.",
  },
  {
    tag: "History",
    title: "Time Travel & Topology Diffs",
    body: "Versioned snapshots let you scrub back to yesterday, last release, or last quarter—correlating structural shifts with deployments and incidents.",
  },
  {
    tag: "Enterprise Ready",
    title: "Optional Auth & Backstage",
    body: "Run open mode locally with zero friction, or enable SSO (OIDC/OAuth2/SAML), RBAC, scoped API tokens, and embeddable Backstage portal views.",
  },
];

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="container">
          <div style={{ marginBottom: 18, display: "flex", justifyContent: "center" }}>
            <ArmillaryLogo size={72} />
          </div>
          <span className="eyebrow">OpenTelemetry-First · Self-Hosted · Open Source</span>
          <h1>
            Living software architecture <span className="accent">verified by live traffic</span>
          </h1>
          <p className="hero-sub">
            Static diagrams rot the moment they are drawn. APM service maps turn into unreadable
            hairballs. Armillary fuses them—live OpenTelemetry traffic proves what actually runs,
            continuously checked against your declared architecture.
          </p>
          <div className="hero-actions">
            <Link href="/demo" className="btn btn-primary">
              Explore Interactive Demo
            </Link>
            <Link href="/docs" className="btn">
              Read the Docs
            </Link>
            <a
              href="https://github.com/thomaswmanion/armillary"
              target="_blank"
              rel="noreferrer"
              className="btn"
            >
              View on GitHub
            </a>
          </div>
          <p className="hero-meta">
            Nx monorepo · Bun + React frontend · Rust core engine · Drop-in OTel Collector
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid-2">
            <div className="card contrast-bad">
              <span className="card-tag">The Old Way</span>
              <h3>Stale wikis &amp; noisy hairballs</h3>
              <p>
                Lucidchart and Mermaid drift out of date the week after launch. Raw APM maps show
                every pod and dependency with zero business context, no intended spec, and no
                environment comparison.
              </p>
            </div>
            <div className="card contrast-good">
              <span className="card-tag">The Armillary Way</span>
              <h3>Truth from traces, clarity from intent</h3>
              <p>
                Every node and edge carries explicit provenance—<code>declared</code>,{" "}
                <code>discovered-infra</code>, <code>observed-traffic</code>, or{" "}
                <code>reconciled</code>—so teams instantly trust what they are looking at.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>See it in action</h2>
            <p>
              Toggle environments, traffic pulses, drift findings, and the Checkout Rhumbline in
              this live preview powered by Armillary&apos;s shared schema and UI packages.
            </p>
          </div>
          <TopologyDemo />
        </div>
      </section>

      <section id="features" className="section">
        <div className="container">
          <div className="section-header">
            <h2>Built for real engineering teams</h2>
            <p>
              Everything needed to bridge observability, architecture-as-code, and developer
              portals without ripping out your existing APM.
            </p>
          </div>
          <div className="grid-3">
            {FEATURES.map((feature) => (
              <article key={feature.title} className="card">
                <span className="card-tag">{feature.tag}</span>
                <h3>{feature.title}</h3>
                <p>{feature.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="cta-banner">
            <div>
              <h2>Ready to deploy Armillary locally?</h2>
              <p>Spin up the API server, React UI, and drop-in OTel Collector in minutes.</p>
            </div>
            <div className="hero-actions">
              <Link href="/docs#quick-start" className="btn btn-primary">
                Quick Start Guide
              </Link>
              <Link href="/demo" className="btn">
                Open Full Demo
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
