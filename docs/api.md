# API Reference

Base URL (local dev): `http://127.0.0.1:8000`  
Interactive OpenAPI docs: `http://127.0.0.1:8000/docs`

All JSON payloads use **`camelCase`** field names.

## Endpoints

### `GET /health`

Returns service liveness.

```json
{ "status": "ok" }
```

### `GET /api/algorithms`

Lists all 10 ChronOS algorithm IDs and whether each is currently implemented.

```json
[
  { "id": "fcfs", "implemented": true },
  { "id": "sjf", "implemented": false }
]
```

### `POST /api/simulate`

Runs a CPU scheduling simulation and returns the Gantt timeline, per-process metrics, and summary statistics.

#### Request Body

```json
{
  "algorithm": "fcfs",
  "timeQuantum": 2,
  "processes": [
    { "id": 1, "arrival": 0, "burst": 5, "priority": 1 },
    { "id": 2, "arrival": 2, "burst": 3, "priority": 2 }
  ]
}
```

| Field | Type | Constraints |
| --- | --- | --- |
| `algorithm` | `string` | One of `fcfs`, `sjf`, `srt`, `priority`, `rr`, `ljf`, `hrrn`, `mlq`, `mlfq`, `lrtf` |
| `timeQuantum` | `integer \| null` | Optional; required when `algorithm === "rr"` or an MLQ queue uses RR. MLFQ uses it as the first queue quantum, defaulting to `2`. Range: `1..10000` |
| `preemptive` | `boolean` | Optional, defaults to `false`. Only allowed when `algorithm === "priority"`; `true` runs preemptive Priority Scheduling |
| `mlqBand1` | `integer \| null` | Optional upper bound for MLQ queue 1. Defaults to `2` |
| `mlqBand2` | `integer \| null` | Optional upper bound for MLQ queue 2. Defaults to `5`; must be greater than `mlqBand1` |
| `mlqQueuePolicies` | `array \| null` | Optional three-item list for MLQ queues. Each item is `fcfs` or `rr`; Round Robin entries require `timeQuantum` |
| `processes` | `array` | `1..10` items with unique `id >= 1` |
| `processes[].arrival` | `integer` | `0..10000` |
| `processes[].burst` | `integer` | `1..10000` |
| `processes[].priority` | `integer \| null` | Optional (`0..10000`); **lower number = higher priority**. Required for all processes if `algorithm === "priority"` or if any process provides `priority`. |

#### Response Body (`200 OK`)

```json
{
  "algorithm": "fcfs",
  "timeline": [
    { "processId": 1, "start": 0, "end": 5 },
    { "processId": 2, "start": 5, "end": 8 }
  ],
  "processes": [
    {
      "id": 1,
      "arrival": 0,
      "burst": 5,
      "priority": 1,
      "startTime": 0,
      "completionTime": 5,
      "turnaroundTime": 5,
      "waitingTime": 0,
      "responseTime": 0
    },
    {
      "id": 2,
      "arrival": 2,
      "burst": 3,
      "priority": 2,
      "startTime": 5,
      "completionTime": 8,
      "turnaroundTime": 6,
      "waitingTime": 3,
      "responseTime": 3
    }
  ],
  "summary": {
    "avgTurnaroundTime": 5.5,
    "avgWaitingTime": 1.5,
    "avgResponseTime": 1.5,
    "cpuUtilization": 1.0,
    "throughput": 0.25,
    "totalTime": 8,
    "contextSwitches": 1
  }
}
```

#### Error Responses

- `422 Unprocessable Entity` — Invalid input shape, out-of-range values, duplicate process IDs, missing `timeQuantum` for `rr`, `preemptive: true` with an algorithm other than `priority`, or incomplete priorities.
- `501 Not Implemented` — Valid request targeting an algorithm not yet registered in `backend/app/algorithms/__init__.py`.

## Metric Definitions

- **Idle segments:** Represented explicitly in `timeline` with `"processId": null`.
- **`startTime`:** First time unit at which the process executes.
- **`completionTime`:** Time unit at which the process finishes its final burst.
- **`turnaroundTime`:** `completionTime - arrival`
- **`waitingTime`:** `turnaroundTime - burst`
- **`responseTime`:** `startTime - arrival`
- **`totalTime`:** End timestamp of the final timeline segment (timeline starts at `0`).
- **`cpuUtilization`:** `sum(burst) / totalTime` (rounded to 4 decimal places).
- **`throughput`:** `len(processes) / totalTime` (rounded to 4 decimal places).
- **`contextSwitches`:** Number of times the active non-null process changes from one process ID to a different process ID across the merged timeline.
