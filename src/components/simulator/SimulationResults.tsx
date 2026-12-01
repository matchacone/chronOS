import { SCHEDULING_ALGORITHMS } from "../../algorithms";
import type { SimulationResponse } from "../../simulator/types";
import { panelClass, panelTitleClass } from "../styles";

interface SimulationResultsProps {
  result: SimulationResponse | null;
  isSubmitting: boolean;
}

const headCellClass =
  "px-2.5 pb-2 text-[0.8125rem] font-semibold text-muted whitespace-nowrap";
const bodyCellClass = "px-2.5 py-2.5 text-sm tabular-nums whitespace-nowrap";

export function SimulationResults({ result, isSubmitting }: SimulationResultsProps) {
  if (isSubmitting && !result) {
    return (
      <section className={`${panelClass} mt-5`} aria-live="polite">
        <p className="m-0 text-sm text-muted">Running simulation...</p>
      </section>
    );
  }

  if (!result) return null;

  const algoMeta = SCHEDULING_ALGORITHMS.find((item) => item.id === result.algorithm);
  const totalTime = result.summary.totalTime;
  const hasPriority = result.processes.some((proc) => proc.priority !== null);

  const summaryItems = [
    { label: "Avg Turnaround", value: `${result.summary.avgTurnaroundTime}` },
    { label: "Avg Waiting", value: `${result.summary.avgWaitingTime}` },
    { label: "Avg Response", value: `${result.summary.avgResponseTime}` },
    {
      label: "CPU Utilization",
      value: `${(result.summary.cpuUtilization * 100).toFixed(1)}%`,
    },
    { label: "Throughput", value: `${result.summary.throughput} / unit` },
    { label: "Total Time", value: `${result.summary.totalTime}` },
    { label: "Context Switches", value: `${result.summary.contextSwitches}` },
  ];

  return (
    <section
      className={`mt-6 flex flex-col gap-5 ${isSubmitting ? "opacity-65 transition-opacity" : ""}`}
      aria-labelledby="results-heading"
      aria-live="polite"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-rule pb-2">
        <h2 id="results-heading" className="m-0 font-display text-2xl font-bold text-ink">
          Simulation Results
        </h2>
        <span className="text-sm font-medium text-muted">
          {algoMeta ? `${algoMeta.roman}. ${algoMeta.name}` : result.algorithm.toUpperCase()}
        </span>
      </div>

      <div className={panelClass}>
        <h3 className={`${panelTitleClass} m-0 mb-3`}>Gantt Timeline</h3>
        <div className="overflow-x-auto pb-1">
          <div className="flex min-w-[26rem] items-stretch">
            {result.timeline.map((seg, index) => {
              const duration = seg.end - seg.start;
              const widthPct = totalTime > 0 ? (duration / totalTime) * 100 : 100;
              const isIdle = seg.processId === null;
              const isFirst = index === 0;
              const isLast = index === result.timeline.length - 1;

              return (
                <div
                  key={`${seg.processId ?? "idle"}-${seg.start}-${seg.end}`}
                  style={{ width: `${widthPct}%` }}
                  className="flex min-w-[3.25rem] flex-col"
                >
                  <div
                    className={`flex h-12 items-center justify-center border border-station-border px-1.5 text-sm font-semibold tabular-nums ${
                      isFirst ? "rounded-l-md" : "border-l-0"
                    } ${isLast ? "rounded-r-md" : ""} ${
                      isIdle
                        ? "bg-canvas text-muted"
                        : "bg-accent text-accent-ink"
                    }`}
                    title={
                      isIdle
                        ? `Idle (${seg.start} to ${seg.end})`
                        : `P${seg.processId} (${seg.start} to ${seg.end})`
                    }
                  >
                    {isIdle ? "Idle" : `P${seg.processId}`}
                  </div>
                  <div className="mt-1.5 flex justify-between text-xs text-muted tabular-nums">
                    <span>{isFirst ? seg.start : ""}</span>
                    <span>{seg.end}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className={panelClass}>
        <h3 className={`${panelTitleClass} m-0 mb-3`}>Summary</h3>
        <dl className="m-0 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {summaryItems.map((item) => (
            <div
              key={item.label}
              className="rounded-md border border-station-border bg-canvas px-3 py-2.5"
            >
              <dt className="text-xs font-semibold text-muted">{item.label}</dt>
              <dd className="m-0 mt-1 font-display text-lg font-bold text-ink tabular-nums">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className={`${panelClass} min-w-0`}>
        <h3 className={`${panelTitleClass} m-0 mb-3`}>Process Metrics</h3>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-rule">
                <th scope="col" className={headCellClass}>Process</th>
                <th scope="col" className={headCellClass}>Arrival</th>
                <th scope="col" className={headCellClass}>Burst</th>
                {hasPriority && <th scope="col" className={headCellClass}>Priority</th>}
                <th scope="col" className={headCellClass}>Start</th>
                <th scope="col" className={headCellClass}>Completion</th>
                <th scope="col" className={headCellClass}>Turnaround</th>
                <th scope="col" className={headCellClass}>Waiting</th>
                <th scope="col" className={headCellClass}>Response</th>
              </tr>
            </thead>
            <tbody>
              {result.processes.map((proc) => (
                <tr key={proc.id} className="border-b border-rule last:border-b-0">
                  <td className={`${bodyCellClass} font-semibold text-ink`}>P{proc.id}</td>
                  <td className={bodyCellClass}>{proc.arrival}</td>
                  <td className={bodyCellClass}>{proc.burst}</td>
                  {hasPriority && (
                    <td className={bodyCellClass}>{proc.priority ?? "-"}</td>
                  )}
                  <td className={bodyCellClass}>{proc.startTime}</td>
                  <td className={bodyCellClass}>{proc.completionTime}</td>
                  <td className={bodyCellClass}>{proc.turnaroundTime}</td>
                  <td className={bodyCellClass}>{proc.waitingTime}</td>
                  <td className={bodyCellClass}>{proc.responseTime}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
