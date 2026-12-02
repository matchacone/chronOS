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
| V | `rr` | Round Robin | Preemptive | Pending |
| VI | `ljf` | Longest Job First | Non-preemptive | Pending |
| VII | `hrrn` | Highest Response Ratio Next | Non-preemptive | Pending |
| VIII | `mlq` | Multilevel Queue Scheduling | Hybrid | Implemented (`backend/app/algorithms/mlq.py`) |
| IX | `mlfq` | Multilevel Feedback Queue Scheduling | Preemptive | Implemented (`backend/app/algorithms/mlfq.py`) |
| X | `lrtf` | Longest Remaining Time First | Preemptive | Pending |

## Priority Scheduling (`priority`)

- **Modes:** Non-preemptive by default. Send `"preemptive": true` for the preemptive variant; the simulator form shows a Preemptive toggle only when Priority Scheduling is selected.
- **Selection:** Lowest priority number among ready processes, then earlier `arrival`, then lower `id`.
- **Preemption rule:** A newly ready process takes the CPU only with a **strictly lower** priority number than the running process. Equal priority never preempts.
- **No aging:** Priority numbers stay fixed for the whole run, matching textbook results.

## Open Decisions (To Decide Along the Way)

1. **Round Robin (`rr`) ready-queue ordering on simultaneous arrival + quantum expiry:** Whether a newly arriving process at time `t` enters the ready queue before or after the process whose quantum just expired at time `t`.
2. **Multilevel Queue (`mlq`):** Processes map to three fixed tiers using configurable priority upper bounds. The defaults are priority `0..2`, `3..5`, and `6+`. Each tier can use FCFS or Round Robin; Round Robin tiers require `timeQuantum`.
3. **Multilevel Feedback Queue (`mlfq`):** Uses three queues. The first queue uses the configured base quantum, the second uses twice the base quantum, and the third is FCFS. Processes are demoted after exhausting a quantum or being preempted. No priority boost or aging is applied.
