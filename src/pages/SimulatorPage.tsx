import { SCHEDULING_ALGORITHMS } from "../algorithms";
import { OptionsPanel } from "../components/simulator/OptionsPanel";
import { ProcessPanel } from "../components/simulator/ProcessPanel";
import { SimulationResults } from "../components/simulator/SimulationResults";
import { SimulatorHeader } from "../components/simulator/SimulatorHeader";
import { Toast, ToastViewport } from "../components/Toast";
import { useSimulationForm } from "../simulator/useSimulationForm";
import { TIME_QUANTUM_FIELD } from "../simulator/validation";
import { useTheme } from "../theme";
import "../index.css";
import { useEffect, useState } from "react";
import { ComparePanel } from "../components/simulator/ComparePanel";

export function SimulatorPage() {
  const [theme, toggleTheme] = useTheme();
  const form = useSimulationForm();
  const [mode, setMode] = useState<"single" | "compare">("single");

  useEffect(() => {
    document.title = "Scheduling Simulator | ChronOS";
  }, []);

  const activeAlgo = SCHEDULING_ALGORITHMS.find((item) => item.id === form.algorithm);

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-clip bg-canvas text-ink transition-colors duration-300">
      <div
        className="observatory-backdrop pointer-events-none fixed inset-0 z-0"
        aria-hidden="true"
      />
      <div
        className="observatory-grain pointer-events-none fixed inset-0 z-30"
        aria-hidden="true"
      />

      <SimulatorHeader
        theme={theme}
        onToggleTheme={toggleTheme}
        algorithm={form.algorithm}
      />

      <main className="relative z-10 mx-auto w-full max-w-6xl px-[clamp(1rem,4vw,3.5rem)] pt-8 pb-20 sm:pt-12 sm:pb-28">
        <div className="reveal-enter mb-7 flex flex-col gap-2 sm:mb-9">
          <h1 className="m-0 font-display text-[clamp(2.25rem,5vw,3.5rem)] leading-[1.02] font-semibold tracking-[-0.02em] text-ink">
            Scheduling Simulator
          </h1>
          {activeAlgo && (
            <p className="m-0 max-w-[58ch] text-[0.95rem] leading-relaxed text-muted">
              {activeAlgo.name}: {activeAlgo.summary}
            </p>
          )}
        </div>

        <form
          onSubmit={form.submit}
          noValidate
          className="reveal-enter reveal-delay-1 relative z-20 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(280px,350px)_minmax(0,1fr)]"
        >
          <OptionsPanel
            algorithm={form.algorithm}
            onAlgorithmChange={form.setAlgorithm}
            showPriority={form.showPriority}
            priorityRequired={form.priorityRequired}
            onPriorityChange={form.setPriorityChecked}
            showPreemptive={form.showPreemptive}
            preemptive={form.preemptive}
            onPreemptiveChange={form.setPreemptive}
            showTimeQuantum={form.needsTimeQuantum}
            timeQuantum={form.timeQuantum}
            timeQuantumInvalid={form.invalidFields.has(TIME_QUANTUM_FIELD)}
            onTimeQuantumChange={form.setTimeQuantum}
            showMlq={form.algorithm === "mlq"}
            mlqBand1={form.mlqBand1}
            mlqBand2={form.mlqBand2}
            onMlqBand1Change={form.setMlqBand1}
            onMlqBand2Change={form.setMlqBand2}
            mlqQueuePolicies={form.mlqQueuePolicies}
            onMlqQueuePolicyChange={(index, value) => {
              form.setMlqQueuePolicies((previous) => {
                const next = [...previous] as typeof previous;
                next[index] = value;
                return next;
              });
            }}
          />

          <ProcessPanel
            rows={form.rows}
            showPriority={form.showPriority}
            invalidFields={form.invalidFields}
            canAddRow={form.canAddRow}
            canRemoveRow={form.canRemoveRow}
            isSubmitting={form.isSubmitting}
            onAddRow={form.addRow}
            onRemoveRow={form.removeRow}
            onUpdateRow={form.updateRow}
            onRandomizeRows={form.randomizeRows}
          />
        </form>

        <div className="reveal-enter reveal-delay-2 relative z-10">
          <div className="mt-8 inline-flex rounded-xl border border-rule p-1 font-mono text-xs">
            {(["single", "compare"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`rounded-lg px-4 py-1.5 capitalize ${
                  mode === m ? "bg-[var(--field-bg)] text-ink" : "text-muted"
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          {mode === "single" ? (
            <SimulationResults result={form.result} isSubmitting={form.isSubmitting} />
          ) : (
            <ComparePanel input={form.lastInput} />
          )}
        </div>
      </main>

      <ToastViewport>
        {form.error && (
          <Toast
            key={form.error.id}
            kind="error"
            title={form.error.title}
            message={form.error.message}
            onDismiss={form.dismissError}
          />
        )}
      </ToastViewport>
    </div>
  );
}
