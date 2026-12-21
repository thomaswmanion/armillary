export interface DemoSpanEvent {
  traceId: string;
  spanId: string;
  action: string;
  edgeId: string;
  source: string;
  target: string;
  protocol: "http" | "graphql" | "grpc" | "sql";
  durationMs: number;
  isError: boolean;
  isShadowDrift?: boolean;
  timestampMs: number;
}

export const DEMO_CHANNEL_NAME = "armillary-live-demo-v1";

export function randomHex(length: number): string {
  const chars = "0123456789abcdef";
  let out = "";
  for (let i = 0; i < length; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export function publishDemoSpans(spans: DemoSpanEvent[]): void {
  if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") {
    return;
  }
  const channel = new BroadcastChannel(DEMO_CHANNEL_NAME);
  channel.postMessage({ type: "spans", spans });
  channel.close();
}

export function subscribeDemoSpans(onSpans: (spans: DemoSpanEvent[]) => void): () => void {
  if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") {
    return () => {};
  }
  const channel = new BroadcastChannel(DEMO_CHANNEL_NAME);
  channel.onmessage = (event: MessageEvent) => {
    const data = event.data as { type?: string; spans?: DemoSpanEvent[] } | null;
    if (data?.type === "spans" && Array.isArray(data.spans)) {
      onSpans(data.spans);
    }
  };
  return () => channel.close();
}
