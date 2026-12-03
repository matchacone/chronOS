import { expect, test } from "bun:test";
import { buildSimulationPdf } from "./exportPdf";
import type { SimulationResponse } from "./types";

const sampleResult: SimulationResponse = {
  algorithm: "fcfs",
  timeline: [
    { processId: null, start: 0, end: 2 },
    { processId: 1, start: 2, end: 5 },
  ],
  processes: [
    {
      id: 1,
      arrival: 2,
      burst: 3,
      priority: null,
      startTime: 2,
      completionTime: 5,
      turnaroundTime: 3,
      waitingTime: 0,
      responseTime: 0,
    },
  ],
  summary: {
    avgTurnaroundTime: 3,
    avgWaitingTime: 0,
    avgResponseTime: 0,
    cpuUtilization: 0.6,
    throughput: 0.2,
    totalTime: 5,
    contextSwitches: 0,
  },
};

test("builds a PDF report with the simulation result", async () => {
  const pdf = buildSimulationPdf(sampleResult, "I. First Come First Serve");
  const bytes = new Uint8Array(await pdf.arrayBuffer());

  expect(pdf.type).toBe("application/pdf");
  expect(new TextDecoder().decode(bytes.slice(0, 5))).toBe("%PDF-");
  expect(bytes.byteLength).toBeGreaterThan(1000);
});
