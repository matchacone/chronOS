from collections import deque

from app.schemas import ProcessInput, SimulationRequest, TimelineSegment


def simulate_mlfq(request: SimulationRequest) -> list[TimelineSegment]:
    """Run a three-queue MLFQ with a configurable first quantum."""
    processes = sorted(request.processes, key=lambda process: (process.arrival, process.id))
    remaining = {process.id: process.burst for process in processes}
    queues: list[deque[ProcessInput]] = [deque(), deque(), deque()]
    first_quantum = request.time_quantum or 2
    second_quantum = first_quantum * 2
    timeline: list[TimelineSegment] = []
    current_time = 0
    next_process = 0
    iterations = 0

    while any(rem > 0 for rem in remaining.values()):
        iterations += 1
        if iterations > 1000:
            raise RuntimeError(
                f"MLFQ scheduling did not make progress at t={current_time}: "
                f"remaining={remaining}, queues="
                f"{[[process.id for process in queue] for queue in queues]}"
            )
        while next_process < len(processes):
            process = processes[next_process]
            if process.arrival > current_time:
                break
            queues[0].append(process)
            next_process += 1

        queue_level = next((level for level, queue in enumerate(queues) if queue), None)
        if queue_level is None:
            next_arrival = processes[next_process].arrival
            timeline.append(
                TimelineSegment(process_id=None, start=current_time, end=next_arrival)
            )
            current_time = next_arrival
            continue

        process = queues[queue_level].popleft()
        finish_time = current_time + remaining[process.id]

        if queue_level == 0:
            end_time = min(finish_time, current_time + first_quantum)
        elif queue_level == 1:
            end_time = min(finish_time, current_time + second_quantum)
            future_arrival = min(
                (
                    candidate.arrival
                    for candidate in processes
                    if candidate.arrival > current_time
                    and remaining[candidate.id] > 0
                ),
                default=finish_time,
            )
            end_time = min(end_time, future_arrival)
        else:
            end_time = finish_time
            future_arrival = min(
                (
                    candidate.arrival
                    for candidate in processes
                    if candidate.arrival > current_time
                    and remaining[candidate.id] > 0
                ),
                default=finish_time,
            )
            end_time = min(end_time, future_arrival)

        if end_time <= current_time:
            raise RuntimeError(
                f"MLFQ event at t={current_time} for P{process.id} "
                f"in queue {queue_level + 1} ended at t={end_time}"
            )

        timeline.append(
            TimelineSegment(process_id=process.id, start=current_time, end=end_time)
        )
        remaining[process.id] -= end_time - current_time
        current_time = end_time

        while next_process < len(processes):
            arrival = processes[next_process]
            if arrival.arrival > current_time:
                break
            queues[0].append(arrival)
            next_process += 1

        if remaining[process.id] == 0:
            continue

        if queue_level == 0:
            queues[1].append(process)
        elif queue_level == 1:
            queues[2].append(process)
        else:
            queues[2].appendleft(process)

    return timeline
