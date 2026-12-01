import { SCHEDULING_ALGORITHMS } from "../../algorithms";
import type { SimulationResponse } from "../../simulator/types";
import { bezelCoreClass, bezelShellClass, panelTitleClass } from "../styles";

interface SimulationResultsProps {
  result: SimulationResponse | null;
  isSubmitting: boolean;
}

const GANTT_VARS = [
  "var(--gantt-0)",
  "var(--gantt-1)",
  "var(--gantt-2)",
  "var(--gantt-3)",
  "var(--gantt-4)",
  "var(--gantt-5)",
] as const;

function processTone(processId: number): string {
  const index = Math.abs(processId - 1) % GANTT_VARS.length;
  return GANTT_VARS[index] ?? GANTT_VARS[0];
}

const headCellClass =
  "px-3 pb-2.5 text-xs font-semibold tracking-[0.02em] text-muted whitespace-nowrap";
const bodyCellClass = "px-3 py-2.5 font-mono text-[0.85rem] tabular-nums whitespace-nowrap";

export function SimulationResults({ result, isSubmitting }: SimulationResultsProps) {
  if (isSubmitting && !result) {
    return (
      <section className={`${bezelShellClass} mt-6`} aria-live="polite">
        <div className={`${bezelCoreClass} flex flex-col items-start gap-2 py-8`}>
          <p className="m-0 font-display text-xl font-semibold text-ink">
            Computing CPU schedule...
          </p>
          <p className="m-0 text-sm text-muted">
            Evaluating process dispatch order, Gantt intervals, and waiting metrics.
          </p>
        </div>
      </section>
    );
  }

  /* Honest empty state (R-27): names why output is empty and the exact next action */
  if (!result) {
    return (
      <section className={`${bezelShellClass} mt-6`} aria-labelledby="results-empty-heading">
        <div className={`${bezelCoreClass} flex flex-col gap-5 py-7 sm:flex-row sm:items-center sm:justify-between`}>
          <div className="flex items-start gap-4">
            <span
              className="mt-0.5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-station-border bg-[var(--field-bg)] text-accent"
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="8.5" />
                <path d="M12 7.5V12l3 2" />
              </svg>
            </span>
            <div className="flex flex-col gap-1">
              <h2
                id="results-empty-heading"
                className="m-0 font-display text-[1.45rem] leading-tight font-semibold text-ink"
              >
                Chronometer Output
              </h2>
              <p className="m-0 max-w-[54ch] text-sm leading-relaxed text-muted">
                No schedule computed yet. Enter arrival and burst times above or click Randomize,
                then run the simulation to plot the Gantt timeline and per-process metrics.
              </p>
            </div>
          </div>

          <div
            className="flex shrink-0 items-center gap-2 font-mono text-xs text-muted"
            aria-hidden="true"
          >
            <span className="rounded-lg border border-rule bg-[var(--field-bg)] px-2.5 py-1.5">
              Gantt
            </span>
            <span className="rounded-lg border border-rule bg-[var(--field-bg)] px-2.5 py-1.5">
              Summary
            </span>
            <span className="rounded-lg border border-rule bg-[var(--field-bg)] px-2.5 py-1.5">
              Ledger
            </span>
          </div>
        </div>
      </section>
    );
  }

  const algoMeta = SCHEDULING_ALGORITHMS.find((item) => item.id === result.algorithm);
  const totalTime = result.summary.totalTime;
  const hasPriority = result.processes.some((proc) => proc.priority !== null);
  const uniqueProcessIds = Array.from(
    new Set(
      result.timeline
        .map((seg) => seg.processId)
        .filter((id): id is number => id !== null),
    ),
  ).sort((a, b) => a - b);

  const primaryMetrics = [
    {
      label: "Average Waiting Time",
      value: `${result.summary.avgWaitingTime}`,
      unit: "units",
    },
    {
      label: "Average Turnaround Time",
      value: `${result.summary.avgTurnaroundTime}`,
      unit: "units",
    },
    {
      label: "CPU Utilization",
      value: `${(result.summary.cpuUtilization * 100).toFixed(1)}%`,
      unit: "active",
    },
  ];

  const secondaryMetrics = [
    { label: "Avg Response", value: `${result.summary.avgResponseTime}` },
    { label: "Throughput", value: `${result.summary.throughput} / unit` },
    { label: "Total Time", value: `${result.summary.totalTime}` },
    { label: "Context Switches", value: `${result.summary.contextSwitches}` },
  ];

  return (
    <section
      className={`mt-8 flex flex-col gap-6 ${isSubmitting ? "opacity-65 transition-opacity" : ""}`}
      aria-labelledby="results-heading"
      aria-live="polite"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-rule pb-3">
        <h2
          id="results-heading"
          className="m-0 font-display text-[clamp(1.65rem,3vw,2.2rem)] leading-tight font-semibold text-ink"
        >
          Simulation Results
        </h2>
        <span className="font-mono text-xs font-medium text-muted">
          {algoMeta ? `${algoMeta.roman}. ${algoMeta.name}` : result.algorithm.toUpperCase()}
        </span>
      </div>

      {/* Gantt Timeline */}
      <div className={bezelShellClass}>
        <div className={bezelCoreClass}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h3 className={`${panelTitleClass} m-0`}>Gantt Timeline</h3>
            <div className="flex flex-wrap items-center gap-2">
              {uniqueProcessIds.map((pid) => (
                <span
                  key={pid}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rule bg-[var(--field-bg)] px-2 py-0.5 font-mono text-xs text-ink"
                >
                  <span
                    className="h-2.5 w-2.5 rounded-[3px]"
                    style={{ backgroundColor: processTone(pid) }}
                    aria-hidden="true"
                  />
                  P{pid}
                </span>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto pb-1">
            <div className="flex min-w-[28rem] items-stretch">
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
                    className="flex min-w-[3.5rem] flex-col"
                  >
                    <div
                      style={
                        isIdle
                          ? undefined
                          : {
                              backgroundColor: processTone(seg.processId!),
                              color: "var(--gantt-ink)",
                            }
                      }
                      className={`flex h-13 items-center justify-center border border-canvas/40 px-2 font-mono text-xs font-semibold tabular-nums ${
                        isFirst ? "rounded-l-xl" : "border-l-0"
                      } ${isLast ? "rounded-r-xl" : ""} ${
                        isIdle ? "gantt-idle-hatch border-station-border text-muted" : ""
                      }`}
                      title={
                        isIdle
                          ? `Idle (${seg.start} to ${seg.end}, duration ${duration})`
                          : `P${seg.processId} (${seg.start} to ${seg.end}, duration ${duration})`
                      }
                    >
                      {isIdle ? "Idle" : `P${seg.processId}`}
                    </div>
                    <div className="mt-2 flex justify-between font-mono text-[0.72rem] text-muted tabular-nums">
                      <span>{isFirst ? seg.start : ""}</span>
                      <span>{seg.end}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Asymmetrical Summary Metrics (3 hero readouts + 4 secondary ledger values) */}
      <div className={bezelShellClass}>
        <div className={bezelCoreClass}>
          <h3 className={`${panelTitleClass} m-0 mb-4`}>Summary</h3>

          <dl className="m-0 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {primaryMetrics.map((metric) => (
              <div
                key={metric.label}
                className="rounded-xl border border-station-border bg-[var(--field-bg)] px-4 py-3.5"
              >
                <dt className="text-xs font-medium text-muted">{metric.label}</dt>
                <dd className="m-0 mt-1.5 flex items-baseline gap-2">
                  <span className="metric-numeral font-display text-[2rem] leading-none font-semibold text-ink tabular-nums">
                    {metric.value}
                  </span>
                  <span className="font-mono text-xs text-muted">{metric.unit}</span>
                </dd>
              </div>
            ))}
          </dl>

          <dl className="m-0 mt-3 grid grid-cols-2 gap-3 border-t border-rule pt-3 sm:grid-cols-4">
            {secondaryMetrics.map((item) => (
              <div key={item.label} className="px-1 py-1">
                <dt className="text-xs text-muted">{item.label}</dt>
                <dd className="m-0 mt-1 font-mono text-sm font-semibold text-ink tabular-nums">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* Process Metrics Ledger */}
      <div className={`${bezelShellClass} min-w-0`}>
        <div className={`${bezelCoreClass} min-w-0`}>
          <h3 className={`${panelTitleClass} m-0 mb-4`}>Process Metrics</h3>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-rule">
                  <th scope="col" className={`${headCellClass} pl-1`}>
                    Process
                  </th>
                  <th scope="col" className={headCellClass}>
                    Arrival
                  </th>
                  <th scope="col" className={headCellClass}>
                    Burst
                  </th>
                  {hasPriority && (
                    <th scope="col" className={headCellClass}>
                      Priority
                    </th>
                  )}
                  <th scope="col" className={headCellClass}>
                    Start
                  </th>
                  <th scope="col" className={headCellClass}>
                    Completion
                  </th>
                  <th scope="col" className={headCellClass}>
                    Turnaround
                  </th>
                  <th scope="col" className={headCellClass}>
                    Waiting
                  </th>
                  <th scope="col" className={headCellClass}>
                    Response
                  </th>
                </tr>
              </thead>
              <tbody>
                {result.processes.map((proc) => (
                  <tr key={proc.id} className="border-b border-rule/75 last:border-b-0">
                    <td className={`${bodyCellClass} pl-1 font-semibold text-ink`}>
                      <span className="inline-flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-[3px]"
                          style={{ backgroundColor: processTone(proc.id) }}
                          aria-hidden="true"
                        />
                        P{proc.id}
                      </span>
                    </td>
                    <td className={bodyCellClass}>{proc.arrival}</td>
                    <td className={bodyCellClass}>{proc.burst}</td>
                    {hasPriority && (
                      <td className={bodyCellClass}>{proc.priority ?? "-"}</td>
                    )}
                    <td className={bodyCellClass}>{proc.startTime}</td>
                    <td className={bodyCellClass}>{proc.completionTime}</td>
                    <td className={`${bodyCellClass} font-semibold text-ink`}>
                      {proc.turnaroundTime}
                    </td>
                    <td className={`${bodyCellClass} font-semibold text-accent`}>
                      {proc.waitingTime}
                    </td>
                    <td className={bodyCellClass}>{proc.responseTime}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
