import { useMemo, useState } from "react";
import { SCHEDULING_ALGORITHMS } from "../../algorithms";
import { runComparison } from "../../simulator/api";
import type { SimInput } from "../../simulator/schema";
import type { SimulationResponse } from "../../simulator/types";
import { useGanttPlayback } from "../../simulator/useGanttPlayback";
import { bezelCoreClass, bezelShellClass, panelTitleClass } from "../styles";
import { GanttTrack } from "./GanttTrack";
import { PlaybackControls } from "./PlaybackControls";

interface ComparePanelProps {
  input: SimInput | null; // the current form values
}

type MetricKey =
  | "avgWaitingTime" | "avgTurnaroundTime" | "avgResponseTime"
  | "cpuUtilization" | "throughput" | "contextSwitches";

const METRICS: { key: MetricKey; label: string; better: "low" | "high"; fmt?: (n: number) => string }[] = [
  { key: "avgWaitingTime", label: "Avg Waiting", better: "low" },
  { key: "avgTurnaroundTime", label: "Avg Turnaround", better: "low" },
  { key: "avgResponseTime", label: "Avg Response", better: "low" },
  { key: "cpuUtilization", label: "CPU Util", better: "high", fmt: (n) => `${(n * 100).toFixed(1)}%` },
  { key: "throughput", label: "Throughput", better: "high" },
  { key: "contextSwitches", label: "Ctx Switches", better: "low" },
];

const IMPLEMENTED = new Set([
  "fcfs",
  "sjf",
  "srt",
  "priority",
  "rr",
  "ljf",
  "hrrn",
  "mlq",
  "mlfq",
  "lrtf",
]);

function unavailableReason(id: string, input: SimInput | null): string | null {
  if (!IMPLEMENTED.has(id)) return "Not implemented yet";
  if (!input) return "Run a simulation first";
  if (id === "priority" && !input.processes.every((p) => p.priority != null)) {
    return "Enable priorities on all processes";
  }
  if (id === "rr" && input.timeQuantum == null) {
    return "Needs a time quantum";
  }
  return null;
}

export function ComparePanel({ input }: ComparePanelProps) {
  const [selected, setSelected] = useState<string[]>(["fcfs", "sjf"]);
  const [results, setResults] = useState<SimulationResponse[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const runnableCount = selected.filter((id) => unavailableReason(id, input) === null).length;

  const totalTime = useMemo(
    () => (results ? Math.max(...results.map((r) => r.summary.totalTime), 1) : 1),
    [results],
  );
  const pb = useGanttPlayback(totalTime);

  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

    async function run() {
    if (!input) return;
    const runnable = selected.filter((id) => unavailableReason(id, input) === null);
    if (runnable.length < 2) return;

    setLoading(true);
    setError(null);
    try {
        const out = await runComparison(input, runnable as never);
        setResults(out);
        pb.reset();
    } catch (e) {
        setError(e instanceof Error ? e.message : "Comparison failed.");
    } finally {
        setLoading(false);
    }
    }

  function bestOf(key: MetricKey, better: "low" | "high") {
    const vals = results!.map((r) => r.summary[key]);
    return better === "low" ? Math.min(...vals) : Math.max(...vals);
  }

  return (
    <section className="relative mt-8 min-h-[16rem]" aria-label="Algorithm comparison">
      <div
        className={`flex flex-col gap-6 transition-[filter] duration-300 ${
          input ? "" : "pointer-events-none select-none blur-sm"
        }`}
        aria-hidden={!input}
      >
        <div className={bezelShellClass}>
          <div className={`${bezelCoreClass} flex flex-wrap items-center gap-3`}>
            {SCHEDULING_ALGORITHMS.map((a) => {
              const reason = unavailableReason(a.id, input);
              return (
                <label
                  key={a.id}
                  title={reason ?? undefined}
                  className={`inline-flex items-center gap-1.5 font-mono text-xs ${
                    reason ? "cursor-not-allowed text-muted opacity-50" : "text-ink"
                  }`}
                >
                  <input
                    type="checkbox"
                    disabled={reason !== null}
                    checked={selected.includes(a.id)}
                    onChange={() => toggle(a.id)}
                  />
                  {a.name}
                </label>
              );
            })}
            <button
              type="button"
              onClick={run}
              disabled={!input || runnableCount < 2 || loading}
              className="ml-auto rounded-lg border border-accent px-4 py-1.5 font-mono text-xs text-ink disabled:opacity-40"
            >
              {loading ? "Running…" : "Compare"}
            </button>
          </div>
          {error && <p className="m-0 px-4 pb-3 text-sm text-red-500">{error}</p>}
        </div>

        {results && (
          <>
            <div className={bezelShellClass}>
              <div className={`${bezelCoreClass} flex flex-col gap-3`}>
                <h3 className={`${panelTitleClass} m-0`}>Race</h3>
                <PlaybackControls pb={pb} totalTime={totalTime} />
                {results.map((r) => {
                  const meta = SCHEDULING_ALGORITHMS.find((a) => a.id === r.algorithm);
                  return (
                    <div key={r.algorithm} className="flex items-center gap-3">
                      <span className="w-20 shrink-0 font-mono text-xs font-semibold text-ink">
                        {meta?.name ?? r.algorithm.toUpperCase()}
                      </span>
                      <div className="min-w-0 flex-1">
                        <GanttTrack timeline={r.timeline} t={pb.t} totalTime={totalTime} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className={bezelShellClass}>
              <div className={`${bezelCoreClass} overflow-x-auto`}>
                <h3 className={`${panelTitleClass} m-0 mb-4`}>Metrics</h3>
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-rule text-xs text-muted">
                      <th className="px-3 pb-2.5">Algorithm</th>
                      {METRICS.map((m) => (
                        <th key={m.key} className="px-3 pb-2.5 whitespace-nowrap">
                          {m.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((r) => (
                      <tr key={r.algorithm} className="border-b border-rule/75 last:border-b-0">
                        <td className="px-3 py-2.5 font-mono text-sm font-semibold text-ink">
                          {r.algorithm.toUpperCase()}
                        </td>
                        {METRICS.map((m) => {
                          const v = r.summary[m.key];
                          const isBest = v === bestOf(m.key, m.better);
                          return (
                            <td
                              key={m.key}
                              className={`px-3 py-2.5 font-mono text-[0.85rem] tabular-nums ${
                                isBest ? "font-bold text-accent" : "text-ink"
                              }`}
                            >
                              {m.fmt ? m.fmt(v) : v}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Overlay shown until the first successful run */}
      {!input && (
        <div className="absolute inset-0 z-10 flex items-center justify-center p-4">
          <div className="rounded-xl border border-station-border bg-canvas/80 px-6 py-4 text-center backdrop-blur-sm">
            <p className="m-0 font-display text-lg font-semibold text-ink">
              Nothing to compare yet
            </p>
            <p className="m-0 mt-1 max-w-[36ch] text-sm text-muted">
              Run a simulation first so Compare can load your process list.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}