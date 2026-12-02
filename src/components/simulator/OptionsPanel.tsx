import { useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { SCHEDULING_ALGORITHMS, type AlgorithmId } from "../../algorithms";
import {
  bezelCoreClass,
  bezelShellClass,
  fieldClass,
  fieldLabelClass,
  panelTitleClass,
} from "../styles";

interface OptionsPanelProps {
  algorithm: AlgorithmId;
  onAlgorithmChange: (algorithm: AlgorithmId) => void;

  showPriority: boolean;
  priorityRequired: boolean;
  onPriorityChange: (checked: boolean) => void;

  showPreemptive: boolean;
  preemptive: boolean;
  onPreemptiveChange: (checked: boolean) => void;

  showTimeQuantum: boolean;
  timeQuantum: string;
  timeQuantumInvalid: boolean;
  onTimeQuantumChange: (value: string) => void;

  showMlq: boolean;
  mlqBand1: string;
  mlqBand2: string;
  onMlqBand1Change: (value: string) => void;
  onMlqBand2Change: (value: string) => void;
  mlqQueuePolicies: ["fcfs" | "rr", "fcfs" | "rr", "fcfs" | "rr"];
  onMlqQueuePolicyChange: (index: number, value: "fcfs" | "rr") => void;
}

export function OptionsPanel({
  algorithm,
  onAlgorithmChange,
  showPriority,
  priorityRequired,
  onPriorityChange,
  showPreemptive,
  preemptive,
  onPreemptiveChange,
  showTimeQuantum,
  timeQuantum,
  timeQuantumInvalid,
  onTimeQuantumChange,
  showMlq,
  mlqBand1,
  mlqBand2,
  onMlqBand1Change,
  onMlqBand2Change,
  mlqQueuePolicies,
  onMlqQueuePolicyChange,
}: OptionsPanelProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const listboxId = useId();
  const labelId = useId();

  const activeIndex = Math.max(
    0,
    SCHEDULING_ALGORITHMS.findIndex((item) => item.id === algorithm),
  );
  const activeAlgo = SCHEDULING_ALGORITHMS[activeIndex] ?? SCHEDULING_ALGORITHMS[0]!;

  useEffect(() => {
    if (!menuOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  const selectByIndex = (index: number) => {
    const total = SCHEDULING_ALGORITHMS.length;
    const next = SCHEDULING_ALGORITHMS[((index % total) + total) % total];
    if (next) onAlgorithmChange(next.id);
  };

  const handleTriggerKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!menuOpen) setMenuOpen(true);
      else selectByIndex(activeIndex + 1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!menuOpen) setMenuOpen(true);
      else selectByIndex(activeIndex - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      selectByIndex(0);
    } else if (event.key === "End") {
      event.preventDefault();
      selectByIndex(SCHEDULING_ALGORITHMS.length - 1);
    }
  };

  return (
    <div className={bezelShellClass}>
      <fieldset className={`${bezelCoreClass} m-0 min-w-0 border-0`}>
        <legend className="sr-only">Simulation parameters</legend>

        <div className="mb-5 flex items-baseline justify-between gap-3 border-b border-rule pb-3">
          <h2 className={`${panelTitleClass} m-0`}>Parameters</h2>
          <span className="font-mono text-xs font-medium text-accent">
            {activeAlgo.roman} / X
          </span>
        </div>

        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2" ref={dropdownRef}>
            <span id={labelId} className={fieldLabelClass}>
              Scheduling Algorithm
            </span>
            <div className="relative">
              <button
                ref={triggerRef}
                id="algorithm"
                type="button"
                aria-labelledby={labelId}
                aria-haspopup="listbox"
                aria-expanded={menuOpen}
                aria-controls={listboxId}
                onClick={() => setMenuOpen((prev) => !prev)}
                onKeyDown={handleTriggerKeyDown}
                className={`${fieldClass} flex items-center justify-between gap-2 text-left`}
              >
                <span className="min-w-0 truncate">
                  <span className="mr-1.5 font-display font-bold text-accent">
                    {activeAlgo.roman}.
                  </span>
                  <span>{activeAlgo.name}</span>
                </span>
                <span
                  className={`shrink-0 text-muted transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                    menuOpen ? "rotate-180 text-accent" : ""
                  }`}
                  aria-hidden="true"
                >
                  <svg
                    viewBox="0 0 16 16"
                    width="14"
                    height="14"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M4 6l4 4 4-4" />
                  </svg>
                </span>
              </button>

              {menuOpen && (
                <ul
                  id={listboxId}
                  role="listbox"
                  aria-labelledby={labelId}
                  className="toast-elevation absolute right-0 left-0 z-30 mt-2 max-h-72 overflow-y-auto rounded-2xl border border-station-border bg-[var(--bg-elevated)] p-1.5"
                >
                  {SCHEDULING_ALGORITHMS.map((algo) => {
                    const isSelected = algo.id === algorithm;
                    return (
                      <li key={algo.id} role="none">
                        <button
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => {
                            onAlgorithmChange(algo.id);
                            setMenuOpen(false);
                            triggerRef.current?.focus();
                          }}
                          className={`flex min-h-10 w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-sm transition-colors duration-200 ${
                            isSelected
                              ? "bg-accent font-semibold text-accent-ink"
                              : "text-ink hover:bg-station-hover"
                          }`}
                        >
                          <span className="flex min-w-0 items-baseline gap-2">
                            <span
                              className={`inline-block w-[2.4ch] shrink-0 font-display font-bold ${
                                isSelected ? "text-accent-ink" : "text-accent"
                              }`}
                            >
                              {algo.roman}
                            </span>
                            <span className="leading-snug">{algo.name}</span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>

          {showTimeQuantum && (
            <div className="flex flex-col gap-2">
              <label htmlFor="time-quantum" className={fieldLabelClass}>
                Time Quantum
              </label>
              <input
                id="time-quantum"
                type="number"
                inputMode="numeric"
                min={1}
                step={1}
                placeholder="2"
                className={`${fieldClass} font-mono tabular-nums`}
                value={timeQuantum}
                aria-invalid={timeQuantumInvalid}
                onChange={(event) => onTimeQuantumChange(event.target.value)}
              />
            </div>
          )}

          {showMlq && (
            <div className="flex flex-col gap-3 rounded-xl border border-rule bg-[var(--field-bg)] p-3.5">
              <div>
                <span className={fieldLabelClass}>Priority Bands</span>
                <p className="m-1.5 mb-0 text-xs leading-relaxed text-muted">
                  Queue 1 accepts priorities through the first bound, queue 2 through the second bound, and queue 3 accepts higher priorities.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-2 text-xs text-muted" htmlFor="mlq-band-1">
                  Queue 1 upper bound
                  <input
                    id="mlq-band-1"
                    type="number"
                    min={0}
                    step={1}
                    className={`${fieldClass} font-mono tabular-nums`}
                    value={mlqBand1}
                    onChange={(event) => onMlqBand1Change(event.target.value)}
                  />
                </label>
                <label className="flex flex-col gap-2 text-xs text-muted" htmlFor="mlq-band-2">
                  Queue 2 upper bound
                  <input
                    id="mlq-band-2"
                    type="number"
                    min={0}
                    step={1}
                    className={`${fieldClass} font-mono tabular-nums`}
                    value={mlqBand2}
                    onChange={(event) => onMlqBand2Change(event.target.value)}
                  />
                </label>
              </div>
              <fieldset className="flex flex-col gap-2 border-0 p-0">
                <legend className={fieldLabelClass}>Queue Policies</legend>
                {mlqQueuePolicies.map((policy, index) => (
                  <label
                    key={index}
                    className="flex min-h-11 items-center justify-between gap-3 rounded-xl border border-station-border px-3.5"
                  >
                    <span className="text-sm text-ink">Queue {index + 1}</span>
                    <select
                      className={`${fieldClass} w-28 py-2`}
                      value={policy}
                      onChange={(event) =>
                        onMlqQueuePolicyChange(index, event.target.value as "fcfs" | "rr")
                      }
                    >
                      <option value="fcfs">FCFS</option>
                      <option value="rr">Round Robin</option>
                    </select>
                  </label>
                ))}
              </fieldset>
            </div>
          )}

          <div className="flex flex-col gap-2">
            <span className={fieldLabelClass}>Priority Column</span>
            <label
              className={`flex min-h-11 items-start gap-3 rounded-xl border px-3.5 py-2.5 transition-[border-color,background-color] duration-250 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                showPriority
                  ? "border-accent/60 bg-[var(--bezel-outer-bg)]"
                  : "border-station-border bg-[var(--field-bg)] hover:border-station-hover-border"
              } ${priorityRequired ? "opacity-85" : ""}`}
            >
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--accent)]"
                checked={showPriority}
                disabled={priorityRequired}
                onChange={(event) => onPriorityChange(event.target.checked)}
              />
              <span className="flex flex-col gap-0.5 text-sm leading-snug">
                <span className="font-medium text-ink">Include Priority</span>
                <span className="text-xs text-muted">
                  {priorityRequired
                    ? algorithm === "mlq"
                      ? "Required for Multilevel Queue Scheduling"
                      : "Required for Priority Scheduling"
                    : "Lower integer indicates higher dispatch rank"}
                </span>
              </span>
            </label>
          </div>

          {showPreemptive && (
            <div className="flex flex-col gap-2">
              <span className={fieldLabelClass}>Dispatch Mode</span>
              <label
                className={`flex min-h-11 items-start gap-3 rounded-xl border px-3.5 py-2.5 transition-[border-color,background-color] duration-250 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                  preemptive
                    ? "border-accent/60 bg-[var(--bezel-outer-bg)]"
                    : "border-station-border bg-[var(--field-bg)] hover:border-station-hover-border"
                }`}
              >
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--accent)]"
                  checked={preemptive}
                  onChange={(event) => onPreemptiveChange(event.target.checked)}
                />
                <span className="flex flex-col gap-0.5 text-sm leading-snug">
                  <span className="font-medium text-ink">Preemptive</span>
                  <span className="text-xs text-muted">
                    {preemptive
                      ? "A strictly higher-priority arrival takes the CPU"
                      : "The running process always finishes its burst"}
                  </span>
                </span>
              </label>
            </div>
          )}

          <div className="rounded-xl border border-rule bg-[var(--field-bg)] px-3.5 py-3">
            <div className="mb-1 flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-ink">{activeAlgo.name}</span>
              <span className="font-mono text-accent">{activeAlgo.preemptive}</span>
            </div>
            <p className="m-0 text-xs leading-relaxed text-muted">{activeAlgo.summary}</p>
          </div>
        </div>
      </fieldset>
    </div>
  );
}
