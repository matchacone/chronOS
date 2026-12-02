import type { SimInput } from "./schema";
import type { SimulationResponse } from "./types";
import type { AlgorithmId } from "../algorithms"; // use whatever type your algorithm ids have

export async function runComparison(
  input: SimInput,
  algorithms: AlgorithmId[],
  signal?: AbortSignal,
): Promise<SimulationResponse[]> {
  return Promise.all(
    algorithms.map((algorithm) => runSimulation({ ...input, algorithm }, signal)),
  );
}

const rawApiBase =
  import.meta.env?.BUN_PUBLIC_API_URL ??
  (typeof process !== "undefined" ? process.env?.BUN_PUBLIC_API_URL : undefined) ??
  "";
const API_BASE = rawApiBase.replace(/\/+$/, "");

export class SimulationApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "SimulationApiError";
    this.status = status;
  }
}

function extractErrorMessage(payload: unknown, fallback: string): string {
  if (typeof payload !== "object" || payload === null) return fallback;
  const detail = (payload as { detail?: unknown }).detail;
  if (typeof detail === "string" && detail.trim()) return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    const first = detail[0] as { msg?: unknown };
    if (typeof first?.msg === "string") return first.msg;
  }
  return fallback;
}

export async function runSimulation(
  input: SimInput,
  signal?: AbortSignal,
): Promise<SimulationResponse> {
  const response = await fetch(`${API_BASE}/api/simulate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
    signal,
  });

  if (!response.ok) {
    let payload: unknown = null;
    try {
      payload = await response.json();
    } catch {
      // Ignore non-JSON error bodies and fall back to status text.
    }
    const fallback = response.statusText || `Request failed (${response.status})`;
    throw new SimulationApiError(response.status, extractErrorMessage(payload, fallback));
  }

  return (await response.json()) as SimulationResponse;
}
