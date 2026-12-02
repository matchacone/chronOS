import type { Playback } from "../../simulator/useGanttPlayback";

const btn =
  "rounded-lg border border-rule bg-[var(--field-bg)] px-3 py-1.5 font-mono text-xs text-ink hover:border-accent disabled:opacity-40";

export function PlaybackControls({
  pb, totalTime,
}: { pb: Playback; totalTime: number }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button className={btn} onClick={pb.reset} aria-label="Reset">⏮</button>
      <button className={btn} onClick={pb.back} aria-label="Step back">◀</button>
      <button className={btn} onClick={pb.playing ? pb.pause : pb.play}>
        {pb.playing ? "Pause" : "Play"}
      </button>
      <button className={btn} onClick={pb.step} aria-label="Step forward">▶</button>

      <select
        className={btn}
        value={pb.speed}
        onChange={(e) => pb.setSpeed(Number(e.target.value))}
        aria-label="Speed"
      >
        {[0.5, 1, 2, 4].map((s) => (
          <option key={s} value={s}>{s}x</option>
        ))}
      </select>

      <input
        type="range"
        min={0}
        max={totalTime}
        step={0.01}
        value={pb.t}
        onChange={(e) => pb.seek(Number(e.target.value))}
        className="min-w-[8rem] flex-1 accent-[var(--accent,currentColor)]"
        aria-label="Timeline position"
      />
      <span className="font-mono text-xs text-muted tabular-nums">
        t = {pb.t.toFixed(1)} / {totalTime}
      </span>
    </div>
  );
}