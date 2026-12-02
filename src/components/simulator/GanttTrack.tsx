import type { SimulationResponse } from "../../simulator/types";
import { processTone } from "../../simulator/ganttColors";

interface GanttTrackProps {
  timeline: SimulationResponse["timeline"];
  t: number;
  totalTime: number; // shared scale
}

export function GanttTrack({ timeline, t, totalTime }: GanttTrackProps) {
  const scale = totalTime > 0 ? totalTime : 1;

  return (
    <div className="relative h-13 w-full overflow-hidden rounded-xl border border-station-border bg-[var(--field-bg)]">
      {timeline
        .filter((seg) => seg.start < t)
        .map((seg) => {
          const end = Math.min(seg.end, t);
          const isIdle = seg.processId === null;
          return (
            <div
              key={`${seg.processId ?? "idle"}-${seg.start}-${seg.end}`}
              title={
                isIdle
                  ? `Idle (${seg.start} to ${seg.end})`
                  : `P${seg.processId} (${seg.start} to ${seg.end})`
              }
              style={{
                left: `${(seg.start / scale) * 100}%`,
                width: `${((end - seg.start) / scale) * 100}%`,
                ...(isIdle
                  ? {}
                  : { backgroundColor: processTone(seg.processId!), color: "var(--gantt-ink)" }),
              }}
              className={`absolute inset-y-0 flex items-center justify-center overflow-hidden border-r border-canvas/40 font-mono text-xs font-semibold ${
                isIdle ? "gantt-idle-hatch text-muted" : ""
              }`}
            >
              {isIdle ? "Idle" : `P${seg.processId}`}
            </div>
          );
        })}

      {/* playhead */}
      <div
        className="pointer-events-none absolute inset-y-0 w-0.5 bg-accent"
        style={{ left: `${(t / scale) * 100}%` }}
        aria-hidden="true"
      />
    </div>
  );
}