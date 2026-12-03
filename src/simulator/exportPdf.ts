import autoTable from "jspdf-autotable";
import { jsPDF } from "jspdf";
import type { SimulationResponse } from "./types";

export function buildSimulationPdf(
  result: SimulationResponse,
  algorithmName: string,
): Blob {
  const doc = new jsPDF({ orientation: "landscape", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 14;

  doc.setProperties({
    title: `ChronOS ${result.algorithm.toUpperCase()} Simulation Results`,
    subject: "CPU scheduling simulation report",
    creator: "ChronOS",
  });
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("ChronOS Simulation Report", margin, 16);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(algorithmName, margin, 23);
  doc.text(`Total time: ${result.summary.totalTime}`, pageWidth - margin, 23, {
    align: "right",
  });

  autoTable(doc, {
    startY: 29,
    head: [["Summary", "Value", "Summary", "Value"]],
    body: [
      [
        "Average waiting time",
        String(result.summary.avgWaitingTime),
        "Average turnaround time",
        String(result.summary.avgTurnaroundTime),
      ],
      [
        "Average response time",
        String(result.summary.avgResponseTime),
        "CPU utilization",
        `${(result.summary.cpuUtilization * 100).toFixed(1)}%`,
      ],
      [
        "Throughput",
        String(result.summary.throughput),
        "Context switches",
        String(result.summary.contextSwitches),
      ],
    ],
    margin: { left: margin, right: margin },
    styles: { font: "helvetica", fontSize: 9, cellPadding: 2 },
    headStyles: { fillColor: [67, 55, 43] },
    theme: "grid",
  });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Process Metrics", margin, 66);
  autoTable(doc, {
    startY: 69,
    head: [[
      "Process",
      "Arrival",
      "Burst",
      "Priority",
      "Start",
      "Completion",
      "Turnaround",
      "Waiting",
      "Response",
    ]],
    body: result.processes.map((process) => [
      `P${process.id}`,
      String(process.arrival),
      String(process.burst),
      process.priority === null ? "-" : String(process.priority),
      String(process.startTime),
      String(process.completionTime),
      String(process.turnaroundTime),
      String(process.waitingTime),
      String(process.responseTime),
    ]),
    margin: { left: margin, right: margin },
    styles: { font: "helvetica", fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: [67, 55, 43] },
    theme: "grid",
  });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Execution Timeline", margin, 155);
  autoTable(doc, {
    startY: 158,
    head: [["Execution timeline", "Start", "End", "Duration"]],
    body: result.timeline.map((segment) => [
      segment.processId === null ? "Idle" : `P${segment.processId}`,
      String(segment.start),
      String(segment.end),
      String(segment.end - segment.start),
    ]),
    margin: { left: margin, right: margin },
    styles: { font: "helvetica", fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: [67, 55, 43] },
    theme: "grid",
  });

  const pageCount = doc.getNumberOfPages();
  for (let page = 1; page <= pageCount; page += 1) {
    doc.setPage(page);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text(
      `ChronOS | Page ${page} of ${pageCount}`,
      pageWidth - margin,
      doc.internal.pageSize.getHeight() - 7,
      { align: "right" },
    );
  }

  return doc.output("blob");
}
