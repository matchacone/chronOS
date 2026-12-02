from collections import deque

from app.schemas import ProcessInput, SimulationRequest, TimelineSegment


def _queue_level(process: ProcessInput, band_1: int, band_2: int) -> int:
    priority = process.priority if process.priority is not None else 0
    if priority <= band_1:
        return 0
    if priority <= band_2:
        return 1
    return 2


def simulate_mlq(request: SimulationRequest) -> list[TimelineSegment]:
    """Run three fixed-priority MLQ queues with configurable FCFS or RR policies."""
    band_1 = request.mlq_band_1 if request.mlq_band_1 is not None else 2
    band_2 = request.mlq_band_2 if request.mlq_band_2 is not None else 5
    policies = request.mlq_queue_policies or ["fcfs", "fcfs", "fcfs"]
    processes = sorted(request.processes, key=lambda process: (process.arrival, process.id))
    remaining = {process.id: process.burst for process in processes}
    queues: list[deque[ProcessInput]] = [deque(), deque(), deque()]
    timeline: list[TimelineSegment] = []
    current_time = 0
    next_process = 0
    iterations = 0

    while any(rem > 0 for rem in remaining.values()):
        iterations += 1
        if iterations > 1000:
            raise RuntimeError("MLQ scheduling did not make progress.")
        while next_process < len(processes):
            process = processes[next_process]
            if process.arrival > current_time:
                break
            queues[_queue_level(process, band_1, band_2)].append(process)
            next_process += 1

        queue_level = next((level for level, queue in enumerate(queues) if queue), None)
        if queue_level is None:
            next_arrival = processes[next_process].arrival
            timeline.append(TimelineSegment(process_id=None, start=current_time, end=next_arrival))
            current_time = next_arrival
            continue

        process = queues[queue_level].popleft()
        if policies[queue_level] == "rr":
            quantum = request.time_quantum
            if quantum is None:
                quantum = 2
            end_time = current_time + min(remaining[process.id], quantum)
        else:
            end_time = current_time + remaining[process.id]

        higher_arrivals = [
            candidate.arrival
            for candidate in processes
            if candidate.arrival > current_time
            and remaining[candidate.id] > 0
            and _queue_level(candidate, band_1, band_2) < queue_level
        ]
        if higher_arrivals:
            end_time = min(end_time, min(higher_arrivals))

        timeline.append(TimelineSegment(process_id=process.id, start=current_time, end=end_time))
        remaining[process.id] -= end_time - current_time
        current_time = end_time

        while next_process < len(processes):
            arrival = processes[next_process]
            if arrival.arrival > current_time:
                break
            queues[_queue_level(arrival, band_1, band_2)].append(arrival)
            next_process += 1

        if remaining[process.id] > 0:
            queues[queue_level].append(process)

    return timeline
