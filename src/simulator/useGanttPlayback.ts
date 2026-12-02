import { useCallback, useEffect, useRef, useState } from "react";

export function useGanttPlayback(totalTime: number) {
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1); // time units per second
  const last = useRef<number | null>(null);

  useEffect(() => {
    if (!playing) {
      last.current = null;
      return;
    }
    let raf = 0;
    const tick = (now: number) => {
      if (last.current != null) {
        const dt = (now - last.current) / 1000;
        setT((prev) => {
          const next = prev + dt * speed;
          if (next >= totalTime) {
            setPlaying(false);
            return totalTime;
          }
          return next;
        });
      }
      last.current = now;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed, totalTime]);

  const play = useCallback(() => {
    setT((p) => (p >= totalTime ? 0 : p));
    setPlaying(true);
  }, [totalTime]);

  return {
    t, playing, speed, setSpeed,
    seek: (v: number) => setT(Math.min(Math.max(v, 0), totalTime)),
    play,
    pause: () => setPlaying(false),
    step: () => { setPlaying(false); setT((p) => Math.min(Math.floor(p) + 1, totalTime)); },
    back: () => { setPlaying(false); setT((p) => Math.max(Math.ceil(p) - 1, 0)); },
    reset: () => { setT(0); setPlaying(false); },
  };
}

export type Playback = ReturnType<typeof useGanttPlayback>;