import { simInputSchema, type SimInput } from "./schema";
import type { ProcessField, ProcessRow } from "./types";

export const TIME_QUANTUM_FIELD = "time-quantum";

export function processFieldId(rowKey: number, field: ProcessField): string {
  return `${rowKey}-${field}`;
}

interface FormState {
  algorithm: SimInput["algorithm"];
  rows: ProcessRow[];
  timeQuantum: string;
  showTimeQuantum: boolean;
  showPriority: boolean;
  preemptive: boolean;
  showPreemptive: boolean;
  mlqBand1: string;
  mlqBand2: string;
  mlqQueuePolicies: ["fcfs" | "rr", "fcfs" | "rr", "fcfs" | "rr"];
}

type ValidationResult =
  | { success: true; input: SimInput }
  | { success: false; invalidFields: Set<string> };

export function validateForm({
  algorithm,
  rows,
  timeQuantum,
  showTimeQuantum,
  showPriority,
  preemptive,
  showPreemptive,
  mlqBand1,
  mlqBand2,
  mlqQueuePolicies,
}: FormState): ValidationResult {
  const result = simInputSchema.safeParse({
    algorithm,
    timeQuantum: showTimeQuantum ? timeQuantum : undefined,
    preemptive: showPreemptive ? preemptive : undefined,
    mlqBand1: algorithm === "mlq" ? mlqBand1 : undefined,
    mlqBand2: algorithm === "mlq" ? mlqBand2 : undefined,
    mlqQueuePolicies: algorithm === "mlq" ? mlqQueuePolicies : undefined,
    processes: rows.map((row) => ({
      arrival: row.arrival,
      burst: row.burst,
      priority: showPriority ? row.priority : undefined,
    })),
  });

  if (result.success) return { success: true, input: result.data };

  const invalidFields = new Set<string>();
  for (const issue of result.error.issues) {
    const [first, index, field] = issue.path;

    if (first === "timeQuantum") {
      invalidFields.add(TIME_QUANTUM_FIELD);
    } else if (first === "processes" && typeof index === "number" && typeof field === "string") {
      const row = rows[index];
      if (row) invalidFields.add(processFieldId(row.key, field as ProcessField));
    }
  }

  return { success: false, invalidFields };
}
