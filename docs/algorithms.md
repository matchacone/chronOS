# Scheduling Algorithms

## Shared Conventions

- **Priority order:** **Lower number = higher priority** (e.g., priority `0` outranks priority `1`, which outranks `2`).
- **Deterministic tie-breaking:** When two ready processes tie on an algorithm's primary criterion (burst, remaining time, priority, response ratio), break ties by **earlier `arrival`**, then **lower `id`**.
- **Timeline origin & idle time:** Timelines start at `t = 0`. Any gap where no process is ready emits an explicit idle segment (`processId: null`). Adjacent segments for the same process are merged automatically by `merge_timeline()`.

## Implementation Status

| # | ID | Name | Preemption | Status |
| --- | --- | --- | --- | --- |
| I | `fcfs` | First Come First Serve | Non-preemptive | Implemented (`backend/app/algorithms/fcfs.py`) |
| II | `sjf` | Shortest Job First | Non-preemptive | Implemented (`backend/app/algorithms/sjf.py`) |
| III | `srt` | Shortest Remaining Time | Preemptive | Implemented (`backend/app/algorithms/srt.py`) |
| IV | `priority` | Priority Scheduling | Hybrid | Implemented (`backend/app/algorithms/priority.py`) |
| V | `rr` | Round Robin | Preemptive | Implemented (`backend/app/algorithms/rr.py`) |
| VI | `ljf` | Longest Job First | Non-preemptive | Implemented (`backend/app/algorithms/ljf.py`) |
| VII | `hrrn` | Highest Response Ratio Next | Non-preemptive | Implemented (`backend/app/algorithms/hrrn.py`) |
| VIII | `mlq` | Multilevel Queue Scheduling | Hybrid | Implemented (`backend/app/algorithms/mlq.py`) |
| IX | `mlfq` | Multilevel Feedback Queue Scheduling | Preemptive | Implemented (`backend/app/algorithms/mlfq.py`) |
| X | `lrtf` | Longest Remaining Time First | Preemptive | Implemented (`backend/app/algorithms/lrtf.py`) |

## Priority Scheduling (`priority`)

- **Modes:** Non-preemptive by default. Send `"preemptive": true` for the preemptive variant; the simulator form shows a Preemptive toggle only when Priority Scheduling is selected.
- **Selection:** Lowest priority number among ready processes, then earlier `arrival`, then lower `id`.
- **Preemption rule:** A newly ready process takes the CPU only with a **strictly lower** priority number than the running process. Equal priority never preempts.
- **No aging:** Priority numbers stay fixed for the whole run, matching textbook results.

## Implemented Queue Conventions

- **Round Robin (`rr`):** At a quantum boundary, newly arrived processes are appended to the ready queue before the unfinished process whose quantum expired.
- **Multilevel Queue (`mlq`):** Processes map to three fixed tiers using configurable priority upper bounds. Defaults are priorities `0–2`, `3–5`, and `6+`. Each tier uses FCFS or Round Robin; an arrival in a higher-priority tier interrupts a lower-tier process.
- **Multilevel Feedback Queue (`mlfq`):** Uses three queues. Queue 1 uses the configured base quantum, queue 2 uses twice that quantum, and queue 3 is FCFS. Unfinished work is demoted after its run ends; new arrivals in queues 2 or 3 interrupt the current run so queue 1 can run. No priority boost or aging is applied.
