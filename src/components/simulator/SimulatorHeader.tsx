import { SCHEDULING_ALGORITHMS, type AlgorithmId } from "../../algorithms";
import type { ThemeMode } from "../../theme";
import { ThemeToggle } from "../ThemeToggle";

interface SimulatorHeaderProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  algorithm: AlgorithmId;
}

/**
 * Floating detached observatory header bar.
 * Purpose-Gate (R-10): single fixed/sticky backdrop-blur surface on the page, keeping content visible beneath while scrolling.
 */
export function SimulatorHeader({ theme, onToggleTheme, algorithm }: SimulatorHeaderProps) {
  const activeAlgo = SCHEDULING_ALGORITHMS.find((item) => item.id === algorithm);

  return (
    <header className="sticky top-0 z-30 w-full bg-gradient-to-b from-canvas via-canvas/85 to-transparent pt-4 pb-3">
      <div className="mx-auto w-full max-w-6xl px-[clamp(1rem,4vw,3.5rem)]">
        <div className="flex items-center justify-between gap-4 rounded-full border border-[var(--bezel-outer-border)] bg-[var(--nav-glass-bg)] py-2 pr-2 pl-4 shadow-[inset_0_1px_0_var(--bezel-highlight)] backdrop-blur-2xl sm:pl-6">
        <a
          href="/"
          aria-label="Back to ChronOS clock dial"
          className="group inline-flex min-h-11 items-center gap-3 text-ink transition-colors duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:text-accent"
        >
          <span
            className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-station-border bg-[var(--bezel-inner-bg)] text-muted transition-[border-color,color,transform] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:-translate-x-0.5 group-hover:border-station-hover-border group-hover:text-ink"
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 16 16"
              width="13"
              height="13"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M10.5 3.5L6 8l4.5 4.5" />
            </svg>
          </span>
          <span className="font-display text-[1.6rem] leading-none font-semibold tracking-[-0.02em] text-ink">
            Chron<span className="italic text-accent">OS</span>
          </span>
        </a>

        {activeAlgo && (
          <div className="hidden items-center gap-2.5 text-xs text-muted md:flex">
            <span className="font-display text-sm font-bold text-accent">{activeAlgo.roman}</span>
            <span className="h-3 w-px bg-rule" aria-hidden="true" />
            <span className="font-medium text-ink">{activeAlgo.name}</span>
            <span className="h-3 w-px bg-rule" aria-hidden="true" />
            <span>{activeAlgo.preemptive}</span>
          </div>
        )}

        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </div>
      </div>
    </header>
  );
}
