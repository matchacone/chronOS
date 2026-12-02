const GANTT_VARS = [
  "var(--gantt-0)", "var(--gantt-1)", "var(--gantt-2)",
  "var(--gantt-3)", "var(--gantt-4)", "var(--gantt-5)",
] as const;

export function processTone(processId: number): string {
  return GANTT_VARS[Math.abs(processId - 1) % GANTT_VARS.length] ?? GANTT_VARS[0];
}