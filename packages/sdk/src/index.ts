import type {
  DriftFinding,
  EnvironmentSummary,
  HealthStatus,
  Rhumbline,
  TopologySnapshot,
} from "@armillary/schema";

export class ArmillaryClient {
  constructor(private readonly baseUrl: string = "") {}

  private async getJson<T>(path: string): Promise<T> {
    const res = await fetch(`${this.baseUrl}${path}`);
    if (!res.ok) {
      throw new Error(`Armillary API error ${res.status} for ${path}`);
    }
    return (await res.json()) as T;
  }

  health(): Promise<HealthStatus> {
    return this.getJson<HealthStatus>("/api/health");
  }

  environments(): Promise<EnvironmentSummary[]> {
    return this.getJson<EnvironmentSummary[]>("/api/environments");
  }

  topology(env: string): Promise<TopologySnapshot> {
    return this.getJson<TopologySnapshot>(
      `/api/topology?env=${encodeURIComponent(env)}`,
    );
  }

  rhumblines(env: string): Promise<Rhumbline[]> {
    return this.getJson<Rhumbline[]>(
      `/api/rhumblines?env=${encodeURIComponent(env)}`,
    );
  }

  drift(env: string): Promise<DriftFinding[]> {
    return this.getJson<DriftFinding[]>(
      `/api/drift?env=${encodeURIComponent(env)}`,
    );
  }
}
