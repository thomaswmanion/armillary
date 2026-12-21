import { DemoStorefront } from "@/components/DemoStorefront";

export const metadata = {
  title: "Demo Storefront — Armillary",
  description: "Interactive sample app emitting live OpenTelemetry-shaped spans into the Armillary Demo.",
};

export default function DemoAppPage() {
  return <DemoStorefront />;
}
