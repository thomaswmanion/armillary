import Link from "next/link";

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <span>Armillary — Living software architecture verified by live telemetry.</span>
        <div className="footer-links">
          <Link href="/demo">Demo</Link>
          <Link href="/docs">Docs</Link>
          <a
            href="https://github.com/thomaswmanion/armillary"
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}
