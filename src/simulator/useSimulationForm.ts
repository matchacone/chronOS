import { useEffect, useRef, useState, type FormEvent } from "react";
import type { AlgorithmId } from "../algorithms";
import { runSimulation, SimulationApiError } from "./api";
import { algorithmIdSchema } from "./schema";
import {
  MAX_PROCESSES,
  type FormError,
  type ProcessField,
  type ProcessRow,
  type SimulationResponse,
} from "./types";
import { validateForm } from "./validation";

function algorithmFromUrl(): AlgorithmId {
  const requested = new URLSearchParams(window.location.search).get("algorithm");
  const parsed = algorithmIdSchema.safeParse(requested);
  return parsed.success ? parsed.data : "fcfs";
}

function emptyRow(key: number): ProcessRow {
  return { key, arrival: "", burst: "", priority: "" };
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomRow(key: number, includePriority: boolean): ProcessRow {
  return {
    key,
    arrival: String(randomInt(0, 10)),
    burst: String(randomInt(1, 12)),
    priority: includePriority ? String(randomInt(1, 5)) : "",
  };
}

export function useSimulationForm() {
  const [algorithm, setAlgorithm] = useState<AlgorithmId>(algorithmFromUrl);
  const [priorityChecked, setPriorityChecked] = useState(false);
  const [timeQuantum, setTimeQuantum] = useState("");
  const nextRowKey = useRef(1);
  const [rows, setRows] = useState<ProcessRow[]>(() => [emptyRow(nextRowKey.current++)]);
  const [invalidFields, setInvalidFields] = useState<Set<string>>(new Set());
  const [error, setError] = useState<FormError>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<SimulationResponse | null>(null);
  const nextErrorId = useRef(1);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const showError = (title: string, message: string) => {
    setError({ id: nextErrorId.current++, title, message });
  };

  const dismissError = () => setError(null);

  const needsTimeQuantum = algorithm === "rr";
  const priorityRequired = algorithm === "priority";
  const showPriority = priorityChecked || priorityRequired;
  const canAddRow = rows.length < MAX_PROCESSES;
  const canRemoveRow = rows.length > 1;

  const addRow = () => {
    if (!canAddRow) return;
    setRows((prev) => [...prev, emptyRow(nextRowKey.current++)]);
  };

  const removeRow = (key: number) => {
    if (!canRemoveRow) return;
    setRows((prev) => prev.filter((row) => row.key !== key));
  };

  const updateRow = (key: number, field: ProcessField, value: string) => {
    setRows((prev) => prev.map((row) => (row.key === key ? { ...row, [field]: value } : row)));
  };

  const randomizeRows = () => {
    setRows((prev) => {
      const isSingleEmpty =
        prev.length === 1 &&
        prev[0] !== undefined &&
        !prev[0].arrival &&
        !prev[0].burst &&
        !prev[0].priority;
      if (isSingleEmpty) {
        const count = randomInt(4, 6);
        return Array.from({ length: count }, () => randomRow(nextRowKey.current++, showPriority));
      }
      return prev.map((row) => randomRow(row.key, showPriority));
    });
    setInvalidFields(new Set());
    dismissError();
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validation = validateForm({
      algorithm,
      rows,
      timeQuantum,
      showTimeQuantum: needsTimeQuantum,
      showPriority,
    });

    if (!validation.success) {
      setInvalidFields(validation.invalidFields);
      showError(
        "Some fields need fixing",
        "Use whole numbers with no negatives or decimals. Burst time and time quantum must be at least 1.",
      );
      return;
    }

    setInvalidFields(new Set());
    dismissError();

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setIsSubmitting(true);

    try {
      const response = await runSimulation(validation.input, controller.signal);
      setResult(response);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;

      if (err instanceof SimulationApiError) {
        const title =
          err.status === 501
            ? "Algorithm not available yet"
            : err.status === 502
              ? "Backend unavailable"
              : "Simulation failed";
        showError(title, err.message);
      } else {
        showError("Connection error", "Could not reach the simulation API.");
      }
    } finally {
      if (abortRef.current === controller) {
        setIsSubmitting(false);
      }
    }
  };

  return {
    algorithm,
    setAlgorithm,
    showPriority,
    priorityRequired,
    setPriorityChecked,
    needsTimeQuantum,
    timeQuantum,
    setTimeQuantum,
    rows,
    canAddRow,
    canRemoveRow,
    addRow,
    removeRow,
    updateRow,
    randomizeRows,
    invalidFields,
    error,
    dismissError,
    isSubmitting,
    result,
    submit,
  };
}
