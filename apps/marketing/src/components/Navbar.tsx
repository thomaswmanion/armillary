import Link from "next/link";
import { ArmillaryLogo } from "@/components/ArmillaryLogo";

export function Navbar() {
  return (
    <header className="navbar">
      <div className="container nav-inner">
        <Link href="/" className="brand">
          <ArmillaryLogo size={30} />
          <span>Armillary</span>
        </Link>
        <nav className="nav-links" aria-label="Primary">
          <Link href="/#features">Features</Link>
          <Link href="/demo">Live Demo</Link>
          <Link href="/demoapp">Demo App</Link>
          <Link href="/docs">Docs</Link>
          <a
            href="https://github.com/thomaswmanion/armillary"
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </a>
          <Link href="/demo" className="btn btn-primary btn-sm">
            Try Demo
          </Link>
        </nav>
      </div>
    </header>
  );
}
