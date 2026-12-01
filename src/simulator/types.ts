import type { AlgorithmId } from "../algorithms";

export const MAX_PROCESSES = 10;

export interface ProcessRow {
  key: number;
  arrival: string;
  burst: string;
  priority: string;
}

export type ProcessField = "arrival" | "burst" | "priority";

export type FormError = {
  id: number;
  title: string;
  message: string;
} | null;

export interface TimelineSegment {
  processId: number | null;
  start: number;
  end: number;
}

export interface ProcessMetrics {
  id: number;
  arrival: number;
  burst: number;
  priority: number | null;
  startTime: number;
  completionTime: number;
  turnaroundTime: number;
  waitingTime: number;
  responseTime: number;
}

export interface SimulationSummary {
  avgTurnaroundTime: number;
  avgWaitingTime: number;
  avgResponseTime: number;
  cpuUtilization: number;
  throughput: number;
  totalTime: number;
  contextSwitches: number;
}

export interface SimulationResponse {
  algorithm: AlgorithmId;
  timeline: TimelineSegment[];
  processes: ProcessMetrics[];
  summary: SimulationSummary;
}
