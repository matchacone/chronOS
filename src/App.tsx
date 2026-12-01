import { useRef, useState, type WheelEvent as ReactWheelEvent } from "react";
import { SCHEDULING_ALGORITHMS } from "./algorithms";
import { ClockWheelSelector } from "./components/ClockWheelSelector";
import { CreateSimulationLink } from "./components/CreateSimulationLink";
import { ThemeToggle } from "./components/ThemeToggle";
import { useTheme } from "./theme";
import "./index.css";

export function App() {
  const [theme, toggleTheme] = useTheme();
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const wheelDeltaRef = useRef<((deltaY: number) => void) | null>(null);

  const activeAlgorithm = SCHEDULING_ALGORITHMS[activeIndex] ?? SCHEDULING_ALGORITHMS[0]!;

  const handleCanvasWheel = (event: ReactWheelEvent<HTMLDivElement>) => {
    if (wheelDeltaRef.current) {
      event.preventDefault();
      wheelDeltaRef.current(event.deltaY);
    }
  };

  return (
    <div
      className="landing-shell relative flex min-h-[100dvh] w-full flex-col overflow-hidden bg-canvas text-ink transition-colors duration-300"
      onWheel={handleCanvasWheel}
    >
      <div
        className="observatory-backdrop pointer-events-none fixed inset-0 z-0"
        aria-hidden="true"
      />
      <div
        className="observatory-grain pointer-events-none fixed inset-0 z-30"
        aria-hidden="true"
      />

      <header className="site-header relative z-20 flex items-center justify-end px-[clamp(1.25rem,4vw,4.5rem)] pt-[clamp(1rem,2.5vw,2rem)]">
        <ThemeToggle theme={theme} onToggle={toggleTheme} />
      </header>

      <main className="landing-main relative z-10 grid w-full flex-1 grid-cols-[minmax(0,1fr)] grid-rows-[auto_1fr] items-end gap-4 px-[clamp(1.25rem,4vw,2.5rem)] min-[960px]:grid-cols-[minmax(310px,45%)_minmax(0,1fr)] min-[960px]:grid-rows-none min-[960px]:items-center min-[960px]:gap-0 min-[960px]:pl-[clamp(1.75rem,5.5vw,5rem)] min-[960px]:pr-0 max-[1180px]:min-[960px]:grid-cols-[minmax(280px,42%)_minmax(0,1fr)]">
        <section
          className="brand-column relative z-15 flex max-w-full min-w-0 flex-col gap-5 self-start pt-1 min-[960px]:max-w-[33rem] min-[960px]:gap-8 min-[960px]:self-center min-[960px]:py-10"
          aria-labelledby="chronos-title"
        >
          <div className="brand-lockup reveal-enter flex flex-col gap-1.5">
            <h1
              id="chronos-title"
              aria-label="ChronOS"
              className="brand-title m-0 font-display text-[clamp(3.25rem,13vw,4.75rem)] leading-[0.9] font-semibold tracking-[-0.025em] text-ink min-[960px]:text-[clamp(4.5rem,7.2vw,6.75rem)]"
            >
              Chron<span className="brand-title-accent italic text-accent">OS</span>
            </h1>
            <p className="brand-subtitle m-0 pl-0.5 font-display text-[clamp(1.25rem,2.2vw,1.75rem)] font-medium tracking-[0.02em] text-muted">
              Scheduling Algorithms
            </p>
          </div>

          <div className="bezel-shell reveal-enter reveal-delay-1">
            <div
              className="bezel-core selection-readout flex min-h-[8.25rem] flex-col gap-2 px-5 py-4 min-[960px]:min-h-[9.25rem] min-[960px]:px-6 min-[960px]:py-5"
              aria-live="polite"
            >
              <div className="selection-meta-row flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-2.5 text-xs">
                <span className="inline-flex items-center gap-2 font-mono font-medium text-accent">
                  <span className="font-display text-sm font-bold">{activeAlgorithm.roman}</span>
                  <span className="text-muted" aria-hidden="true">/</span>
                  <span className="text-muted">X</span>
                </span>
                <span className="font-sans font-semibold text-muted">
                  {activeAlgorithm.preemptive}
                </span>
              </div>
              <p className="selection-name m-0 pt-0.5 font-display text-[clamp(1.45rem,2.4vw,2rem)] leading-[1.15] font-semibold text-ink">
                {activeAlgorithm.name}
              </p>
              <p className="selection-summary m-0 max-w-[44ch] text-[0.925rem] leading-relaxed text-muted">
                {activeAlgorithm.summary}
              </p>
            </div>
          </div>

          <div className="reveal-enter reveal-delay-2 flex flex-wrap items-center gap-4">
            <CreateSimulationLink algorithmId={activeAlgorithm.id} />
            <span className="hidden text-xs font-medium text-muted min-[960px]:inline">
              Scroll or use arrow keys to turn the dial
            </span>
          </div>
        </section>

        <ClockWheelSelector
          activeIndex={activeIndex}
          onSelectIndex={setActiveIndex}
          wheelDeltaRef={wheelDeltaRef}
        />
      </main>
    </div>
  );
}

export default App;
